import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { subscribeToAuth } from './services/authService';
import { getUserProfile } from './services/authService';
import useAuthStore from './store/authStore';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import SubmitReport from './pages/citizen/SubmitReport';
import MyReports from './pages/citizen/MyReports';
import ReportDetail from './pages/shared/ReportDetail';
import PollutionMap from './pages/shared/PollutionMap';
import AQIPrediction from './pages/shared/AQIPrediction';
import Leaderboard from './pages/citizen/Leaderboard';
import Alerts from './pages/shared/Alerts';
import Chatbot from './components/ai/Chatbot';
import AdminPanel from './pages/admin/AdminPanel';
import InterventionSimulator from './pages/officer/InterventionSimulator';
import Analytics from './pages/officer/Analytics';
import SearchPage from './pages/shared/SearchPage';
import ProfilePage from './pages/shared/ProfilePage';
import NotFound from './pages/NotFound';

// Layout
import AppLayout from './layouts/AppLayout';

function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, userProfile } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && userProfile?.role !== requiredRole && userProfile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function DashboardRedirect() {
  const { userProfile } = useAuthStore();

  if (userProfile?.role === 'officer') return <Navigate to="/officer/dashboard" replace />;
  if (userProfile?.role === 'admin') return <Navigate to="/admin" replace />;
  return <Navigate to="/citizen/dashboard" replace />;
}

function App() {
  const { setUser, setUserProfile, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (user) => {
      if (user) {
        const profile = await getUserProfile(user.uid);
        setUser(user);
        setUserProfile(profile);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(26, 35, 50, 0.95)',
            color: '#ffffff',
            border: '1px solid rgba(0, 229, 255, 0.2)',
            borderRadius: '12px',
            backdropFilter: 'blur(20px)',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#00C853', secondary: '#101828' },
          },
          error: {
            iconTheme: { primary: '#FF5252', secondary: '#101828' },
          },
        }}
      />

      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Dashboard redirect */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardRedirect />
          </ProtectedRoute>
        } />

        {/* Citizen Routes */}
        <Route path="/citizen" element={
          <ProtectedRoute requiredRole="citizen">
            <AppLayout role="citizen" />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<CitizenDashboard />} />
          <Route path="submit-report" element={<SubmitReport />} />
          <Route path="my-reports" element={<MyReports />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Officer Routes */}
        <Route path="/officer" element={
          <ProtectedRoute requiredRole="officer">
            <AppLayout role="officer" />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<OfficerDashboard />} />
          <Route path="reports" element={<MyReports role="officer" />} />
          <Route path="simulator" element={<InterventionSimulator />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin">
            <AppLayout role="admin" />
          </ProtectedRoute>
        }>
          <Route index element={<AdminPanel />} />
        </Route>

        {/* Shared Routes (within layout) */}
        <Route path="/app" element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }>
          <Route path="map" element={<PollutionMap />} />
          <Route path="aqi" element={<AQIPrediction />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="report/:id" element={<ReportDetail />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Chatbot />
    </Router>
  );
}

export default App;
