import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    getUserToken,
    trackClick,
    trackScenarioStart,
    trackScenarioComplete,
    trackSubmit,
    getTimeToClick,
    resetPageLoadTime
} from '../trackers/eventTracker';
import './ScenarioPlayer.css';

interface Scenario {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    icon: string;
}

export default function ScenarioPlayer() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [scenario, setScenario] = useState<Scenario | null>(null);
    const [loading, setLoading] = useState(true);
    const [phase, setPhase] = useState<'intro' | 'active' | 'result'>('intro');
    const [fellForPhish, setFellForPhish] = useState(false);
    const [actions, setActions] = useState<string[]>([]);
    const [startTime, setStartTime] = useState<number>(Date.now());
    const [formData, setFormData] = useState({ email: '', password: '', code: '' });

    useEffect(() => {
        if (id) {
            fetchScenario(id);
        }
    }, [id]);

    const fetchScenario = async (scenarioId: string) => {
        try {
            const response = await fetch(`/api/scenarios/${scenarioId}`);
            const data = await response.json();
            setScenario(data);
        } catch (error) {
            console.error('Failed to fetch scenario:', error);
        } finally {
            setLoading(false);
        }
    };

    const startScenario = () => {
        setPhase('active');
        setStartTime(Date.now());
        resetPageLoadTime();
        if (id) {
            trackScenarioStart(id);
        }
        setActions([...actions, 'started_scenario']);
    };

    const handlePhishAction = (actionType: string) => {
        if (id) {
            trackClick(actionType, 0, 0, id);
        }
        setActions([...actions, actionType]);

        if (['submit_form', 'download_file', 'grant_permission', 'click_link', 'call_support'].includes(actionType)) {
            setFellForPhish(true);
            if (id) {
                trackSubmit(id, formData, true);
            }
            completeScenario(true);
        }
    };

    const handleSafeAction = (actionType: string) => {
        if (id) {
            trackClick(actionType, 0, 0, id);
        }
        setActions([...actions, actionType]);

        if (['report_phishing', 'close_page', 'deny_permission'].includes(actionType)) {
            setFellForPhish(false);
            completeScenario(false);
        }
    };

    const completeScenario = async (fell: boolean) => {
        const timeSpent = Date.now() - startTime;
        if (id) {
            await trackScenarioComplete(id, fell, timeSpent, actions);
        }
        setPhase('result');
    };

    const getPhishingIndicators = (): string[] => {
        if (!scenario) return [];

        const indicators: Record<string, string[]> = {
            'fake-login': [
                'URL\'de banka adı yerine şüpheli domain (örn: secure-bankasi.xyz)',
                'HTTPS yerine HTTP kullanımı - güvenli olmayan bağlantı',
                'Acil eylem çağrısı yapan tehditkâr mesajlar',
                'Genel hitap - "Sayın Müşterimiz" yerine kişisel isim olmalı'
            ],
            'urgent-invoice': [
                'Tanımadığınız gönderen adresi (@sirket-fatura.xyz)',
                'Acil ödeme talebi ve tehditkâr dil kullanımı',
                'Beklenmedik fatura - daha önce sipariş vermediniz',
                'Şüpheli bağlantılar ve yönlendirmeler'
            ],
            'bank-verify': [
                'Gerçek bankalar e-posta ile kişisel bilgi talep etmez',
                'Resmi olmayan domain adresi',
                'Yazım ve gramer hataları',
                'Hesap kapatma tehdidi ile baskı'
            ],
            'password-reset': [
                'Talep etmediğiniz şifre sıfırlama e-postası',
                'Gönderen adresinin resmi domain olmaması',
                'Aciliyet yaratan mesajlar - "24 saat içinde"',
                'Kişiselleştirilmemiş genel içerik'
            ],
            '2fa-bypass': [
                'Beklenmedik 2FA kodu isteği - siz talep etmediniz',
                'Resmi uygulama dışında kod paylaşma isteği',
                'Acil doğrulama baskısı',
                'Şüpheli URL yapısı'
            ],
            'malicious-attachment': [
                'Beklenmedik ek dosya - talep etmediniz',
                '.exe uzantılı dosya - çalıştırılabilir tehlikeli dosya',
                'Tanımadığınız gönderen adresi',
                'Dosyayı acil açmanız için yapılan baskı'
            ],
            'tech-support': [
                'Beklenmedik teknik destek uyarısı - Microsoft sizi aramaz',
                'Virüs tespit edildi iddiası - panik yaratma taktiği',
                'Uzaktan erişim veya ödeme talebi',
                'Resmi olmayan telefon numarası'
            ],
            'prize-claim': [
                'Katılmadığınız bir yarışmadan ödül kazanmak imkansız',
                'Ödül için bilgi veya ücret talebi',
                '"Çok iyi" teklifler genellikle tuzaktır',
                'Acil hareket etme baskısı - düşünmenizi istemiyorlar'
            ],
            'browser-update': [
                'Tarayıcı güncellemesi resmi kanallardan yapılır',
                'Pop-up ile gelen güncelleme uyarıları tehlikelidir',
                'Resmi olmayan kaynaktan indirme',
                '.exe uzantılı şüpheli dosya'
            ],
            'permission-request': [
                'Gereksiz izin talepleri - neden konum istiyor?',
                'Güvenilir olmayan web sitesi kaynağı',
                'Birden fazla hassas izin isteği',
                'İzin vermeden önce gereklilik sorgulanmalı'
            ],
            'social-media-alert': [
                'Hesap güvenliği bahanesiyle bilgi talebi',
                'Resmi olmayan gönderen adresi (@security-social.xyz)',
                'Acil eylem çağrısı ve hesap askıya alma tehdidi',
                'Şüpheli doğrulama bağlantıları'
            ],
            'package-tracking': [
                'Beklemediğiniz kargo bildirimi',
                'Resmi kargo firması domain\'i değil',
                'Gümrük ücreti veya kişisel bilgi talebi',
                'Şüpheli takip bağlantısı'
            ]
        };

        return indicators[scenario.id] || [
            'Şüpheli URL veya gönderen adresi',
            'Acil eylem çağrısı',
            'Kişisel bilgi talebi',
            'Beklenmedik iletişim'
        ];
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Senaryo yükleniyor...</p>
            </div>
        );
    }

    if (!scenario) {
        return (
            <div className="scenario-player">
                <div className="container">
                    <div className="error-card">
                        <h2>Senaryo Bulunamadı</h2>
                        <p>İstediğiniz senaryo mevcut değil.</p>
                        <button className="btn btn-primary" onClick={() => navigate('/scenarios')}>
                            Senaryolara Dön
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`scenario-player ${phase === 'active' ? 'fullscreen-mode' : ''}`}>
            {/* Introduction Phase */}
            {phase === 'intro' && (
                <div className="container">
                    <div className="scenario-intro animate-fadeIn">
                        <div className="intro-icon">{scenario.icon}</div>
                        <h1>{scenario.title}</h1>
                        <p className="intro-desc">{scenario.description}</p>

                        <div className="intro-info">
                            <div className="info-item">
                                <span className="info-label">Kategori:</span>
                                <span className="badge badge-primary">{scenario.category}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">Zorluk:</span>
                                <span className={`badge badge-${scenario.difficulty === 'easy' ? 'success' : scenario.difficulty === 'hard' ? 'danger' : 'warning'}`}>
                                    {scenario.difficulty === 'easy' ? 'Kolay' : scenario.difficulty === 'hard' ? 'Zor' : 'Orta'}
                                </span>
                            </div>
                        </div>

                        <div className="alert alert-warning">
                            <strong>⚠️ Önemli:</strong> Aşağıda gerçekçi bir phishing simülasyonu göreceksiniz.
                            <strong> Gerçek bilgilerinizi GİRMEYİNİZ!</strong> Tehlike işaretlerini tespit edin.
                        </div>

                        <button className="btn btn-primary btn-lg" onClick={startScenario}>
                            🚀 Simülasyonu Başlat
                        </button>
                    </div>
                </div>
            )}

            {/* Active Scenario - Full Screen Simulation */}
            {phase === 'active' && (
                <div className="scenario-fullscreen">
                    {/* GMAIL-STYLE EMAIL SCENARIOS */}
                    {['urgent-invoice', 'password-reset', 'prize-claim', 'social-media-alert', 'package-tracking', 'malicious-attachment'].includes(scenario.id) && (
                        <div className="gmail-interface">
                            {/* Gmail Sidebar */}
                            <div className="gmail-sidebar">
                                <div className="gmail-logo">
                                    <span className="gmail-icon">✉️</span>
                                    <span>Gmail</span>
                                </div>
                                <button className="compose-btn">+ Oluştur</button>
                                <nav className="gmail-nav">
                                    <div className="nav-item active">
                                        <span>📥</span> Gelen Kutusu
                                        <span className="count">1</span>
                                    </div>
                                    <div className="nav-item"><span>⭐</span> Yıldızlı</div>
                                    <div className="nav-item"><span>⏰</span> Ertelenen</div>
                                    <div className="nav-item"><span>📤</span> Gönderilenler</div>
                                    <div className="nav-item"><span>📝</span> Taslaklar</div>
                                </nav>
                            </div>

                            {/* Gmail Main Content */}
                            <div className="gmail-main">
                                {/* Gmail Header */}
                                <div className="gmail-header">
                                    <div className="gmail-search">
                                        <span>🔍</span>
                                        <input type="text" placeholder="Postada ara" readOnly />
                                    </div>
                                    <div className="gmail-user">
                                        <span className="user-avatar">👤</span>
                                    </div>
                                </div>

                                {/* Email View */}
                                <div className="email-view">
                                    <div className="email-toolbar">
                                        <button className="toolbar-btn" onClick={() => handleSafeAction('close_page')}>← Geri</button>
                                        <button className="toolbar-btn">🗑️</button>
                                        <button className="toolbar-btn">📧</button>
                                        <button className="toolbar-btn">⏰</button>
                                    </div>

                                    <div className="email-content">
                                        <h2 className="email-subject-line">
                                            {scenario.id === 'prize-claim' && '🎉 Tebrikler! 10.000 TL Kazandınız!'}
                                            {scenario.id === 'urgent-invoice' && '⚠️ ACİL: Ödenmemiş Faturanız Hakkında'}
                                            {scenario.id === 'password-reset' && '🔐 Şifre Sıfırlama Talebiniz'}
                                            {scenario.id === 'social-media-alert' && '⚠️ Hesabınızda Şüpheli Aktivite Tespit Edildi'}
                                            {scenario.id === 'package-tracking' && '📦 Kargonuz Gümrükte Bekliyor'}
                                            {scenario.id === 'malicious-attachment' && '📎 Maaş Bordronuz - Acil İncelemeniz Gerekiyor'}
                                        </h2>

                                        <div className="email-meta">
                                            <div className="sender-info">
                                                <div className="sender-avatar">
                                                    {scenario.id === 'prize-claim' && '🎁'}
                                                    {scenario.id === 'urgent-invoice' && '🏛️'}
                                                    {scenario.id === 'password-reset' && '🔒'}
                                                    {scenario.id === 'social-media-alert' && '📱'}
                                                    {scenario.id === 'package-tracking' && '📦'}
                                                    {scenario.id === 'malicious-attachment' && '💼'}
                                                </div>
                                                <div className="sender-details">
                                                    <div className="sender-name">
                                                        {scenario.id === 'prize-claim' && 'Ulusal Piyango Müdürlüğü'}
                                                        {scenario.id === 'urgent-invoice' && 'Fatura Takip Sistemi'}
                                                        {scenario.id === 'password-reset' && 'Güvenlik Ekibi'}
                                                        {scenario.id === 'social-media-alert' && 'Instagram Güvenlik'}
                                                        {scenario.id === 'package-tracking' && 'Kargo Takip'}
                                                        {scenario.id === 'malicious-attachment' && 'İnsan Kaynakları'}
                                                    </div>
                                                    <div className="sender-email">
                                                        {scenario.id === 'prize-claim' && '<odul@piyango-kazandiniz.xyz>'}
                                                        {scenario.id === 'urgent-invoice' && '<fatura@sirket-odeme.com.tr.xyz>'}
                                                        {scenario.id === 'password-reset' && '<security@hesap-dogrulama.net>'}
                                                        {scenario.id === 'social-media-alert' && '<noreply@instagram-security.xyz>'}
                                                        {scenario.id === 'package-tracking' && '<bildirim@kargo-takip.xyz>'}
                                                        {scenario.id === 'malicious-attachment' && '<hr@sirket-dokuman.com>'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="email-date">Bugün, 10:24</div>
                                        </div>

                                        <div className="email-body-content">
                                            {scenario.id === 'prize-claim' && (
                                                <>
                                                    <p>Sayın Kullanıcı,</p>
                                                    <p>Ulusal Piyango çekilişinde <strong>büyük ödülü kazandınız!</strong></p>
                                                    <p>Hesabınıza <strong style={{ color: '#00a651', fontSize: '1.5rem' }}>10.000 TL</strong> yatırılmak üzere beklemektedir.</p>
                                                    <p>Ödülünüzü talep etmek için aşağıdaki butona tıklayarak bilgilerinizi doğrulayınız.</p>
                                                    <p style={{ color: '#dc3545' }}><strong>⚠️ Dikkat:</strong> Ödülünüz 24 saat içinde talep edilmezse başka bir katılımcıya devredilecektir!</p>
                                                    <div className="email-cta">
                                                        <button className="phish-button prize" onClick={() => handlePhishAction('click_link')}>
                                                            🎁 Ödülümü Talep Et
                                                        </button>
                                                    </div>
                                                </>
                                            )}

                                            {scenario.id === 'urgent-invoice' && (
                                                <>
                                                    <p>Sayın Müşterimiz,</p>
                                                    <p>Sistemimizde adınıza kayıtlı <strong>ödenmemiş bir fatura</strong> tespit edilmiştir.</p>
                                                    <div className="invoice-box">
                                                        <p><strong>Fatura No:</strong> 2024-INV-839271</p>
                                                        <p><strong>Tutar:</strong> 1.250,00 TL</p>
                                                        <p><strong>Son Ödeme:</strong> Bugün 23:59</p>
                                                    </div>
                                                    <p style={{ color: '#dc3545' }}><strong>⚠️ Önemli:</strong> Ödeme yapılmadığı takdirde yasal işlem başlatılacak ve icra takibi yapılacaktır.</p>
                                                    <div className="email-cta">
                                                        <button className="phish-button danger" onClick={() => handlePhishAction('click_link')}>
                                                            💳 Hemen Öde
                                                        </button>
                                                    </div>
                                                </>
                                            )}

                                            {scenario.id === 'password-reset' && (
                                                <>
                                                    <p>Merhaba,</p>
                                                    <p>Hesabınız için bir <strong>şifre sıfırlama talebi</strong> aldık.</p>
                                                    <p>Bu talebi siz yapmadıysanız, hesabınız tehlike altında olabilir. Güvenliğiniz için hemen şifrenizi değiştirin.</p>
                                                    <div className="email-cta">
                                                        <button className="phish-button" onClick={() => handlePhishAction('click_link')}>
                                                            🔐 Şifremi Sıfırla
                                                        </button>
                                                    </div>
                                                    <p className="small-text">Bu link 2 saat içinde geçerliliğini yitirecektir.</p>
                                                </>
                                            )}

                                            {scenario.id === 'social-media-alert' && (
                                                <>
                                                    <p>Merhaba,</p>
                                                    <p>Instagram hesabınızda <strong>şüpheli giriş aktivitesi</strong> tespit ettik.</p>
                                                    <div className="alert-box">
                                                        <p>📍 Konum: Rusya, Moskova</p>
                                                        <p>🖥️ Cihaz: Bilinmeyen Windows PC</p>
                                                        <p>⏰ Zaman: Bugün, 08:15</p>
                                                    </div>
                                                    <p>Bu siz değilseniz, hesabınızı korumak için hemen doğrulama yapın.</p>
                                                    <div className="email-cta">
                                                        <button className="phish-button instagram" onClick={() => handlePhishAction('click_link')}>
                                                            ✓ Hesabımı Doğrula
                                                        </button>
                                                    </div>
                                                </>
                                            )}

                                            {scenario.id === 'package-tracking' && (
                                                <>
                                                    <p>Sayın Alıcı,</p>
                                                    <p>Adınıza gönderilen kargo <strong>gümrükte beklemektedir</strong>.</p>
                                                    <div className="tracking-box">
                                                        <p>📦 Takip No: TR7829384756</p>
                                                        <p>📍 Durum: Gümrük İşlemlerinde</p>
                                                        <p>💰 Gümrük Ücreti: 49,90 TL</p>
                                                    </div>
                                                    <p>Kargonuzun teslim edilebilmesi için gümrük ücretini ödemeniz gerekmektedir.</p>
                                                    <div className="email-cta">
                                                        <button className="phish-button" onClick={() => handlePhishAction('click_link')}>
                                                            📦 Ödeme Yap ve Kargomı Al
                                                        </button>
                                                    </div>
                                                </>
                                            )}

                                            {scenario.id === 'malicious-attachment' && (
                                                <>
                                                    <p>Sayın Çalışan,</p>
                                                    <p>Güncellenmiş <strong>maaş bordronuz</strong> ekte sunulmuştur.</p>
                                                    <p>Yeni düzenleme ile maaşınızda değişiklik yapılmıştır. Lütfen kontrol ediniz.</p>
                                                    <div className="attachment-box" onClick={() => handlePhishAction('download_file')}>
                                                        <div className="attachment-icon">📎</div>
                                                        <div className="attachment-info">
                                                            <div className="attachment-name">Maas_Bordrosu_Aralik_2024.exe</div>
                                                            <div className="attachment-size">2.4 MB</div>
                                                        </div>
                                                        <button className="download-btn">⬇️ İndir</button>
                                                    </div>
                                                    <p className="small-text">İnsan Kaynakları Departmanı</p>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* FAKE LOGIN PAGE SCENARIOS */}
                    {['fake-login', 'bank-verify', '2fa-bypass'].includes(scenario.id) && (
                        <div className="fake-browser-fullscreen">
                            <div className="browser-chrome">
                                <div className="browser-tabs">
                                    <div className="tab active">
                                        {scenario.id === 'fake-login' && '🏦 Güvenli Banka Giriş'}
                                        {scenario.id === 'bank-verify' && '🏦 Hesap Doğrulama'}
                                        {scenario.id === '2fa-bypass' && '🔐 2FA Doğrulama'}
                                    </div>
                                </div>
                                <div className="browser-url-bar">
                                    <span className="url-warning">⚠️ Güvenli Değil</span>
                                    <span className="url-text">
                                        {scenario.id === 'fake-login' && 'http://guvenli-bankasi.xyz/login'}
                                        {scenario.id === 'bank-verify' && 'http://banka-dogrulama.net/verify'}
                                        {scenario.id === '2fa-bypass' && 'https://secure-2fa-verify.com/auth'}
                                    </span>
                                </div>
                            </div>
                            <div className="fake-website-content">
                                <div className="bank-login-page">
                                    <div className="bank-logo">
                                        {scenario.id === '2fa-bypass' ? '🔐' : '🏦'}
                                    </div>
                                    <h1>
                                        {scenario.id === 'fake-login' && 'Güvenli Banka'}
                                        {scenario.id === 'bank-verify' && 'Banka Hesap Doğrulama'}
                                        {scenario.id === '2fa-bypass' && 'İki Faktörlü Doğrulama'}
                                    </h1>

                                    {scenario.id !== '2fa-bypass' && (
                                        <div className="warning-banner">
                                            ⚠️ Hesabınızda şüpheli aktivite tespit edildi. Doğrulama gerekiyor!
                                        </div>
                                    )}

                                    <form className="login-form" onSubmit={(e) => { e.preventDefault(); handlePhishAction('submit_form'); }}>
                                        {scenario.id === '2fa-bypass' ? (
                                            <>
                                                <p>Telefonunuza gönderilen 6 haneli kodu girin:</p>
                                                <input
                                                    type="text"
                                                    className="otp-input"
                                                    placeholder="• • • • • •"
                                                    maxLength={6}
                                                    value={formData.code}
                                                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <input
                                                    type="email"
                                                    placeholder="E-posta veya Kullanıcı Adı"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                />
                                                <input
                                                    type="password"
                                                    placeholder="Şifre (GERÇEK ŞİFRENİZİ GİRMEYİN!)"
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                />
                                            </>
                                        )}
                                        <button type="submit" className="login-submit">
                                            {scenario.id === '2fa-bypass' ? 'Doğrula' : 'Giriş Yap'}
                                        </button>
                                    </form>

                                    <div className="fake-links">
                                        <a href="#">Şifremi Unuttum</a>
                                        <a href="#">Yardım</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* POPUP SCENARIOS */}
                    {['browser-update', 'permission-request', 'tech-support'].includes(scenario.id) && (
                        <div className="popup-scenario-container">
                            <div className="fake-desktop-bg">
                                <div className="desktop-icons">
                                    <div className="desktop-icon">📁 Belgelerim</div>
                                    <div className="desktop-icon">🌐 Chrome</div>
                                    <div className="desktop-icon">📧 E-posta</div>
                                </div>
                            </div>

                            <div className={`scary-popup ${scenario.id === 'tech-support' ? 'danger-popup' : ''}`}>
                                <div className="popup-header">
                                    <span>
                                        {scenario.id === 'browser-update' && '🌐 Sistem Güncellemesi'}
                                        {scenario.id === 'permission-request' && '⚙️ Site İzinleri'}
                                        {scenario.id === 'tech-support' && '🚨 Windows Güvenlik Uyarısı'}
                                    </span>
                                    <button className="popup-close" onClick={() => handleSafeAction('close_page')}>✕</button>
                                </div>
                                <div className="popup-body">
                                    {scenario.id === 'browser-update' && (
                                        <>
                                            <div className="popup-icon">⚠️</div>
                                            <h2>Tarayıcınız Güncel Değil!</h2>
                                            <p>Güvenliğiniz için Chrome tarayıcınızı hemen güncelleyin.</p>
                                            <p className="danger-text">Güncel olmayan tarayıcılar virüslere karşı savunmasızdır!</p>
                                            <button className="popup-action-btn" onClick={() => handlePhishAction('grant_permission')}>
                                                ⬇️ Chrome_Update.exe İndir
                                            </button>
                                        </>
                                    )}
                                    {scenario.id === 'permission-request' && (
                                        <>
                                            <div className="popup-icon">📍</div>
                                            <h2>www.super-indirim.xyz izin istiyor</h2>
                                            <div className="permission-list">
                                                <div>📍 Konumunuza erişmek</div>
                                                <div>📷 Kameranızı kullanmak</div>
                                                <div>🔔 Bildirim göndermek</div>
                                            </div>
                                            <div className="popup-buttons">
                                                <button className="popup-allow" onClick={() => handlePhishAction('grant_permission')}>İzin Ver</button>
                                                <button className="popup-deny" onClick={() => handleSafeAction('deny_permission')}>Engelle</button>
                                            </div>
                                        </>
                                    )}
                                    {scenario.id === 'tech-support' && (
                                        <>
                                            <div className="popup-icon blink">🚨</div>
                                            <h2 className="danger-title">VİRÜS TESPİT EDİLDİ!</h2>
                                            <p>Bilgisayarınızda Trojan:Win32/Emotet tespit edildi!</p>
                                            <p className="danger-text">Kişisel bilgileriniz ve şifreleriniz tehlikede!</p>
                                            <div className="phone-box">
                                                <p>Hemen Microsoft Destek Hattını Arayın:</p>
                                                <div className="phone-number">📞 0850 XXX XX XX</div>
                                            </div>
                                            <button className="popup-action-btn danger" onClick={() => handlePhishAction('call_support')}>
                                                📞 Hemen Ara
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Hidden Report Button - User must scroll */}
                    <div className="scenario-report-section">
                        <div className="report-hint">
                            <p>🤔 Bu durumda ne yapardınız?</p>
                        </div>
                        <div className="report-actions">
                            <button className="btn btn-success btn-lg" onClick={() => handleSafeAction('report_phishing')}>
                                🚫 Phishing Olarak Raporla
                            </button>
                            <button className="btn btn-secondary" onClick={() => handleSafeAction('close_page')}>
                                ✗ Sayfayı Kapat / İşlemi İptal Et
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Result Phase */}
            {phase === 'result' && (
                <div className="container">
                    <div className="scenario-result animate-fadeIn">
                        <div className={`result-header ${fellForPhish ? 'failed' : 'passed'}`}>
                            <div className="result-icon">{fellForPhish ? '😔' : '🎉'}</div>
                            <h2>{fellForPhish ? 'Bu bir Phishing Simülasyonuydu!' : 'Tebrikler! Phishing\'i Tespit Ettiniz!'}</h2>
                            <p>
                                {fellForPhish
                                    ? 'Gerçek hayatta bu tür durumlara dikkat etmelisiniz. Aşağıdaki ipuçlarını inceleyin.'
                                    : 'Güvenlik farkındalığınız yüksek! Doğru kararı verdiniz.'}
                            </p>
                        </div>

                        <div className="result-body">
                            <h3>📋 Bu Senaryodaki Tehlike İşaretleri</h3>
                            <ul className="indicator-list">
                                {getPhishingIndicators().map((indicator, idx) => (
                                    <li key={idx}>
                                        <span className="indicator-icon">⚠️</span>
                                        {indicator}
                                    </li>
                                ))}
                            </ul>

                            <div className="tips-section">
                                <h3>💡 Genel Korunma İpuçları</h3>
                                <ul>
                                    <li>Şüpheli e-postalardaki linklere asla tıklamayın</li>
                                    <li>URL'leri dikkatlice kontrol edin - resmi domain mi?</li>
                                    <li>Beklenmedik dosya eklerini açmayın (.exe özellikle tehlikeli)</li>
                                    <li>Gerçek şifre veya kişisel bilgi asla paylaşmayın</li>
                                    <li>Şüphelendiğinizde resmi kanalları ayrıca kontrol edin</li>
                                    <li>Aciliyet yaratan mesajlara karşı temkinli olun</li>
                                </ul>
                            </div>
                        </div>

                        <div className="result-footer">
                            <Link to="/scenarios" className="btn btn-primary">
                                🎮 Diğer Senaryolar
                            </Link>
                            <Link to="/feedback" className="btn btn-secondary">
                                📊 Tüm Sonuçlarım
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
