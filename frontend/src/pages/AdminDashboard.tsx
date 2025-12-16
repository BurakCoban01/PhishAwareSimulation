import { useState, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import './AdminDashboard.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface Stats {
    totalUsers: number;
    totalEvents: number;
    clickEvents: number;
    formSubmits: number;
    scenarioCompletions: number;
    fellForPhish: number;
    quizCompletions: number;
    avgQuizScore: number;
    clickThroughRate: number;
    phishSuccessRate: number;
}

interface Event {
    id: number;
    user_token: string;
    event_type: string;
    page_url: string;
    element_id: string;
    scenario_id: string;
    created_at: string;
    display_name: string;
}

interface TimeToClickData {
    bucket: string;
    count: number;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [events, setEvents] = useState<Event[]>([]);
    const [timeToClick, setTimeToClick] = useState<TimeToClickData[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'analytics'>('overview');

    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 10000); // Refresh every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, eventsRes, ttcRes] = await Promise.all([
                fetch('/api/admin/stats'),
                fetch('/api/admin/events?limit=20'),
                fetch('/api/admin/time-to-click')
            ]);

            const statsData = await statsRes.json();
            const eventsData = await eventsRes.json();
            const ttcData = await ttcRes.json();

            setStats(statsData);
            setEvents(eventsData.events || []);
            setTimeToClick(ttcData || []);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportCSV = async () => {
        try {
            const response = await fetch('/api/admin/export/events');
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'phishaware_events.csv';
            a.click();
        } catch (error) {
            console.error('Export failed:', error);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Dashboard yükleniyor...</p>
            </div>
        );
    }

    const pieChartData = {
        labels: ['Phishing\'e Düşenler', 'Tespit Edenler'],
        datasets: [{
            data: [stats?.fellForPhish || 0, (stats?.scenarioCompletions || 0) - (stats?.fellForPhish || 0)],
            backgroundColor: ['rgba(239, 68, 68, 0.8)', 'rgba(16, 185, 129, 0.8)'],
            borderColor: ['#ef4444', '#10b981'],
            borderWidth: 2
        }]
    };

    const timeToClickChart = {
        labels: timeToClick.map(t => t.bucket),
        datasets: [{
            label: 'Kullanıcı Sayısı',
            data: timeToClick.map(t => t.count),
            backgroundColor: 'rgba(99, 102, 241, 0.6)',
            borderColor: '#6366f1',
            borderWidth: 2
        }]
    };

    const eventTypeData = {
        labels: ['Tıklama', 'Form Gönderme', 'Sayfa Görüntüleme', 'Senaryo'],
        datasets: [{
            label: 'Olay Sayısı',
            data: [
                stats?.clickEvents || 0,
                stats?.formSubmits || 0,
                (stats?.totalEvents || 0) - (stats?.clickEvents || 0) - (stats?.formSubmits || 0),
                stats?.scenarioCompletions || 0
            ],
            backgroundColor: [
                'rgba(99, 102, 241, 0.6)',
                'rgba(236, 72, 153, 0.6)',
                'rgba(6, 182, 212, 0.6)',
                'rgba(245, 158, 11, 0.6)'
            ],
            borderWidth: 0
        }]
    };

    return (
        <div className="admin-dashboard">
            <div className="container">
                <div className="dashboard-header animate-fadeIn">
                    <div className="header-left">
                        <h1>📊 Admin Dashboard</h1>
                        <p>Gerçek zamanlı kullanıcı davranış analizi</p>
                    </div>
                    <div className="header-actions">
                        <button className="btn btn-secondary btn-sm" onClick={fetchDashboardData}>
                            🔄 Yenile
                        </button>
                        <button className="btn btn-primary btn-sm" onClick={exportCSV}>
                            📥 CSV İndir
                        </button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="dashboard-tabs animate-fadeIn">
                    <button
                        className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        📈 Genel Bakış
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
                        onClick={() => setActiveTab('events')}
                    >
                        📋 Olaylar
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                        onClick={() => setActiveTab('analytics')}
                    >
                        📊 Analitik
                    </button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <>
                        {/* Stats Cards */}
                        <div className="stats-grid animate-fadeIn">
                            <div className="stat-card">
                                <div className="stat-icon">👥</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.totalUsers || 0}</div>
                                    <div className="stat-label">Toplam Kullanıcı</div>
                                    <div className="stat-desc">(Platforma kayıt olmuş kişi sayısı)</div>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">📊</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.totalEvents || 0}</div>
                                    <div className="stat-label">Toplam Olay</div>
                                    <div className="stat-desc">(Tıklama, form gönderme, sayfa görüntüleme vb.)</div>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">🎯</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.clickThroughRate?.toFixed(1) || 0}%</div>
                                    <div className="stat-label">Tıklama Oranı (CTR)</div>
                                    <div className="stat-desc">(Tıklama / Toplam Olay yüzdesi)</div>
                                </div>
                            </div>

                            <div className="stat-card danger">
                                <div className="stat-icon">⚠️</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.phishSuccessRate?.toFixed(1) || 0}%</div>
                                    <div className="stat-label">Phishing Başarı Oranı</div>
                                    <div className="stat-desc">(Phishing'e düşen / Senaryo tamamlayan)</div>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">🎮</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.scenarioCompletions || 0}</div>
                                    <div className="stat-label">Senaryo Tamamlama</div>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">📝</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.quizCompletions || 0}</div>
                                    <div className="stat-label">Quiz Tamamlama</div>
                                </div>
                            </div>

                            <div className="stat-card success">
                                <div className="stat-icon">🏆</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.avgQuizScore || 0}</div>
                                    <div className="stat-label">Ortalama Quiz Puanı</div>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">🖱️</div>
                                <div className="stat-info">
                                    <div className="stat-value">{stats?.clickEvents || 0}</div>
                                    <div className="stat-label">Tıklama Olayları</div>
                                    <div className="stat-desc">(Link, buton vb. tıklama sayısı)</div>
                                </div>
                            </div>
                        </div>

                        {/* Charts */}
                        <div className="charts-grid animate-fadeIn">
                            <div className="chart-card">
                                <h3>Phishing Tespit Oranı</h3>
                                <div className="chart-container pie">
                                    <Doughnut
                                        data={pieChartData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: { position: 'bottom', labels: { color: '#a1a1aa' } }
                                            }
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="chart-card">
                                <h3>Olay Türleri Dağılımı</h3>
                                <div className="chart-container">
                                    <Bar
                                        data={eventTypeData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: { display: false }
                                            },
                                            scales: {
                                                y: {
                                                    beginAtZero: true,
                                                    grid: { color: 'rgba(255,255,255,0.1)' },
                                                    ticks: { color: '#a1a1aa' }
                                                },
                                                x: {
                                                    grid: { display: false },
                                                    ticks: { color: '#a1a1aa' }
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Events Tab */}
                {activeTab === 'events' && (
                    <div className="events-section animate-fadeIn">
                        <div className="section-header">
                            <h3>📋 Son Olaylar</h3>
                            <span className="live-indicator">🔴 Canlı</span>
                        </div>
                        <div className="events-table">
                            {events.length > 0 ? (
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Zaman</th>
                                            <th>Kullanıcı</th>
                                            <th>Olay Türü</th>
                                            <th>Sayfa</th>
                                            <th>Senaryo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {events.map(event => (
                                            <tr key={event.id}>
                                                <td>{new Date(event.created_at).toLocaleString('tr-TR')}</td>
                                                <td>{event.display_name || event.user_token?.substring(0, 8)}</td>
                                                <td>
                                                    <span className={`badge badge-${getEventBadge(event.event_type)}`}>
                                                        {event.event_type}
                                                    </span>
                                                </td>
                                                <td>{event.page_url || '-'}</td>
                                                <td>{event.scenario_id || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="empty-state">
                                    <div className="empty-icon">📭</div>
                                    <h4>Henüz Olay Yok</h4>
                                    <p>Kullanıcılar senaryoları tamamladığında olaylar burada görünecek.</p>
                                    <p className="hint">Platformda gezinerek veya senaryoları tamamlayarak test edebilirsiniz.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Analytics Tab */}
                {activeTab === 'analytics' && (
                    <div className="analytics-section animate-fadeIn">
                        <div className="chart-card full-width">
                            <h3>⏱️ Tıklama Süresi Histogramı (Time-to-Click)</h3>
                            <p className="chart-desc">Kullanıcıların phishing linkine tıklamadan önce geçirdiği süre</p>
                            <div className="chart-container">
                                <Bar
                                    data={timeToClickChart}
                                    options={{
                                        responsive: true,
                                        plugins: {
                                            legend: { display: false }
                                        },
                                        scales: {
                                            y: {
                                                beginAtZero: true,
                                                grid: { color: 'rgba(255,255,255,0.1)' },
                                                ticks: { color: '#a1a1aa' }
                                            },
                                            x: {
                                                grid: { display: false },
                                                ticks: { color: '#a1a1aa' }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        </div>

                        <div className="analytics-insights">
                            <div className="insight-card">
                                <h4>📌 Önemli Bulgular</h4>
                                <ul>
                                    <li>Kullanıcıların <strong>{stats?.phishSuccessRate?.toFixed(1) || 0}%</strong>'i phishing simülasyonuna düştü</li>
                                    <li>Ortalama quiz puanı: <strong>{stats?.avgQuizScore || 0}/100</strong></li>
                                    <li>Toplam <strong>{stats?.scenarioCompletions || 0}</strong> senaryo tamamlandı</li>
                                    <li>En çok tıklanan olay türü: <strong>click</strong></li>
                                </ul>
                            </div>

                            <div className="insight-card">
                                <h4>💡 Öneriler</h4>
                                <ul>
                                    <li>Phishing oranı yüksekse ek eğitim modülleri eklenebilir</li>
                                    <li>Düşük quiz puanları için ilgili dersler önerilmeli</li>
                                    <li>Hızlı tıklama yapan kullanıcılar daha dikkatli olmaya teşvik edilmeli</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function getEventBadge(eventType: string): string {
    switch (eventType) {
        case 'click': return 'primary';
        case 'form_submit': return 'danger';
        case 'page_view': return 'success';
        case 'scenario_start': return 'warning';
        case 'scenario_complete': return 'success';
        case 'quiz_complete': return 'success';
        case 'lesson_complete': return 'primary';
        case 'hover': return 'secondary';
        default: return 'primary';
    }
}
