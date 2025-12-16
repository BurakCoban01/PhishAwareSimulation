import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../infra/.env') });
dotenv.config({ path: path.join(__dirname, '../../../infra/.env.example') });

import { initDatabase } from './db';
import userRoutes from './routes/userRoutes';
import trackingRoutes from './routes/trackingRoutes';
import contentRoutes from './routes/contentRoutes';
import adminRoutes from './routes/adminRoutes';

const app = express();
const PORT = process.env.PORT || 3020;

// Initialize database
initDatabase();

// Security middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5180',
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    message: { error: 'Too many requests, please try again later' }
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// API Routes
app.use('/api', userRoutes);
app.use('/api', trackingRoutes);
app.use('/api', contentRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server only when executed directly (prevents port binding during tests)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🎣 PhishAware Backend Server                             ║
║                                                            ║
║   Server running on: http://localhost:${PORT}                ║
║   Frontend expected: ${process.env.FRONTEND_URL || 'http://localhost:5180'}           ║
║                                                            ║
║   API Endpoints:                                           ║
║   - POST /api/register     - Register user                 ║
║   - POST /api/track        - Track events                  ║
║   - POST /api/submit       - Submit form                   ║
║   - GET  /api/scenarios    - Get scenarios                 ║
║   - GET  /api/lessons      - Get lessons                   ║
║   - GET  /api/quizzes      - Get quizzes                   ║
║   - GET  /api/admin/stats  - Dashboard stats               ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
    });
}

export default app;
