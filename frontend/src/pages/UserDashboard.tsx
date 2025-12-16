import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { getUserToken } from '../trackers/eventTracker';
import './UserDashboard.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

interface UserStats {
    quizzesTaken: number;
    quizzesPassed: number;
    scenariosCompleted: number;
    scenariosDetected: number;
    lessonsCompleted: number;
    avgQuizScore: number;
}

interface UserInfo {
    display_name: string;
    email: string;
    created_at: string;
}

export default function UserDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState<UserStats | null>(null);
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [loading, setLoading] = useState(true);

    const userToken = getUserToken();

    useEffect(() => {
        if (!userToken) {
            navigate('/consent');
            return;
        }
        fetchUserData();
    }, [userToken, navigate]);

    const fetchUserData = async () => {
        try {
            const [statsRes, userRes] = await Promise.all([
                fetch(`/api/user/${userToken}/stats`),
                fetch(`/api/user/${userToken}`)
            ]);

            const statsData = await statsRes.json();
            const userData = await userRes.json();

            setStats(statsData);
            setUserInfo(userData);
        } catch (error) {
            console.error('Failed to fetch user data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('phishaware_token');
        localStorage.removeItem('phishaware_user');
        navigate('/');
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Dashboard yükleniyor...</p>
            </div>
        );
    }

    const progressData = {
        labels: ['Quiz', 'Senaryo', 'Ders'],
        datasets: [{
            label: 'Tamamlanan',
            data: [
                stats?.quizzesTaken || 0,
                stats?.scenariosCompleted || 0,
                stats?.lessonsCompleted || 0
            ],
            backgroundColor: [
                'rgba(99, 102, 241, 0.8)',
                'rgba(236, 72, 153, 0.8)',
                'rgba(16, 185, 129, 0.8)'
            ]
        }]
    };

    const detected = stats?.scenariosDetected || 0;
    const fell = (stats?.scenariosCompleted || 0) - detected;
    const phishingData = {
        labels: ['Tespit Edildi (' + detected + ')', 'Kandı (' + fell + ')'],
        datasets: [{
            data: [detected, fell],
            backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(239, 68, 68, 0.8)']
        }]
    };

    const overallScore = stats ?
        Math.round(((stats.quizzesPassed / Math.max(stats.quizzesTaken, 1)) * 50) +
            ((stats.scenariosDetected / Math.max(stats.scenariosCompleted, 1)) * 50)) : 0;

    return (
        <div className="user-dashboard">
            <div className="container">
                {/* Header */}
                <div className="dashboard-header animate-fadeIn">
                    <div className="header-left">
                        <h1>👤 Kişisel Dashboard</h1>
                        <p>Hoş geldin, <strong>{userInfo?.display_name || 'Kullanıcı'}</strong></p>
                    </div>
                    <div className="header-actions">
                        <button className="btn btn-secondary btn-sm" onClick={fetchUserData}>
                            🔄 Yenile
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={handleLogout}>
                            🚪 Çıkış Yap
                        </button>
                    </div>
                </div>

                {/* Overall Score */}
                <div className="score-banner animate-fadeIn">
                    <div className="score-circle">
                        <span className="score-number">{overallScore}</span>
                        <span className="score-label">/100</span>
                    </div>
                    <div className="score-info">
                        <h2>Genel Performans</h2>
                        <p>
                            {overallScore >= 80 ? 'Mükemmel! Siber güvenlik bilginiz çok iyi.' :
                                overallScore >= 60 ? 'İyi gidiyorsunuz, pratik yapmaya devam edin.' :
                                    overallScore >= 40 ? 'Gelişme alanlarınız var, dersleri inceleyin.' :
                                        'Siber güvenlik konusunda daha dikkatli olmalısınız.'}
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid animate-fadeIn">
                    <div className="stat-card">
                        <div className="stat-icon">📝</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats?.quizzesTaken || 0}</div>
                            <div className="stat-label">Quiz Yapıldı</div>
                        </div>
                    </div>

                    <div className="stat-card success">
                        <div className="stat-icon">✅</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats?.quizzesPassed || 0}</div>
                            <div className="stat-label">Quiz Başarılı</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">🎮</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats?.scenariosCompleted || 0}</div>
                            <div className="stat-label">Senaryo Tamamlandı</div>
                        </div>
                    </div>

                    <div className="stat-card success">
                        <div className="stat-icon">🛡️</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats?.scenariosDetected || 0}</div>
                            <div className="stat-label">Phishing Tespit Edildi</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">📚</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats?.lessonsCompleted || 0}</div>
                            <div className="stat-label">Ders Tamamlandı</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">📊</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats?.avgQuizScore || 0}</div>
                            <div className="stat-label">Ortalama Quiz Puanı</div>
                        </div>
                    </div>
                </div>

                {/* Charts */}
                <div className="charts-grid animate-fadeIn">
                    <div className="chart-card">
                        <h3>📊 İlerleme Durumu</h3>
                        <div className="chart-container">
                            <Bar
                                data={progressData}
                                options={{
                                    responsive: true,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        y: { beginAtZero: true, ticks: { color: '#a1a1aa' } },
                                        x: { ticks: { color: '#a1a1aa' } }
                                    }
                                }}
                            />
                        </div>
                    </div>

                    <div className="chart-card">
                        <h3>🛡️ Phishing Tespit Oranı</h3>
                        <div className="chart-container pie">
                            <Doughnut
                                data={phishingData}
                                options={{
                                    responsive: true,
                                    plugins: { legend: { position: 'bottom', labels: { color: '#a1a1aa' } } }
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions animate-fadeIn">
                    <h3>🚀 Hızlı Erişim</h3>
                    <div className="action-buttons">
                        <Link to="/scenarios" className="action-btn">
                            <span className="action-icon">🎮</span>
                            <span>Senaryo Dene</span>
                        </Link>
                        <Link to="/quizzes" className="action-btn">
                            <span className="action-icon">❓</span>
                            <span>Quiz Çöz</span>
                        </Link>
                        <Link to="/lessons" className="action-btn">
                            <span className="action-icon">📚</span>
                            <span>Ders İncele</span>
                        </Link>
                        <Link to="/feedback" className="action-btn">
                            <span className="action-icon">📊</span>
                            <span>Detaylı Sonuçlar</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
