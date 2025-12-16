import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ConsentPage from './pages/ConsentPage';
import LessonsPage from './pages/LessonsPage';
import QuizzesPage from './pages/QuizzesPage';
import ScenariosPage from './pages/ScenariosPage';
import ScenarioPlayer from './pages/ScenarioPlayer';
import AdminDashboard from './pages/AdminDashboard';
import AdminLoginPage from './pages/AdminLoginPage';
import UserDashboard from './pages/UserDashboard';
import FeedbackPage from './pages/FeedbackPage';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="consent" element={<ConsentPage />} />
                    <Route path="lessons" element={<LessonsPage />} />
                    <Route path="quizzes" element={<QuizzesPage />} />
                    <Route path="scenarios" element={<ScenariosPage />} />
                    <Route path="scenarios/:id" element={<ScenarioPlayer />} />
                    <Route path="dashboard" element={<UserDashboard />} />
                    <Route path="admin/login" element={<AdminLoginPage />} />
                    <Route path="admin/dashboard" element={<AdminDashboard />} />
                    <Route path="feedback" element={<FeedbackPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
