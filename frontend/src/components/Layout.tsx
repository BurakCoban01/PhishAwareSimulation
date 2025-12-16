import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import './Layout.css';

export default function Layout() {
    return (
        <div className="layout">
            <Navbar />
            <main className="main-content">
                <Outlet />
            </main>
            <footer className="footer">
                <div className="container">
                    <p>© 2024 PhishAware - Siber Güvenlik Farkındalık Platformu</p>
                    <p className="footer-note">Bu platform eğitim amaçlıdır. Tüm veriler anonim olarak işlenir.</p>
                </div>
            </footer>
        </div>
    );
}
