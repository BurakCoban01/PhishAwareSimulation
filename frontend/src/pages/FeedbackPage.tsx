import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUserToken } from '../trackers/eventTracker';
import './FeedbackPage.css';

interface QuizResult {
    id: number;
    quiz_id: string;
    quiz_title: string;
    category: string;
    score: number;
    completed_at: string;
}

interface ScenarioResult {
    id: number;
    scenario_id: string;
    scenario_title: string;
    category: string;
    fell_for_phish: number;
    completed_at: string;
}

interface UserResults {
    quizResults: QuizResult[];
    scenarioResults: ScenarioResult[];
}

export default function FeedbackPage() {
    const [results, setResults] = useState<UserResults | null>(null);
    const [loading, setLoading] = useState(true);
    const userToken = getUserToken();

    useEffect(() => {
        if (userToken) {
            fetchResults();
        } else {
            setLoading(false);
        }
    }, [userToken]);

    const fetchResults = async () => {
        try {
            const response = await fetch(`/api/user/${userToken}/results`);
            const data = await response.json();
            setResults(data);
        } catch (error) {
            console.error('Failed to fetch results:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateOverallScore = (): number => {
        if (!results) return 0;

        let total = 0;
        let count = 0;

        // Quiz scores
        results.quizResults.forEach(q => {
            total += q.score;
            count++;
        });

        // Scenario scores (100 if detected phishing, 0 if fell)
        results.scenarioResults.forEach(s => {
            total += s.fell_for_phish ? 0 : 100;
            count++;
        });

        return count > 0 ? Math.round(total / count) : 0;
    };

    const getScoreLevel = (score: number): { label: string; color: string; emoji: string } => {
        if (score >= 80) return { label: 'Mükemmel', color: 'success', emoji: '🏆' };
        if (score >= 60) return { label: 'İyi', color: 'primary', emoji: '👍' };
        if (score >= 40) return { label: 'Orta', color: 'warning', emoji: '📚' };
        return { label: 'Geliştirilmeli', color: 'danger', emoji: '⚠️' };
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Sonuçlar yükleniyor...</p>
            </div>
        );
    }

    if (!userToken) {
        return (
            <div className="feedback-page">
                <div className="container">
                    <div className="no-results animate-fadeIn">
                        <div className="no-results-icon">🔐</div>
                        <h2>Oturum Bulunamadı</h2>
                        <p>Sonuçlarınızı görmek için önce platforma kayıt olmanız gerekmektedir.</p>
                        <Link to="/consent" className="btn btn-primary">
                            📋 Kayıt Ol
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const overallScore = calculateOverallScore();
    const scoreLevel = getScoreLevel(overallScore);

    return (
        <div className="feedback-page">
            <div className="container">
                <div className="page-header animate-fadeIn">
                    <h1>📊 Kişisel Geri Bildirim</h1>
                    <p>Siber güvenlik farkındalık performansınız</p>
                </div>

                {/* Overall Score Card */}
                <div className="score-card animate-fadeIn">
                    <div className="score-visual">
                        <div className={`score-circle ${scoreLevel.color}`}>
                            <span className="score-emoji">{scoreLevel.emoji}</span>
                            <span className="score-number">{overallScore}</span>
                            <span className="score-max">/100</span>
                        </div>
                    </div>
                    <div className="score-info">
                        <h2>Genel Performans: <span className={`text-${scoreLevel.color}`}>{scoreLevel.label}</span></h2>
                        <p>
                            {overallScore >= 80
                                ? 'Tebrikler! Siber güvenlik konusunda yüksek farkındalığa sahipsiniz.'
                                : overallScore >= 60
                                    ? 'İyi gidiyorsunuz! Biraz daha pratik ile daha iyi olabilirsiniz.'
                                    : overallScore >= 40
                                        ? 'Gelişim alanlarınız var. Derslerimizi incelemenizi öneririz.'
                                        : 'Siber güvenlik konusunda dikkatli olmalısınız. Eğitim modüllerini tamamlayın.'
                            }
                        </p>
                    </div>
                </div>

                {/* Results Grid */}
                <div className="results-grid animate-fadeIn">
                    {/* Quiz Results */}
                    <div className="results-section">
                        <h3>📝 Quiz Sonuçları</h3>
                        {results?.quizResults && results.quizResults.length > 0 ? (
                            <div className="results-list">
                                {results.quizResults.slice(0, 10).map(quiz => (
                                    <div key={quiz.id} className={`result-item ${quiz.score >= 70 ? 'passed' : 'failed'}`}>
                                        <div className="result-info">
                                            <span className="result-title">{quiz.quiz_title}</span>
                                            <span className="result-date">
                                                {new Date(quiz.completed_at).toLocaleDateString('tr-TR')}
                                            </span>
                                        </div>
                                        <div className={`result-score ${quiz.score >= 70 ? 'success' : 'danger'}`}>
                                            {quiz.score}%
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <p>Henüz quiz tamamlamadınız.</p>
                                <Link to="/quizzes" className="btn btn-secondary btn-sm">
                                    Quiz Çöz →
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Scenario Results */}
                    <div className="results-section">
                        <h3>🎮 Senaryo Sonuçları</h3>
                        {results?.scenarioResults && results.scenarioResults.length > 0 ? (
                            <div className="results-list">
                                {results.scenarioResults.slice(0, 10).map(scenario => (
                                    <div key={scenario.id} className={`result-item ${scenario.fell_for_phish ? 'failed' : 'passed'}`}>
                                        <div className="result-info">
                                            <span className="result-title">{scenario.scenario_title}</span>
                                            <span className="result-date">
                                                {new Date(scenario.completed_at).toLocaleDateString('tr-TR')}
                                            </span>
                                        </div>
                                        <div className={`result-badge ${scenario.fell_for_phish ? 'danger' : 'success'}`}>
                                            {scenario.fell_for_phish ? '😔 Düştü' : '✓ Tespit Etti'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <p>Henüz senaryo tamamlamadınız.</p>
                                <Link to="/scenarios" className="btn btn-secondary btn-sm">
                                    Senaryo Dene →
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recommendations */}
                <div className="recommendations animate-fadeIn">
                    <h3>💡 Kişiselleştirilmiş Öneriler</h3>
                    <div className="recommendation-cards">
                        {overallScore < 80 && (
                            <div className="rec-card">
                                <span className="rec-icon">📚</span>
                                <div>
                                    <h4>Derslerle Bilginizi Artırın</h4>
                                    <p>Phishing, şifre güvenliği ve sosyal mühendislik konularındaki derslerimizi inceleyin.</p>
                                    <Link to="/lessons" className="rec-link">Derslere Git →</Link>
                                </div>
                            </div>
                        )}

                        {results?.scenarioResults.some(s => s.fell_for_phish) && (
                            <div className="rec-card">
                                <span className="rec-icon">🎯</span>
                                <div>
                                    <h4>Daha Fazla Pratik Yapın</h4>
                                    <p>Phishing tespiti konusunda daha fazla senaryoya katılarak deneyim kazanın.</p>
                                    <Link to="/scenarios" className="rec-link">Senaryolara Git →</Link>
                                </div>
                            </div>
                        )}

                        {results?.quizResults.some(q => q.score < 70) && (
                            <div className="rec-card">
                                <span className="rec-icon">❓</span>
                                <div>
                                    <h4>Quizleri Tekrar Çözün</h4>
                                    <p>Düşük puan aldığınız quizleri tekrar çözerek bilginizi pekiştirin.</p>
                                    <Link to="/quizzes" className="rec-link">Quizlere Git →</Link>
                                </div>
                            </div>
                        )}

                        {overallScore >= 80 && (
                            <div className="rec-card success">
                                <span className="rec-icon">🏆</span>
                                <div>
                                    <h4>Tebrikler!</h4>
                                    <p>Siber güvenlik konusunda yüksek farkındalığa sahipsiniz. Bu bilgileri çevrenizle paylaşın!</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Disclosure */}
                <div className="disclosure-section animate-fadeIn">
                    <div className="disclosure-card">
                        <h3>ℹ️ Eğitim Bildirimi</h3>
                        <p>
                            Bu platform, siber güvenlik farkındalığını artırmak amacıyla tasarlanmış bir <strong>eğitim simülasyonudur</strong>.
                            Karşılaştığınız tüm senaryolar kontrollü ve güvenli bir ortamda gerçekleşmiştir.
                        </p>
                        <ul>
                            <li>Hiçbir gerçek veri toplanmamış veya kötüye kullanılmamıştır</li>
                            <li>Tüm form verileri otomatik olarak anonimleştirilmiştir</li>
                            <li>Öğrendiklerinizi gerçek hayatta uygulamayı unutmayın</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
