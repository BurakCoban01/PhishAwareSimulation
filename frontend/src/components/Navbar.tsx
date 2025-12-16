import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getUserToken } from '../trackers/eventTracker';
import './Navbar.css';

export default function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [userName, setUserName] = useState('');

    useEffect(() => {
        checkAuthStatus();
    }, [location.pathname]);

    const checkAuthStatus = () => {
        const userToken = getUserToken();
        const userData = localStorage.getItem('phishaware_user');
        const adminData = localStorage.getItem('phishaware_admin');

        if (adminData) {
            const admin = JSON.parse(adminData);
            setIsAdmin(true);
            setIsLoggedIn(true);
            setUserName(admin.displayName);
        } else if (userToken && userData) {
            const user = JSON.parse(userData);
            setIsLoggedIn(true);
            setIsAdmin(false);
            setUserName(user.displayName);
        } else {
            setIsLoggedIn(false);
            setIsAdmin(false);
            setUserName('');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('phishaware_token');
        localStorage.removeItem('phishaware_user');
        localStorage.removeItem('phishaware_admin');
        setIsLoggedIn(false);
        setIsAdmin(false);
        setUserName('');
        navigate('/');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon">🎣</span>
                    <span className="brand-text">PhishAware</span>
                </Link>

                <div className="navbar-links">
                    <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
                        <span className="nav-icon">🏠</span>
                        Ana Sayfa
                    </Link>
                    <Link to="/lessons" className={`nav-link ${isActive('/lessons') ? 'active' : ''}`}>
                        <span className="nav-icon">📚</span>
                        Dersler
                    </Link>
                    <Link to="/quizzes" className={`nav-link ${isActive('/quizzes') ? 'active' : ''}`}>
                        <span className="nav-icon">❓</span>
                        Quizler
                    </Link>
                    <Link to="/scenarios" className={`nav-link ${isActive('/scenarios') ? 'active' : ''}`}>
                        <span className="nav-icon">🎮</span>
                        Senaryolar
                    </Link>
                    <Link
                        to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                        className={`nav-link ${isActive('/dashboard') || isActive('/admin/dashboard') ? 'active' : ''}`}
                    >
                        <span className="nav-icon">📊</span>
                        Dashboard
                    </Link>
                </div>

                <div className="navbar-actions">
                    {isLoggedIn ? (
                        <div className="user-menu">
                            <span className="user-name">
                                {isAdmin ? '🔧' : '👤'} {userName}
                            </span>
                            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                                Çıkış
                            </button>
                        </div>
                    ) : (
                        <Link to="/consent" className="btn btn-primary btn-sm">
                            Başla
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
