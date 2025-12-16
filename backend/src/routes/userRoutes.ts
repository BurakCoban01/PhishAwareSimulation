import { Router, Request, Response } from 'express';
import db from '../db';
import { generateToken } from '../services/tokenService';
import crypto from 'crypto';

const router = Router();

// Simple password hashing (in production, use bcrypt)
function hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// Register a new user with email/password
router.post('/register', (req: Request, res: Response) => {
    try {
        const { displayName, email, password, consentGiven } = req.body;

        if (!consentGiven) {
            return res.status(400).json({
                error: 'Consent is required to participate'
            });
        }

        if (!email || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        // Check if email already exists
        const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existingUser) {
            return res.status(400).json({
                error: 'Bu e-posta adresi zaten kayıtlı. Lütfen giriş yapın.'
            });
        }

        const token = generateToken();
        const now = new Date().toISOString();
        const passwordHash = hashPassword(password);

        const stmt = db.prepare(`
            INSERT INTO users (token, email, password_hash, consent_given, consent_date, display_name)
            VALUES (?, ?, ?, 1, ?, ?)
        `);

        stmt.run(token, email, passwordHash, now, displayName || 'Kullanıcı');

        res.status(201).json({
            success: true,
            token,
            displayName: displayName || 'Kullanıcı',
            email,
            message: 'Kayıt başarılı!'
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Kayıt başarısız oldu' });
    }
});

// Login with email/password
router.post('/login', (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'E-posta ve şifre gereklidir'
            });
        }

        const passwordHash = hashPassword(password);

        const user = db.prepare(`
            SELECT token, display_name, email, created_at
            FROM users 
            WHERE email = ? AND password_hash = ?
        `).get(email, passwordHash) as { token: string; display_name: string; email: string; created_at: string } | undefined;

        if (!user) {
            return res.status(401).json({
                error: 'Geçersiz e-posta veya şifre'
            });
        }

        res.json({
            success: true,
            token: user.token,
            displayName: user.display_name,
            email: user.email,
            message: 'Giriş başarılı!'
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Giriş başarısız oldu' });
    }
});

// Admin login
router.post('/admin/login', (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Predefined admin credentials (in production, store in database)
        const adminCredentials = [
            { email: 'admin@phishaware.com', password: 'admin123', displayName: 'Admin' },
            { email: 'instructor@university.edu', password: 'instructor123', displayName: 'Instructor' }
        ];

        const admin = adminCredentials.find(
            a => a.email === email && a.password === password
        );

        if (!admin) {
            // Also check database
            const passwordHash = hashPassword(password);
            const dbAdmin = db.prepare(`
                SELECT id, email, display_name
                FROM admin_users 
                WHERE email = ? AND password_hash = ?
            `).get(email, passwordHash) as { id: number; email: string; display_name: string } | undefined;

            if (!dbAdmin) {
                return res.status(401).json({
                    error: 'Geçersiz admin kimlik bilgileri'
                });
            }

            return res.json({
                success: true,
                isAdmin: true,
                email: dbAdmin.email,
                displayName: dbAdmin.display_name,
                message: 'Admin girişi başarılı!'
            });
        }

        res.json({
            success: true,
            isAdmin: true,
            email: admin.email,
            displayName: admin.displayName,
            message: 'Admin girişi başarılı!'
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ error: 'Admin girişi başarısız oldu' });
    }
});

// Get user info by token
router.get('/user/:token', (req: Request, res: Response) => {
    try {
        const { token } = req.params;

        const user = db.prepare(`
            SELECT token, display_name, email, consent_given, consent_date, created_at
            FROM users WHERE token = ?
        `).get(token);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user' });
    }
});

