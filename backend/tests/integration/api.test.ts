import request from 'supertest';
import app from '../../src/server';
import db from '../../src/db';

function uniqueEmail(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
}

describe('API integration', () => {
    beforeEach(() => {
        db.exec(`
            DELETE FROM events;
            DELETE FROM scenario_completions;
            DELETE FROM quiz_results;
            DELETE FROM lesson_completions;
            DELETE FROM email_tracking;
            DELETE FROM users;
        `);
    });

    test('POST /api/register registers a consented participant', async () => {
        const email = uniqueEmail('user');
        const res = await request(app)
            .post('/api/register')
            .send({ displayName: 'Test User', email, password: 'password123', consentGiven: true })
            .expect(201);

        expect(res.body.success).toBe(true);
        expect(res.body.token).toBeTruthy();
        expect(res.body.email).toBe(email);
    });

    test('POST /api/track stores redacted metadata', async () => {
        const email = uniqueEmail('track');
        const register = await request(app)
            .post('/api/register')
            .send({ displayName: 'Tracker', email, password: 'password123', consentGiven: true })
            .expect(201);

        const token = register.body.token as string;

        await request(app)
            .post('/api/track')
            .send({
                userToken: token,
                eventType: 'click',
                pageUrl: '/scenarios/fake-login',
                elementId: 'login_button',
                xCoordinate: 10,
                yCoordinate: 20,
                metadata: {
                    email: 'real.user@example.com',
                    card: '4111 1111 1111 1111'
                }
            })
            .expect(201);

        const row = db.prepare(`SELECT metadata FROM events WHERE user_token = ? ORDER BY id DESC LIMIT 1`).get(token) as { metadata: string };
        expect(row.metadata).toContain('***REDACTED***');
        expect(row.metadata).not.toContain('real.user@example.com');
        expect(row.metadata).not.toContain('4111 1111 1111 1111');
    });

    test('POST /api/submit redacts form data and updates scenario completion', async () => {
        const email = uniqueEmail('submit');
        const register = await request(app)
            .post('/api/register')
            .send({ displayName: 'Submitter', email, password: 'password123', consentGiven: true })
            .expect(201);

        const token = register.body.token as string;

        await request(app)
            .post('/api/submit')
            .send({
                userToken: token,
                scenarioId: 'fake-login',
                fellForPhish: true,
                formData: {
                    email: 'real.user@example.com',
                    password: 'dont-store-this',
                    note: 'cc 4111-1111-1111-1111'
                }
            })
            .expect(201);

        const completion = db.prepare(`
            SELECT fell_for_phish, actions_taken FROM scenario_completions
            WHERE user_token = ? AND scenario_id = ?
        `).get(token, 'fake-login') as { fell_for_phish: number; actions_taken: string };

        expect(completion.fell_for_phish).toBe(1);
        expect(completion.actions_taken).toContain('***REDACTED***');
        expect(completion.actions_taken).not.toContain('real.user@example.com');
        expect(completion.actions_taken).not.toContain('dont-store-this');
    });
});

