import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// Get all scenarios
router.get('/scenarios', (_req: Request, res: Response) => {
    try {
        const scenarios = db.prepare(`
            SELECT * FROM scenarios WHERE is_active = 1 ORDER BY category, title
        `).all();

        res.json(scenarios);
    } catch (error) {
        console.error('Get scenarios error:', error);
        res.status(500).json({ error: 'Failed to get scenarios' });
    }
});

// Get scenario by ID
router.get('/scenarios/:id', (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const scenario = db.prepare(`
            SELECT * FROM scenarios WHERE id = ?
        `).get(id);

        if (!scenario) {
            return res.status(404).json({ error: 'Scenario not found' });
        }

        res.json(scenario);
    } catch (error) {
        console.error('Get scenario error:', error);
        res.status(500).json({ error: 'Failed to get scenario' });
    }
});

// Get all lessons
router.get('/lessons', (_req: Request, res: Response) => {
    try {
        const lessons = db.prepare(`
            SELECT * FROM lessons ORDER BY order_index
        `).all();

        // Parse content JSON
        const parsedLessons = lessons.map((lesson: any) => ({
            ...lesson,
            content: JSON.parse(lesson.content)
        }));

        res.json(parsedLessons);
    } catch (error) {
        console.error('Get lessons error:', error);
        res.status(500).json({ error: 'Failed to get lessons' });
    }
});

// Get lesson by ID
router.get('/lessons/:id', (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const lesson = db.prepare(`
            SELECT * FROM lessons WHERE id = ?
        `).get(id) as any;

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' });
        }

        res.json({
            ...lesson,
            content: JSON.parse(lesson.content)
        });
    } catch (error) {
        console.error('Get lesson error:', error);
        res.status(500).json({ error: 'Failed to get lesson' });
    }
});

// Get all quizzes
router.get('/quizzes', (_req: Request, res: Response) => {
    try {
        const quizzes = db.prepare(`
            SELECT id, title, category, passing_score, icon FROM quizzes
        `).all();

        res.json(quizzes);
    } catch (error) {
        console.error('Get quizzes error:', error);
        res.status(500).json({ error: 'Failed to get quizzes' });
    }
});

// Get quiz by ID (with questions)
router.get('/quizzes/:id', (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const quiz = db.prepare(`
            SELECT * FROM quizzes WHERE id = ?
        `).get(id) as any;

        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }

        res.json({
            ...quiz,
            questions: JSON.parse(quiz.questions)
        });
    } catch (error) {
        console.error('Get quiz error:', error);
        res.status(500).json({ error: 'Failed to get quiz' });
    }
});

// Submit quiz answers
router.post('/quizzes/:id/submit', (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { userToken, answers } = req.body;

        if (!userToken || !answers) {
            return res.status(400).json({
                error: 'userToken and answers are required'
            });
        }

        // Get quiz
        const quiz = db.prepare(`
            SELECT * FROM quizzes WHERE id = ?
        `).get(id) as any;

        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }

        const questions = JSON.parse(quiz.questions);

        // Calculate score
        let correct = 0;
        const results = questions.map((q: any, index: number) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correct;
            if (isCorrect) correct++;
            return {
                questionId: q.id,
                userAnswer,
                correctAnswer: q.correct,
                isCorrect,
                explanation: q.explanation
            };
        });

        const score = Math.round((correct / questions.length) * 100);
        const passed = score >= quiz.passing_score;

        // Record quiz submission as an event
        db.prepare(`
            INSERT INTO events (user_token, event_type, page_url, scenario_id, metadata)
            VALUES (?, 'quiz_complete', ?, ?, ?)
        `).run(userToken, `/quizzes/${id}`, id, JSON.stringify({ score, passed, quizTitle: quiz.title }));

        // Save result
        db.prepare(`
            INSERT INTO quiz_results (user_token, quiz_id, score, answers)
            VALUES (?, ?, ?, ?)
        `).run(userToken, id, score, JSON.stringify(results));

        res.json({
            score,
            passed,
            passingScore: quiz.passing_score,
            correctCount: correct,
            totalQuestions: questions.length,
            results
        });
    } catch (error) {
        console.error('Submit quiz error:', error);
        res.status(500).json({ error: 'Failed to submit quiz' });
    }
});

// Complete scenario
router.post('/scenarios/:id/complete', (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { userToken, fellForPhish, timeSpentMs, actionsTaken } = req.body;

        if (!userToken) {
            return res.status(400).json({ error: 'userToken is required' });
        }

        // Record scenario completion as an event
        db.prepare(`
            INSERT INTO events (user_token, event_type, page_url, scenario_id, time_to_click_ms, metadata)
            VALUES (?, 'scenario_complete', ?, ?, ?, ?)
        `).run(userToken, `/scenarios/${id}`, id, timeSpentMs || null, JSON.stringify({ fellForPhish, actionsTaken: actionsTaken || [] }));

        db.prepare(`
            INSERT INTO scenario_completions (user_token, scenario_id, fell_for_phish, time_spent_ms, actions_taken)
            VALUES (?, ?, ?, ?, ?)
        `).run(userToken, id, fellForPhish ? 1 : 0, timeSpentMs || null, JSON.stringify(actionsTaken || []));

        // Get feedback based on actions
        const scenario = db.prepare(`
            SELECT * FROM scenarios WHERE id = ?
        `).get(id) as any;

        res.json({
            success: true,
            scenarioTitle: scenario?.title,
            fellForPhish,
            feedback: fellForPhish
                ? 'Bu bir simülasyondu! Gerçek hayatta bu tür durumlara dikkat etmelisiniz.'
                : 'Tebrikler! Bu senaryoda doğru kararlar verdiniz.'
        });
    } catch (error) {
        console.error('Complete scenario error:', error);
        res.status(500).json({ error: 'Failed to complete scenario' });
    }
});

export default router;
