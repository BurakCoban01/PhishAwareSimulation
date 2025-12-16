import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { setUserToken, getUserToken } from '../trackers/eventTracker';
import './ConsentPage.css';

export default function ConsentPage() {
    const navigate = useNavigate();
    const [mode, setMode] = useState<'register' | 'login'>('register');
    const [formData, setFormData] = useState({
        displayName: '',
        email: '',
        password: '',
        consentData: false,
        consentSimulation: false,
        consentEducation: false
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const allConsentGiven = formData.consentData && formData.consentSimulation && formData.consentEducation;

    // Check if already logged in
    useEffect(() => {
        const token = getUserToken();
        if (token) {
            navigate('/scenarios');
        }
    }, [navigate]);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!allConsentGiven) {
            setError('Devam etmek için tüm onay kutularını işaretlemeniz gerekmektedir.');
            return;
        }

        if (!formData.email || !formData.password) {
            setError('E-posta ve şifre gereklidir.');
            return;
        }

        if (formData.password.length < 6) {
            setError('Şifre en az 6 karakter olmalıdır.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    displayName: formData.displayName || 'Kullanıcı',
                    email: formData.email,
                    password: formData.password,
                    consentGiven: true
                })
            });

            const data = await response.json();

            if (data.success && data.token) {
                setUserToken(data.token);
                localStorage.setItem('phishaware_user', JSON.stringify({
                    token: data.token,
                    displayName: data.displayName,
                    email: data.email
                }));
                navigate('/scenarios');
            } else {
                setError(data.error || 'Kayıt sırasında bir hata oluştu.');
            }
        } catch (err) {
            setError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.email || !formData.password) {
            setError('E-posta ve şifre gereklidir.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (data.success && data.token) {
                setUserToken(data.token);
                localStorage.setItem('phishaware_user', JSON.stringify({
                    token: data.token,
                    displayName: data.displayName,
                    email: data.email
                }));
                navigate('/scenarios');
            } else {
                setError(data.error || 'Giriş başarısız.');
            }
        } catch (err) {
            setError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="consent-page">
            <div className="container">
                <div className="consent-card animate-fadeIn">
                    <div className="consent-header">
                        <div className="consent-icon">{mode === 'register' ? '📋' : '🔐'}</div>
                        <h1>{mode === 'register' ? 'Platforma Kayıt' : 'Giriş Yap'}</h1>
                        <p>PhishAware Siber Güvenlik Farkındalık Platformu</p>
                    </div>

                    {/* Mode Toggle */}
                    <div className="mode-toggle">
                        <button
                            className={`toggle-btn ${mode === 'register' ? 'active' : ''}`}
                            onClick={() => { setMode('register'); setError(''); }}
                        >
                            Kayıt Ol
                        </button>
                        <button
                            className={`toggle-btn ${mode === 'login' ? 'active' : ''}`}
                            onClick={() => { setMode('login'); setError(''); }}
                        >
                            Giriş Yap
                        </button>
                    </div>

                    {mode === 'register' && (
                        <div className="consent-info">
                            <h3>🔒 Gizlilik ve Güvenlik Bildirimi</h3>
                            <div className="info-content">
                                <p>Bu platform, <strong>eğitim amaçlı</strong> bir phishing simülasyon ve siber güvenlik farkındalık platformudur.</p>

                                <div className="info-section">
                                    <h4>📊 Toplanan Veriler:</h4>
                                    <ul>
                                        <li>E-posta ve şifreli hesap bilgisi</li>
                                        <li>Tıklama ve etkileşim verileri</li>
                                        <li>Quiz ve senaryo sonuçları</li>
                                        <li>Sayfa görüntüleme süreleri</li>
                                    </ul>
                                </div>

                                <div className="warning-box">
                                    <strong>⚠️ Önemli:</strong> Simülasyonlarda karşılaşacağınız formlar eğitim amaçlıdır.
                                    <strong className="highlight"> Gerçek şifre veya kişisel bilgilerinizi GİRMEYİN!</strong>
                                </div>
                            </div>
                        </div>
                    )}

                    <form onSubmit={mode === 'register' ? handleRegister : handleLogin} className="consent-form">
                        {mode === 'register' && (
                            <div className="input-group">
                                <label className="input-label" htmlFor="displayName">
                                    Görünen Ad
                                </label>
                                <input
                                    type="text"
                                    id="displayName"
                                    className="input"
                                    placeholder="Örn: Ahmet"
                                    value={formData.displayName}
                                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                                />
                            </div>
                        )}

                        <div className="input-group">
                            <label className="input-label" htmlFor="email">
                                E-posta Adresi *
                            </label>
                            <input
                                type="email"
                                id="email"
                                className="input"
                                placeholder="ornek@email.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="password">
                                Şifre *
                            </label>
                            <input
                                type="password"
                                id="password"
                                className="input"
                                placeholder={mode === 'register' ? 'En az 6 karakter' : 'Şifreniz'}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>

                        {mode === 'register' && (
                            <div className="consent-checkboxes">
                                <div className="checkbox-group">
                                    <input
                                        type="checkbox"
                                        id="consentData"
                                        className="checkbox"
                                        checked={formData.consentData}
                                        onChange={(e) => setFormData({ ...formData, consentData: e.target.checked })}
                                    />
                                    <label htmlFor="consentData" className="checkbox-label">
                                        <strong>Veri Toplama Onayı:</strong> Etkileşim verilerimin toplanmasını ve analiz edilmesini kabul ediyorum.
                                    </label>
                                </div>

                                <div className="checkbox-group">
                                    <input
                                        type="checkbox"
                                        id="consentSimulation"
                                        className="checkbox"
                                        checked={formData.consentSimulation}
                                        onChange={(e) => setFormData({ ...formData, consentSimulation: e.target.checked })}
                                    />
                                    <label htmlFor="consentSimulation" className="checkbox-label">
                                        <strong>Simülasyon Onayı:</strong> Eğitim amaçlı phishing simülasyonlarına katılmayı kabul ediyorum.
                                    </label>
                                </div>

                                <div className="checkbox-group">
                                    <input
                                        type="checkbox"
                                        id="consentEducation"
                                        className="checkbox"
                                        checked={formData.consentEducation}
                                        onChange={(e) => setFormData({ ...formData, consentEducation: e.target.checked })}
                                    />
                                    <label htmlFor="consentEducation" className="checkbox-label">
                                        <strong>Eğitim Onayı:</strong> Bu platformun amacının siber güvenlik farkındalığı oluşturmak olduğunu anlıyorum.
                                    </label>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="alert alert-danger">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg consent-submit"
                            disabled={loading || (mode === 'register' && !allConsentGiven)}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner" style={{ width: 20, height: 20 }}></span>
                                    {mode === 'register' ? 'Kaydediliyor...' : 'Giriş yapılıyor...'}
                                </>
                            ) : (
                                mode === 'register' ? '✅ Kayıt Ol ve Başla' : '🔐 Giriş Yap'
                            )}
                        </button>
                    </form>

                    <div className="consent-footer">
                        <Link to="/admin/login" className="admin-link">
                            🔧 Admin Girişi
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
