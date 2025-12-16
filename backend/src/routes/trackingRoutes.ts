import { Router, Request, Response } from 'express';
import db from '../db';
import { redactPIIFromObject } from '../services/redactionService';

const router = Router();

interface TrackingEvent {
    userToken: string;
    eventType: string;
    pageUrl?: string;
    elementId?: string;
    elementClass?: string;
    xCoordinate?: number;
    yCoordinate?: number;
    hoverDurationMs?: number;
    timeToClickMs?: number;
    scenarioId?: string;
    metadata?: Record<string, unknown>;
}

// Track an event
router.post('/track', (req: Request, res: Response) => {
    try {
        const event: TrackingEvent = req.body;

        if (!event.userToken || !event.eventType) {
            return res.status(400).json({
                error: 'userToken and eventType are required'
            });
        }

        // Redact any PII from metadata
        const safeMetadata = event.metadata
            ? JSON.stringify(redactPIIFromObject(event.metadata))
            : null;

        const stmt = db.prepare(`
            INSERT INTO events (
                user_token, event_type, page_url, element_id, element_class,
                x_coordinate, y_coordinate, hover_duration_ms, time_to_click_ms,
                scenario_id, metadata
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        stmt.run(
            event.userToken,
            event.eventType,
            event.pageUrl || null,
            event.elementId || null,
            event.elementClass || null,
            event.xCoordinate || null,
            event.yCoordinate || null,
            event.hoverDurationMs || null,
            event.timeToClickMs || null,
            event.scenarioId || null,
            safeMetadata
        );

        res.status(201).json({ success: true });
    } catch (error) {
        console.error('Tracking error:', error);
        res.status(500).json({ error: 'Failed to track event' });
    }
});

// Submit form data (for scenarios)
router.post('/submit', (req: Request, res: Response) => {
    try {
        const { userToken, scenarioId, formData, fellForPhish } = req.body;

        if (!userToken || !scenarioId) {
            return res.status(400).json({
                error: 'userToken and scenarioId are required'
            });
        }

        // Redact PII from form data
        const safeFormData = formData
            ? JSON.stringify(redactPIIFromObject(formData))
            : null;

        // Record the submission as an event
        db.prepare(`
            INSERT INTO events (user_token, event_type, scenario_id, metadata)
            VALUES (?, 'form_submit', ?, ?)
        `).run(userToken, scenarioId, safeFormData);

        // Update or create scenario completion
        const existing = db.prepare(`
            SELECT id FROM scenario_completions 
            WHERE user_token = ? AND scenario_id = ?
        `).get(userToken, scenarioId);

        if (existing) {
            db.prepare(`
                UPDATE scenario_completions 
                SET fell_for_phish = ?, actions_taken = ?, completed_at = CURRENT_TIMESTAMP
                WHERE user_token = ? AND scenario_id = ?
            `).run(fellForPhish ? 1 : 0, safeFormData, userToken, scenarioId);
        } else {
            db.prepare(`
                INSERT INTO scenario_completions (user_token, scenario_id, fell_for_phish, actions_taken)
                VALUES (?, ?, ?, ?)
            `).run(userToken, scenarioId, fellForPhish ? 1 : 0, safeFormData);
        }

        res.status(201).json({
            success: true,
            message: 'Form submitted successfully',
            isEducational: true,
            warning: 'This was a simulation. Your data was redacted for privacy.'
        });
    } catch (error) {
        console.error('Submit error:', error);
        res.status(500).json({ error: 'Failed to submit form' });
    }
});

// Tracking pixel endpoint for email opens
router.get('/pixel/:token', (req: Request, res: Response) => {
    try {
        const { token } = req.params;

        // Record email open
        db.prepare(`
            UPDATE email_tracking SET opened_at = CURRENT_TIMESTAMP
            WHERE user_token = ? AND opened_at IS NULL
        `).run(token);

        // Return 1x1 transparent pixel
        const pixel = Buffer.from(
            'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
            'base64'
        );

        res.set('Content-Type', 'image/gif');
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.send(pixel);
    } catch (error) {
        console.error('Pixel tracking error:', error);
        res.status(204).send();
    }
});

export default router;
