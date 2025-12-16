import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUserToken } from '../trackers/eventTracker';
import './QuizzesPage.css';

interface Question {
    id: string;
    question: string;
    options: string[];
    correct: number;
    explanation: string;
}

interface Quiz {
    id: string;
    title: string;
    category: string;
    difficulty?: string;
    icon: string;
    passing_score: number;
    questions?: Question[];
}

interface QuizScore {
    quiz_id: string;
    score: number;
    latest: string;
}

interface QuizResult {
    questionId: string;
    userAnswer: number;
    correctAnswer: number;
    isCorrect: boolean;
    explanation: string;
}

interface QuizSubmitResponse {
    score: number;
    passed: boolean;
    passingScore: number;
    correctCount: number;
    totalQuestions: number;
    results: QuizResult[];
}

export default function QuizzesPage() {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [result, setResult] = useState<QuizSubmitResponse | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [latestScores, setLatestScores] = useState<Record<string, number>>({});
    const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

    const userToken = getUserToken();

    useEffect(() => {
        fetchQuizzes();
        if (userToken) {
            fetchUserScores();
        }
    }, [userToken]);

    const fetchQuizzes = async () => {
        try {
            const response = await fetch('/api/quizzes');
            const data = await response.json();
            setQuizzes(data);
        } catch (error) {
            console.error('Failed to fetch quizzes:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserScores = async () => {
        try {
            const response = await fetch(`/api/user/${userToken}/results`);
            const data = await response.json();
            const scores: Record<string, number> = {};
            (data.latestQuizScores || []).forEach((qs: QuizScore) => {
                scores[qs.quiz_id] = qs.score;
            });
            setLatestScores(scores);
        } catch (error) {
            console.error('Failed to fetch scores:', error);
        }
    };

    const startQuiz = async (quizId: string) => {
        try {
            const response = await fetch(`/api/quizzes/${quizId}`);
            const data = await response.json();
            setSelectedQuiz(data);
            setAnswers({});
            setResult(null);
            setCurrentQuestion(0);
        } catch (error) {
            console.error('Failed to fetch quiz:', error);
        }
    };

    const submitQuiz = async () => {
        if (!selectedQuiz) return;

        if (!userToken) {
            alert('Lütfen önce kayıt olun!');
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch(`/api/quizzes/${selectedQuiz.id}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userToken, answers })
            });
            const data = await response.json();
            setResult(data);
            // Update local scores
            setLatestScores({ ...latestScores, [selectedQuiz.id]: data.score });
        } catch (error) {
            console.error('Failed to submit quiz:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const closeQuiz = () => {
        setSelectedQuiz(null);
        setAnswers({});
        setResult(null);
        setCurrentQuestion(0);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Quizler yükleniyor...</p>
            </div>
        );
    }

    return (
        <div className="quizzes-page">
            <div className="container">
                {/* Header */}
                <div className="page-header animate-fadeIn">
                    <h1>❓ Bilgi Testleri</h1>
                    <p>Siber güvenlik bilginizi test edin ve öğrendiklerinizi pekiştirin</p>
                    {userToken && (
                        <div className={`completion-box ${Object.values(latestScores).filter(s => s >= 70).length > 0 ? '' : 'empty'}`}>
                            ✅ {Object.values(latestScores).filter(s => s >= 70).length} / {quizzes.length} quiz başarıyla tamamlandı
                        </div>
                    )}
                </div>

                {/* Difficulty Filter */}
                <div className="filter-section animate-fadeIn">
                    <span className="filter-label">Zorluk:</span>
                    <div className="filter-buttons">
                        <button
                            className={`filter-btn ${difficultyFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setDifficultyFilter('all')}
                        >
                            Tümü
                        </button>
                        <button
                            className={`filter-btn easy ${difficultyFilter === 'easy' ? 'active' : ''}`}
                            onClick={() => setDifficultyFilter('easy')}
                        >
                            🟢 Kolay
                        </button>
                        <button
                            className={`filter-btn medium ${difficultyFilter === 'medium' ? 'active' : ''}`}
                            onClick={() => setDifficultyFilter('medium')}
                        >
                            🟡 Orta
                        </button>
                        <button
                            className={`filter-btn hard ${difficultyFilter === 'hard' ? 'active' : ''}`}
                            onClick={() => setDifficultyFilter('hard')}
                        >
                            🔴 Zor
                        </button>
                    </div>
                </div>

                {/* Quizzes Grid */}
                <div className="quizzes-grid">
                    {quizzes
                        .filter(quiz => difficultyFilter === 'all' || quiz.difficulty === difficultyFilter)
                        .map((quiz, index) => {
                            const score = latestScores[quiz.id];
                            const hasScore = score !== undefined;
                            const passed = hasScore && score >= quiz.passing_score;
                            const scoreLevel = hasScore ? (score >= 70 ? 'high' : score >= 50 ? 'medium' : 'low') : '';
                            const difficultyLabel = quiz.difficulty === 'easy' ? '🟢 Kolay' : quiz.difficulty === 'medium' ? '🟡 Orta' : '🔴 Zor';

                            return (
                                <div
                                    key={quiz.id}
                                    className={`quiz-card animate-fadeIn ${hasScore ? (passed ? 'passed' : 'failed') : ''}`}
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <span className={`difficulty-badge ${quiz.difficulty || 'medium'}`}>{difficultyLabel}</span>
                                    {hasScore && (
                                        <div className={`quiz-score-badge ${scoreLevel}`}>
                                            Son Puan: %{score}
                                        </div>
                                    )}
                                    <div className="quiz-icon">{quiz.icon}</div>
                                    <h3>{quiz.title}</h3>
                                    <div className="quiz-meta">
                                        <span className="badge badge-primary">{quiz.category}</span>
                                        <span className="passing">Geçme: %{quiz.passing_score}</span>
                                    </div>
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => startQuiz(quiz.id)}
                                    >
                                        {hasScore ? '🔄 Tekrar Dene' : '🎯 Quiz\'i Başlat'}
                                    </button>
                                </div>
                            );
                        })}
                </div>

                {/* Quiz Modal */}
                {selectedQuiz && selectedQuiz.questions && (
                    <div className="modal-overlay">
                        <div className="quiz-modal">
                            <button className="modal-close" onClick={closeQuiz}>✕</button>

                            {!result ? (
                                <>
                                    <div className="quiz-header">
                                        <span className="quiz-modal-icon">{selectedQuiz.icon}</span>
                                        <h2>{selectedQuiz.title}</h2>
                                        <div className="quiz-progress">
                                            <div className="progress">
                                                <div
                                                    className="progress-bar"
                                                    style={{ width: `${((currentQuestion + 1) / selectedQuiz.questions.length) * 100}%` }}
                                                ></div>
                                            </div>
                                            <span>Soru {currentQuestion + 1} / {selectedQuiz.questions.length}</span>
                                        </div>
                                    </div>

                                    <div className="quiz-body">
                                        <div className="question-card">
                                            <h3>{selectedQuiz.questions[currentQuestion].question}</h3>
                                            <div className="options">
                                                {selectedQuiz.questions[currentQuestion].options.map((option, idx) => (
                                                    <button
                                                        key={idx}
                                                        className={`option-btn ${answers[selectedQuiz.questions![currentQuestion].id] === idx ? 'selected' : ''}`}
                                                        onClick={() => setAnswers({
                                                            ...answers,
                                                            [selectedQuiz.questions![currentQuestion].id]: idx
                                                        })}
                                                    >
                                                        <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                                                        {option}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="quiz-footer">
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                                            disabled={currentQuestion === 0}
                                        >
                                            ← Önceki
                                        </button>

                                        {currentQuestion < selectedQuiz.questions.length - 1 ? (
                                            <button
                                                className="btn btn-primary"
                                                onClick={() => setCurrentQuestion(currentQuestion + 1)}
                                                disabled={answers[selectedQuiz.questions![currentQuestion].id] === undefined}
                                            >
                                                Sonraki →
                                            </button>
                                        ) : (
                                            <button
                                                className="btn btn-success"
                                                onClick={submitQuiz}
                                                disabled={submitting || Object.keys(answers).length < selectedQuiz.questions.length}
                                            >
                                                {submitting ? 'Gönderiliyor...' : '✓ Quizi Tamamla'}
                                            </button>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="quiz-result">
                                    <div className={`result-header ${result.passed ? 'passed' : 'failed'}`}>
                                        <div className="result-icon">{result.passed ? '🎉' : '😔'}</div>
                                        <h2>{result.passed ? 'Tebrikler!' : 'Tekrar Deneyin'}</h2>
                                        <div className="score-display">
                                            <span className="score">{result.score}</span>
                                            <span className="score-label">/ 100 puan</span>
                                        </div>
                                        <p>
                                            {result.correctCount} / {result.totalQuestions} doğru cevap
                                            {result.passed ? ' - Quiz başarıyla tamamlandı!' : ` - Geçme puanı: %${result.passingScore}`}
                                        </p>
                                    </div>

                                    <div className="result-details">
                                        <h3>📝 Sonuçlar</h3>
                                        {selectedQuiz.questions!.map((q, idx) => {
                                            const r = result.results.find(r => r.questionId === q.id);
                                            return (
                                                <div key={q.id} className={`result-item ${r?.isCorrect ? 'correct' : 'wrong'}`}>
                                                    <div className="result-question">
                                                        <span className="result-num">{idx + 1}</span>
                                                        <span>{q.question}</span>
                                                        <span className="result-status">{r?.isCorrect ? '✓' : '✗'}</span>
                                                    </div>
                                                    {!r?.isCorrect && (
                                                        <div className="result-explanation">
                                                            <strong>Doğru cevap:</strong> {q.options[q.correct]}<br />
                                                            <strong>Açıklama:</strong> {q.explanation}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="result-footer">
                                        <button className="btn btn-secondary" onClick={closeQuiz}>
                                            Quiz Listesine Dön
                                        </button>
                                        <Link to="/feedback" className="btn btn-primary">
                                            📊 Geri Bildirim Sayfası
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
