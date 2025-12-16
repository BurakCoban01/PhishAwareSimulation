process.env.NODE_ENV = 'test';
process.env.DATABASE_PATH = process.env.DATABASE_PATH || ':memory:';
process.env.PORT = process.env.PORT || '0';
process.env.RATE_LIMIT_WINDOW_MS = process.env.RATE_LIMIT_WINDOW_MS || '60000';
process.env.RATE_LIMIT_MAX_REQUESTS = process.env.RATE_LIMIT_MAX_REQUESTS || '100';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5180';