// Get user's results including lesson completions
router.get('/user/:token/results', (req: Request, res: Response) => {
    try {
        const { token } = req.params;

        const quizResults = db.prepare(`
            SELECT qr.*, q.title as quiz_title, q.category
            FROM quiz_results qr
            JOIN quizzes q ON qr.quiz_id = q.id
            WHERE qr.user_token = ?
            ORDER BY qr.completed_at DESC
        `).all(token);

        const scenarioResults = db.prepare(`
            SELECT sc.*, s.title as scenario_title, s.category
            FROM scenario_completions sc
            JOIN scenarios s ON sc.scenario_id = s.id
            WHERE sc.user_token = ?
            ORDER BY sc.completed_at DESC
        `).all(token);

        const lessonCompletions = db.prepare(`
            SELECT lc.*, l.title as lesson_title, l.category
            FROM lesson_completions lc
            JOIN lessons l ON lc.lesson_id = l.id
            WHERE lc.user_token = ?
            ORDER BY lc.completed_at DESC
        `).all(token);

        // Get latest quiz scores per quiz
        const latestQuizScores = db.prepare(`
            SELECT quiz_id, score, MAX(completed_at) as latest
            FROM quiz_results
            WHERE user_token = ?
            GROUP BY quiz_id
        `).all(token);

        // Get latest scenario results per scenario
        const latestScenarioResults = db.prepare(`
            SELECT scenario_id, fell_for_phish, MAX(completed_at) as latest
            FROM scenario_completions
            WHERE user_token = ?
            GROUP BY scenario_id
        `).all(token);

        res.json({
            quizResults,
            scenarioResults,
            lessonCompletions,
            latestQuizScores,
            latestScenarioResults
        });
    } catch (error) {
        console.error('Get results error:', error);
        res.status(500).json({ error: 'Failed to get results' });
    }
});

// Complete a lesson
router.post('/lessons/:lessonId/complete', (req: Request, res: Response) => {
    try {
        const { lessonId } = req.params;
        const { userToken } = req.body;

        if (!userToken) {
            return res.status(400).json({ error: 'User token required' });
        }

        // Record lesson completion as an event
        db.prepare(`
            INSERT INTO events (user_token, event_type, page_url, scenario_id, metadata)
            VALUES (?, 'lesson_complete', ?, ?, ?)
        `).run(userToken, `/lessons/${lessonId}`, lessonId, JSON.stringify({ lessonId }));

        const stmt = db.prepare(`
            INSERT OR REPLACE INTO lesson_completions (user_token, lesson_id, completed_at)
            VALUES (?, ?, datetime('now'))
        `);

        stmt.run(userToken, lessonId);

        res.json({
            success: true,
            message: 'Ders tamamlandı!'
        });
    } catch (error) {
        console.error('Complete lesson error:', error);
        res.status(500).json({ error: 'Failed to complete lesson' });
    }
});

// Get user statistics for dashboard
router.get('/user/:token/stats', (req: Request, res: Response) => {
    try {
        const { token } = req.params;

        // Total quizzes taken
        const quizzesTaken = db.prepare(`
            SELECT COUNT(DISTINCT quiz_id) as count FROM quiz_results WHERE user_token = ?
        `).get(token) as { count: number };

        // Quizzes passed (score >= 70)
        const quizzesPassed = db.prepare(`
            SELECT COUNT(DISTINCT quiz_id) as count 
            FROM quiz_results 
            WHERE user_token = ? AND score >= 70
        `).get(token) as { count: number };

        // Scenarios completed
        const scenariosCompleted = db.prepare(`
            SELECT COUNT(*) as count FROM scenario_completions WHERE user_token = ?
        `).get(token) as { count: number };

        // Scenarios detected (not fell for phish)
        const scenariosDetected = db.prepare(`
            SELECT COUNT(*) as count FROM scenario_completions WHERE user_token = ? AND fell_for_phish = 0
        `).get(token) as { count: number };

        // Lessons completed
        const lessonsCompleted = db.prepare(`
            SELECT COUNT(*) as count FROM lesson_completions WHERE user_token = ?
        `).get(token) as { count: number };

        // Average quiz score
        const avgScore = db.prepare(`
            SELECT AVG(score) as avg FROM quiz_results WHERE user_token = ?
        `).get(token) as { avg: number | null };

        res.json({
            quizzesTaken: quizzesTaken.count,
            quizzesPassed: quizzesPassed.count,
            scenariosCompleted: scenariosCompleted.count,
            scenariosDetected: scenariosDetected.count,
            lessonsCompleted: lessonsCompleted.count,
            avgQuizScore: Math.round(avgScore.avg || 0)
        });
    } catch (error) {
        console.error('Get user stats error:', error);
        res.status(500).json({ error: 'Failed to get stats' });
    }
});

export default router;
