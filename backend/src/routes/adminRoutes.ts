import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// Get dashboard statistics
router.get('/stats', (_req: Request, res: Response) => {
    try {
        // Total registered users
        const totalUsers = db.prepare(`
            SELECT COUNT(*) as count FROM users WHERE consent_given = 1
        `).get() as { count: number };

        // Total events
        const totalEvents = db.prepare(`
            SELECT COUNT(*) as count FROM events
        `).get() as { count: number };

        // Click events
        const clickEvents = db.prepare(`
            SELECT COUNT(*) as count FROM events WHERE event_type = 'click'
        `).get() as { count: number };

        // Form submissions
        const formSubmits = db.prepare(`
            SELECT COUNT(*) as count FROM events WHERE event_type = 'form_submit'
        `).get() as { count: number };

        // Scenario completions
        const scenarioCompletions = db.prepare(`
            SELECT COUNT(*) as count FROM scenario_completions
        `).get() as { count: number };

        // Users who fell for phish
        const fellForPhish = db.prepare(`
            SELECT COUNT(*) as count FROM scenario_completions WHERE fell_for_phish = 1
        `).get() as { count: number };

        // Quiz completions
        const quizCompletions = db.prepare(`
            SELECT COUNT(*) as count FROM quiz_results
        `).get() as { count: number };

        // Average quiz score
        const avgQuizScore = db.prepare(`
            SELECT COALESCE(AVG(score), 0) as avg FROM quiz_results
        `).get() as { avg: number };

        // Calculate rates
        const ctr = totalEvents.count > 0
            ? ((clickEvents.count / totalEvents.count) * 100).toFixed(2)
            : '0';

        const phishRate = scenarioCompletions.count > 0
            ? ((fellForPhish.count / scenarioCompletions.count) * 100).toFixed(2)
            : '0';

        res.json({
            totalUsers: totalUsers.count,
            totalEvents: totalEvents.count,
            clickEvents: clickEvents.count,
            formSubmits: formSubmits.count,
            scenarioCompletions: scenarioCompletions.count,
            fellForPhish: fellForPhish.count,
            quizCompletions: quizCompletions.count,
            avgQuizScore: Math.round(avgQuizScore.avg),
            clickThroughRate: parseFloat(ctr),
            phishSuccessRate: parseFloat(phishRate)
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});

// Get recent events
router.get('/events', (req: Request, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;
        const eventType = req.query.eventType as string;

        let query = `
            SELECT e.*, u.display_name 
            FROM events e
            LEFT JOIN users u ON e.user_token = u.token
        `;
        const params: (string | number)[] = [];

        if (eventType) {
            query += ` WHERE e.event_type = ?`;
            params.push(eventType);
        }

        query += ` ORDER BY e.created_at DESC LIMIT ? OFFSET ?`;
        params.push(limit, offset);

        const events = db.prepare(query).all(...params);

        const total = db.prepare(`
            SELECT COUNT(*) as count FROM events 
            ${eventType ? 'WHERE event_type = ?' : ''}
        `).get(eventType ? eventType : undefined) as { count: number };

        res.json({
            events,
            total: total.count,
            limit,
            offset
        });
    } catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({ error: 'Failed to get events' });
    }
});

// Get heatmap data
router.get('/heatmap', (req: Request, res: Response) => {
    try {
        const pageUrl = req.query.pageUrl as string;
        const scenarioId = req.query.scenarioId as string;

        let query = `
            SELECT x_coordinate, y_coordinate, COUNT(*) as intensity
            FROM events
            WHERE event_type = 'click' 
            AND x_coordinate IS NOT NULL 
            AND y_coordinate IS NOT NULL
        `;
        const params: string[] = [];

        if (pageUrl) {
            query += ` AND page_url LIKE ?`;
            params.push(`%${pageUrl}%`);
        }

        if (scenarioId) {
            query += ` AND scenario_id = ?`;
            params.push(scenarioId);
        }

        query += ` GROUP BY x_coordinate, y_coordinate`;

        const heatmapData = db.prepare(query).all(...params);

        res.json(heatmapData);
    } catch (error) {
        console.error('Get heatmap error:', error);
        res.status(500).json({ error: 'Failed to get heatmap data' });
    }
});

// Get time-to-click histogram data
router.get('/time-to-click', (_req: Request, res: Response) => {
    try {
        // Get time-to-click values grouped into buckets
        const data = db.prepare(`
            SELECT 
                CASE 
                    WHEN time_to_click_ms < 1000 THEN '< 1s'
                    WHEN time_to_click_ms < 3000 THEN '1-3s'
                    WHEN time_to_click_ms < 5000 THEN '3-5s'
                    WHEN time_to_click_ms < 10000 THEN '5-10s'
                    WHEN time_to_click_ms < 30000 THEN '10-30s'
                    ELSE '> 30s'
                END as bucket,
                COUNT(*) as count
            FROM events
            WHERE time_to_click_ms IS NOT NULL
            GROUP BY bucket
            ORDER BY 
                CASE bucket
                    WHEN '< 1s' THEN 1
                    WHEN '1-3s' THEN 2
                    WHEN '3-5s' THEN 3
                    WHEN '5-10s' THEN 4
                    WHEN '10-30s' THEN 5
                    ELSE 6
                END
        `).all();

        res.json(data);
    } catch (error) {
        console.error('Get time-to-click error:', error);
        res.status(500).json({ error: 'Failed to get time-to-click data' });
    }
});

// Get scenario statistics
router.get('/scenarios/stats', (_req: Request, res: Response) => {
    try {
        const data = db.prepare(`
            SELECT 
                s.id,
                s.title,
                s.category,
                COUNT(sc.id) as completions,
                SUM(CASE WHEN sc.fell_for_phish = 1 THEN 1 ELSE 0 END) as fell_count,
                AVG(sc.time_spent_ms) as avg_time_ms
            FROM scenarios s
            LEFT JOIN scenario_completions sc ON s.id = sc.scenario_id
            GROUP BY s.id
            ORDER BY completions DESC
        `).all();

        res.json(data);
    } catch (error) {
        console.error('Get scenario stats error:', error);
        res.status(500).json({ error: 'Failed to get scenario stats' });
    }
});

// Get quiz statistics
router.get('/quizzes/stats', (_req: Request, res: Response) => {
    try {
        const data = db.prepare(`
            SELECT 
                q.id,
                q.title,
                q.category,
                COUNT(qr.id) as attempts,
                AVG(qr.score) as avg_score,
                SUM(CASE WHEN qr.score >= q.passing_score THEN 1 ELSE 0 END) as passed_count
            FROM quizzes q
            LEFT JOIN quiz_results qr ON q.id = qr.quiz_id
            GROUP BY q.id
            ORDER BY attempts DESC
        `).all();

        res.json(data);
    } catch (error) {
        console.error('Get quiz stats error:', error);
        res.status(500).json({ error: 'Failed to get quiz stats' });
    }
});

// Export data as CSV
router.get('/export/events', (_req: Request, res: Response) => {
    try {
        const events = db.prepare(`
            SELECT 
                e.id,
                e.user_token,
                e.event_type,
                e.page_url,
                e.element_id,
                e.x_coordinate,
                e.y_coordinate,
                e.hover_duration_ms,
                e.time_to_click_ms,
                e.scenario_id,
                e.created_at
            FROM events e
            ORDER BY e.created_at DESC
        `).all() as any[];

        // Generate CSV
        const headers = Object.keys(events[0] || {}).join(',');
        const rows = events.map(e => Object.values(e).join(','));
        const csv = [headers, ...rows].join('\n');

        res.set('Content-Type', 'text/csv');
        res.set('Content-Disposition', 'attachment; filename=events_export.csv');
        res.send(csv);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: 'Failed to export data' });
    }
});

// Get user activity timeline
router.get('/users/activity', (_req: Request, res: Response) => {
    try {
        const data = db.prepare(`
            SELECT 
                DATE(created_at) as date,
                COUNT(*) as events
            FROM events
            WHERE created_at >= DATE('now', '-30 days')
            GROUP BY DATE(created_at)
            ORDER BY date
        `).all();

        res.json(data);
    } catch (error) {
        console.error('Get activity error:', error);
        res.status(500).json({ error: 'Failed to get activity data' });
    }
});

export default router;
