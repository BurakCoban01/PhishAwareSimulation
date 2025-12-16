import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUserToken } from '../trackers/eventTracker';
import './ScenariosPage.css';

interface Scenario {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    icon: string;
}

interface ScenarioResult {
    scenario_id: string;
    fell_for_phish: number;
    latest: string;
}

export default function ScenariosPage() {
    const [scenarios, setScenarios] = useState<Scenario[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [scenarioResults, setScenarioResults] = useState<Record<string, boolean>>({});

    const userToken = getUserToken();

    useEffect(() => {
        fetchScenarios();
        if (userToken) {
            fetchResults();
        }
    }, [userToken]);

    const fetchScenarios = async () => {
        try {
            const response = await fetch('/api/scenarios');
            const data = await response.json();
            setScenarios(data);
        } catch (error) {
            console.error('Failed to fetch scenarios:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchResults = async () => {
        try {
            const response = await fetch(`/api/user/${userToken}/results`);
            const data = await response.json();
            const results: Record<string, boolean> = {};
            (data.latestScenarioResults || []).forEach((sr: ScenarioResult) => {
                results[sr.scenario_id] = sr.fell_for_phish === 0;
            });
            setScenarioResults(results);
        } catch (error) {
            console.error('Failed to fetch results:', error);
        }
    };

    const categories = [
        { id: 'all', label: 'Tümü', icon: '🎮' },
        { id: 'phishing', label: 'Phishing', icon: '🎣' },
        { id: 'malware', label: 'Zararlı Yazılım', icon: '🦠' },
        { id: 'social-engineering', label: 'Sosyal Mühendislik', icon: '🎭' }
    ];

    const difficulties: Record<string, { label: string; color: string }> = {
        easy: { label: 'Kolay', color: 'success' },
        medium: { label: 'Orta', color: 'warning' },
        hard: { label: 'Zor', color: 'danger' }
    };

    const filteredScenarios = filter === 'all'
        ? scenarios
        : scenarios.filter(s => s.category === filter);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Senaryolar yükleniyor...</p>
            </div>
        );
    }

    return (
        <div className="scenarios-page">
            <div className="container">
                <div className="page-header animate-fadeIn">
                    <h1>🎮 İnteraktif Senaryolar</h1>
                    <p>Gerçekçi simülasyonlarla phishing ve siber saldırıları deneyimleyin</p>
                    {userToken && Object.keys(scenarioResults).length > 0 && (
                        <div className={`completion-box ${Object.values(scenarioResults).filter(v => v).length > 0 ? '' : 'empty'}`}>
                            🛡️ {Object.values(scenarioResults).filter(v => v).length} / {Object.keys(scenarioResults).length} senaryo tespit edildi
                        </div>
                    )}
                </div>

                {!userToken && (
                    <div className="alert alert-warning animate-fadeIn">
                        <strong>⚠️ Dikkat:</strong> Senaryolardan tam fayda görmek için lütfen{' '}
                        <Link to="/consent">kayıt olun</Link>. Kayıt olmadan da senaryoları görüntüleyebilirsiniz.
                    </div>
                )}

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

                <div className="scenarios-grid">
                    {filteredScenarios.map((scenario, index) => {
                        const hasResult = scenarioResults.hasOwnProperty(scenario.id);
                        const detected = scenarioResults[scenario.id];

                        return (
                            <div
                                key={scenario.id}
                                className={`scenario-card animate-fadeIn ${hasResult ? (detected ? 'detected' : 'fell') : ''}`}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className={`scenario-difficulty badge badge-${difficulties[scenario.difficulty]?.color || 'primary'}`}>
                                    {difficulties[scenario.difficulty]?.label || scenario.difficulty}
                                </div>

                                {hasResult && (
                                    <div className={`scenario-result-badge ${detected ? 'success' : 'danger'}`}>
                                        {detected ? '✓ Tespit Edildi' : '✗ Kandınız'}
                                    </div>
                                )}

                                <div className="scenario-icon">{scenario.icon}</div>
                                <h3>{scenario.title}</h3>
                                <p>{scenario.description}</p>

                                <div className="scenario-meta">
                                    <span className="badge badge-primary">{scenario.category}</span>
                                </div>

                                <Link to={`/scenarios/${scenario.id}`} className="btn btn-primary">
                                    {hasResult ? '🔄 Tekrar Dene' : '🚀 Senaryoyu Başlat'}
                                </Link>
                            </div>
                        );
                    })}
                </div>

                <div className="scenarios-info animate-fadeIn">
                    <div className="info-card">
                        <h3>🎯 Nasıl Çalışır?</h3>
                        <ol>
                            <li>Bir senaryo seçin ve başlatın</li>
                            <li>Gerçekçi simülasyon ortamında etkileşimde bulunun</li>
                            <li>Tehlike işaretlerini tespit etmeye çalışın</li>
                            <li>Senaryo sonunda detaylı geri bildirim alın</li>
                        </ol>
                    </div>

                    <div className="info-card">
                        <h3>🛡️ Güvenlik Notu</h3>
                        <p>
                            Bu senaryolar tamamen <strong>eğitim amaçlıdır</strong>.
                            Hiçbir gerçek veri toplanmaz veya zarar verilemez.
                            Senaryolarda göreceğiniz formlara <strong>gerçek bilgilerinizi girmeyiniz</strong>.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
