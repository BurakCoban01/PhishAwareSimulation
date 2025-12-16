jest.mock('nodemailer', () => {
    const sendMail = jest.fn().mockResolvedValue({ messageId: 'msg-1' });

    return {
        createTestAccount: jest.fn().mockResolvedValue({ user: 'u', pass: 'p' }),
        createTransport: jest.fn().mockReturnValue({ sendMail }),
        getTestMessageUrl: jest.fn().mockReturnValue('https://example.test/preview/msg-1')
    };
});

const nodemailer = require('nodemailer');
const { emailTemplates, processTemplate, sendPhishingEmail } = require('../../src/services/emailService');

describe('emailService', () => {
    test('processTemplate replaces all placeholders in subject and html', () => {
        const template = emailTemplates['urgent-invoice'];
        const processed = processTemplate(template, {
            name: 'Ada',
            amount: '1250',
            phishUrl: 'http://localhost:5180/scenarios/urgent-invoice',
            token: 'abc123'
        });

        expect(processed.subject).not.toContain('{{');
        expect(processed.html).not.toContain('{{');
        expect(processed.html).toContain('Ada');
        expect(processed.html).toContain('1250');
        expect(processed.html).toContain('abc123');
    });

    test('sendPhishingEmail sends via nodemailer transporter and returns preview url', async () => {
        const result = await sendPhishingEmail({
            to: 'student@example.com',
            subject: 'Test',
            html: '<p>Hello</p>'
        });

        expect(result).toEqual({
            messageId: 'msg-1',
            previewUrl: 'https://example.test/preview/msg-1'
        });

        expect(nodemailer.createTransport).toHaveBeenCalled();
    });
});
