import { Link } from 'react-router-dom';
import './HomePage.css';

export default function HomePage() {
    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <div className="hero-badge animate-fadeIn">
                        <span>🛡️ Siber Güvenlik Eğitimi</span>
                    </div>
                    <h1 className="hero-title animate-fadeIn">
                        Phishing Saldırılarına Karşı
                        <span className="hero-highlight"> Farkındalık</span> Kazanın
                    </h1>
                    <p className="hero-subtitle animate-fadeIn">
                        İnteraktif senaryolar, eğitici içerikler ve gerçekçi simülasyonlarla
                        siber güvenlik farkındalığınızı geliştirin.
                    </p>
                    <div className="hero-actions animate-fadeIn">
                        <Link to="/consent" className="btn btn-primary btn-lg">
                            🚀 Hemen Başla
                        </Link>
                        <Link to="/lessons" className="btn btn-secondary btn-lg">
                            📚 Dersleri İncele
                        </Link>
                    </div>
                </div>

                <div className="hero-visual animate-float">
                    <div className="hero-card">
                        <div className="card-icon">🎣</div>
                        <div className="card-title">Phishing Simülasyonu</div>
                        <div className="card-desc">Gerçekçi senaryolarla test edin</div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features">
                <div className="container">
                    <h2 className="section-title">Platform Özellikleri</h2>
                    <p className="section-subtitle">
                        Modern ve interaktif öğrenme deneyimi
                    </p>

                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">🎮</div>
                            <h3>İnteraktif Senaryolar</h3>
                            <p>12+ farklı phishing senaryosu ile güvenli ortamda pratik yapın</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">📚</div>
                            <h3>Kapsamlı Dersler</h3>
                            <p>Siber güvenliğin temellerinden ileri konulara kadar eğitici içerikler</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">❓</div>
                            <h3>Bilgi Testleri</h3>
                            <p>Öğrendiklerinizi quiz'lerle pekiştirin ve ilerlemenizi takip edin</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">📊</div>
                            <h3>Detaylı Analiz</h3>
                            <p>Davranışlarınızı analiz edin ve zayıf noktalarınızı keşfedin</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">🔒</div>
                            <h3>Güvenli Ortam</h3>
                            <p>Tüm verileriniz anonim ve güvenli şekilde işlenir</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">💡</div>
                            <h3>Anlık Geri Bildirim</h3>
                            <p>Her senaryo sonunda detaylı açıklama ve öğrenme fırsatı</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="stats">
                <div className="container">
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-number">12+</div>
                            <div className="stat-label">İnteraktif Senaryo</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number">6+</div>
                            <div className="stat-label">Eğitim Modülü</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number">4+</div>
                            <div className="stat-label">Bilgi Testi</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number">%100</div>
                            <div className="stat-label">Ücretsiz</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="categories">
                <div className="container">
                    <h2 className="section-title">Öğrenme Konuları</h2>
                    <p className="section-subtitle">
                        Farklı siber güvenlik alanlarında kendinizi geliştirin
                    </p>

                    <div className="categories-grid">
                        <div className="category-card phishing">
                            <div className="category-icon">🎣</div>
                            <h3>Phishing</h3>
                            <p>E-posta ve web tabanlı oltalama saldırılarını tanıyın</p>
                            <Link to="/scenarios" className="category-link">Senaryoları Gör →</Link>
                        </div>

                        <div className="category-card malware">
                            <div className="category-icon">🦠</div>
                            <h3>Zararlı Yazılım</h3>
                            <p>Virüs, ransomware ve trojan tehditlerini öğrenin</p>
                            <Link to="/lessons" className="category-link">Derse Git →</Link>
                        </div>

                        <div className="category-card social">
                            <div className="category-icon">🎭</div>
                            <h3>Sosyal Mühendislik</h3>
                            <p>Manipülasyon tekniklerini tanıyın ve korunun</p>
                            <Link to="/quizzes" className="category-link">Quiz Çöz →</Link>
                        </div>

                        <div className="category-card passwords">
                            <div className="category-icon">🔐</div>
                            <h3>Şifre Güvenliği</h3>
                            <p>Güçlü şifre oluşturma ve yönetim teknikleri</p>
                            <Link to="/lessons" className="category-link">Derse Git →</Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta">
                <div className="container">
                    <div className="cta-content">
                        <h2>Siber Güvenlik Yolculuğunuza Başlayın</h2>
                        <p>
                            Ücretsiz kayıt olun ve tüm içeriklere erişim sağlayın.
                            Verileriniz anonim olarak işlenir.
                        </p>
                        <Link to="/consent" className="btn btn-primary btn-lg">
                            🎯 Platforma Katıl
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
