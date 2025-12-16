import request from 'supertest';

describe('rate limiting', () => {
    test('exceeds max requests -> 429', async () => {
        const prevMax = process.env.RATE_LIMIT_MAX_REQUESTS;
        const prevWindow = process.env.RATE_LIMIT_WINDOW_MS;

        process.env.RATE_LIMIT_MAX_REQUESTS = '3';
        process.env.RATE_LIMIT_WINDOW_MS = '60000';

        jest.resetModules();

        const app = require('../../src/server').default as import('express').Express;

        await request(app).get('/api/health').expect(200);
        await request(app).get('/api/health').expect(200);
        await request(app).get('/api/health').expect(200);
        await request(app).get('/api/health').expect(429);

        process.env.RATE_LIMIT_MAX_REQUESTS = prevMax;
        process.env.RATE_LIMIT_WINDOW_MS = prevWindow;
    });
});
