import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUserToken } from '../trackers/eventTracker';
import './LessonsPage.css';

interface LessonSection {
    title: string;
    content: string;
}

interface Lesson {
    id: string;
    title: string;
    category: string;
    difficulty?: string;
    icon: string;
    duration_minutes: number;
    content: {
        sections: LessonSection[];
    };
}

interface LessonCompletion {
    lesson_id: string;
    completed_at: string;
}

export default function LessonsPage() {
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [filter, setFilter] = useState('all');
    const [difficultyFilter, setDifficultyFilter] = useState('all');
    const [completing, setCompleting] = useState(false);

    const userToken = getUserToken();

    useEffect(() => {
        fetchLessons();
        if (userToken) {
            fetchCompletions();
        }
    }, [userToken]);

    const fetchLessons = async () => {
        try {
            const response = await fetch('/api/lessons');
            const data = await response.json();
            setLessons(data);
        } catch (error) {
            console.error('Failed to fetch lessons:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCompletions = async () => {
        try {
            const response = await fetch(`/api/user/${userToken}/results`);
            const data = await response.json();
            const completed = (data.lessonCompletions || []).map((lc: LessonCompletion) => lc.lesson_id);
            setCompletedLessons(completed);
        } catch (error) {
            console.error('Failed to fetch completions:', error);
        }
    };

    const handleCompleteLesson = async () => {
        if (!selectedLesson || !userToken) return;

        setCompleting(true);
        try {
            const response = await fetch(`/api/lessons/${selectedLesson.id}/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userToken })
            });

            const data = await response.json();
            if (data.success) {
                setCompletedLessons([...completedLessons, selectedLesson.id]);
                setSelectedLesson(null);
                setCurrentPage(0);
            }
        } catch (error) {
            console.error('Failed to complete lesson:', error);
        } finally {
            setCompleting(false);
        }
    };

    const openLesson = (lesson: Lesson) => {
        setSelectedLesson(lesson);
        setCurrentPage(0);
    };

    const categories = [
        { id: 'all', label: 'Tümü', icon: '📚' },
        { id: 'phishing', label: 'Phishing', icon: '🎣' },
        { id: 'passwords', label: 'Şifre Güvenliği', icon: '🔒' },
        { id: 'social-engineering', label: 'Sosyal Mühendislik', icon: '🎭' },
        { id: 'malware', label: 'Zararlı Yazılım', icon: '🦠' },
        { id: 'general', label: 'Genel', icon: '🌐' },
        { id: 'privacy', label: 'Gizlilik', icon: '🛡️' }
    ];

    const filteredLessons = lessons
        .filter(l => filter === 'all' || l.category === filter)
        .filter(l => difficultyFilter === 'all' || l.difficulty === difficultyFilter);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Dersler yükleniyor...</p>
            </div>
        );
    }

    const totalPages = selectedLesson ? selectedLesson.content.sections.length : 0;
    const isLastPage = currentPage >= totalPages - 1;
    const isLessonCompleted = selectedLesson ? completedLessons.includes(selectedLesson.id) : false;

    return (
        <div className="lessons-page">
            <div className="container">
                <div className="page-header animate-fadeIn">
                    <h1>📚 Siber Güvenlik Dersleri</h1>
                    <p>Temel konulardan ileri düzey tekniklere kadar kapsamlı eğitim içerikleri</p>
                    {userToken && (
                        <div className={`completion-box ${completedLessons.length > 0 ? '' : 'empty'}`}>
                            ✅ {completedLessons.length} / {lessons.length} ders tamamlandı
                        </div>
                    )}
                </div>

                <div className="category-filter animate-fadeIn">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            className={`filter-btn ${filter === cat.id ? 'active' : ''}`}
                            onClick={() => setFilter(cat.id)}
                        >
                            <span>{cat.icon}</span>
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Difficulty Filter */}
                <div className="difficulty-filter animate-fadeIn">
                    <span className="filter-label">Zorluk:</span>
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

                <div className="lessons-grid">
                    {filteredLessons.map((lesson, index) => {
                        const isCompleted = completedLessons.includes(lesson.id);
                        return (
                            <div
                                key={lesson.id}
                                className={`lesson-card animate-fadeIn ${isCompleted ? 'completed' : ''}`}
                                style={{ animationDelay: `${index * 0.1}s` }}
                                onClick={() => openLesson(lesson)}
                            >
                                <span className={`difficulty-badge ${lesson.difficulty || 'medium'}`}>
                                    {lesson.difficulty === 'easy' ? '🟢 Kolay' : lesson.difficulty === 'hard' ? '🔴 Zor' : '🟡 Orta'}
                                </span>
                                {isCompleted && <div className="completed-badge">✓ Tamamlandı</div>}
                                <div className="lesson-icon">{lesson.icon}</div>
                                <h3>{lesson.title}</h3>
                                <div className="lesson-meta">
                                    <span className="badge badge-primary">{lesson.category}</span>
                                    <span className="duration">⏱️ {lesson.duration_minutes} dk</span>
                                </div>
                                <button className="btn btn-secondary btn-sm">
                                    {isCompleted ? 'Tekrar Oku' : 'Dersi Görüntüle'}
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* Lesson Modal with Pagination */}
                {selectedLesson && (
                    <div className="modal-overlay" onClick={() => { setSelectedLesson(null); setCurrentPage(0); }}>
                        <div className="modal-content lesson-modal" onClick={e => e.stopPropagation()}>
                            <button className="modal-close" onClick={() => { setSelectedLesson(null); setCurrentPage(0); }}>
                                ✕
                            </button>

                            <div className="modal-header">
                                <span className="modal-icon">{selectedLesson.icon}</span>
                                <h2>{selectedLesson.title}</h2>
                                <div className="modal-meta">
                                    <span className="badge badge-primary">{selectedLesson.category}</span>
                                    <span>⏱️ {selectedLesson.duration_minutes} dakika okuma</span>
                                </div>
                            </div>

                            {/* Page Progress */}
                            <div className="lesson-progress">
                                <div className="progress-bar-container">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
                                    ></div>
                                </div>
                                <span className="progress-text">Sayfa {currentPage + 1} / {totalPages}</span>
                            </div>

                            <div className="modal-body">
                                <div className="lesson-section current">
                                    <h3>{selectedLesson.content.sections[currentPage].title}</h3>
                                    <p>{selectedLesson.content.sections[currentPage].content}</p>
                                </div>
                            </div>

                            <div className="modal-footer lesson-nav">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                                    disabled={currentPage === 0}
                                >
                                    ← Önceki
                                </button>

                                <div className="page-dots">
                                    {selectedLesson.content.sections.map((_, idx) => (
                                        <span
                                            key={idx}
                                            className={`dot ${idx === currentPage ? 'active' : ''} ${idx < currentPage ? 'completed' : ''}`}
                                            onClick={() => setCurrentPage(idx)}
                                        ></span>
                                    ))}
                                </div>

                                {isLastPage ? (
                                    isLessonCompleted ? (
                                        <button
                                            className="btn btn-success"
                                            onClick={() => { setSelectedLesson(null); setCurrentPage(0); }}
                                        >
                                            ✓ Zaten Tamamlandı
                                        </button>
                                    ) : (
                                        <button
                                            className="btn btn-success"
                                            onClick={handleCompleteLesson}
                                            disabled={completing || !userToken}
                                        >
                                            {completing ? 'Tamamlanıyor...' : '✓ Dersi Tamamla'}
                                        </button>
                                    )
                                ) : (
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                    >
                                        İleri →
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
