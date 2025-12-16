import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminLoginPage.css';

export default function AdminLoginPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.email || !formData.password) {
            setError('E-posta ve şifre gereklidir.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.success && data.isAdmin) {
                localStorage.setItem('phishaware_admin', JSON.stringify({
                    isAdmin: true,
                    email: data.email,
                    displayName: data.displayName
                }));
                navigate('/admin/dashboard');
            } else {
                setError(data.error || 'Geçersiz admin kimlik bilgileri');
            }
        } catch (err) {
            setError('Sunucuya bağlanılamadı.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">
            <div className="container">
                <div className="admin-login-card animate-fadeIn">
                    <div className="admin-login-header">
                        <div className="admin-icon">🔧</div>
                        <h1>Admin Girişi</h1>
                        <p>PhishAware Yönetici Paneli</p>
                    </div>

                    <form onSubmit={handleSubmit} className="admin-login-form">
                        <div className="input-group">
                            <label className="input-label" htmlFor="email">
                                Admin E-posta
                            </label>
                            <input
                                type="email"
                                id="email"
                                className="input"
                                placeholder="admin"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="password">
                                Şifre
                            </label>
                            <input
                                type="password"
                                id="password"
                                className="input"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>

                        {error && (
                            <div className="alert alert-danger">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg admin-submit"
                            disabled={loading}
                        >
                            {loading ? 'Giriş yapılıyor...' : '🔐 Admin Girişi'}
                        </button>
                    </form>

                </div>
            </div>
        </div>
    );
}
