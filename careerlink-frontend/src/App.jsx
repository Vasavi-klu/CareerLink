import { useState, useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import JobDetailPage from './pages/JobDetailPage';
import MyApplicationsPage from './pages/MyApplicationsPage';
import MyPostedJobsPage from './pages/MyPostedJobsPage';
import ProfilePage from './pages/ProfilePage';
import ViewProfilePage from './pages/ViewProfilePage';
import JobApplicantsPage from './pages/JobApplicantsPage';
import './styles.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="container"><div className="page-header"><h1>Loading…</h1></div></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

function RecruiterRoute({ children }) {
  const { user, isRecruiter, loading } = useAuth();
  if (loading) return <div className="container"><div className="page-header"><h1>Loading…</h1></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isRecruiter()) return <Navigate to="/" replace />;
  return children;
}

function JobSeekerRoute({ children }) {
  const { user, isJobSeeker, loading } = useAuth();
  if (loading) return <div className="container"><div className="page-header"><h1>Loading…</h1></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isJobSeeker()) return <Navigate to="/" replace />;
  return children;
}

function SmartHomeRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="container"><div className="page-header"><h1>Loading…</h1></div></div>;
  return user ? <HomePage /> : <LandingPage />;
}

function Navbar() {
  const { user, logout, isRecruiter, isJobSeeker } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const isAuthRoute = loc.pathname === '/login' || loc.pathname === '/register';
  if (isAuthRoute) return null;
  if (!user) return null;

  const onLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">⚡</span>
        CareerLink
      </Link>
      <div className="navbar-links">
        <Link to="/">🏠 Home</Link>
        <Link to="/jobs">💼 Jobs</Link>
        <Link to="/profile">👤 Profile</Link>
        {isJobSeeker() && <Link to="/my-applications">📋 My Applications</Link>}
        {isRecruiter() && <Link to="/my-jobs">📝 My Jobs</Link>}
        <div className="nav-user-info">
          <span className="role-badge">{user.role === 'RECRUITER' ? 'Recruiter' : 'Seeker'}</span>
          <span style={{fontWeight:'600', color:'var(--gray-600)'}}>{user.username}</span>
          <button onClick={onLogout} className="btn-secondary btn-sm" style={{padding:'0.45rem 0.85rem'}}>Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<SmartHomeRoute />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/jobs" element={<ProtectedRoute><JobsPage /></ProtectedRoute>} />
        <Route path="/jobs/:jobId" element={<ProtectedRoute><JobDetailPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/profiles/:userId" element={<ProtectedRoute><ViewProfilePage /></ProtectedRoute>} />
        <Route path="/my-applications" element={<JobSeekerRoute><MyApplicationsPage /></JobSeekerRoute>} />
        <Route path="/my-jobs" element={<RecruiterRoute><MyPostedJobsPage /></RecruiterRoute>} />
        <Route path="/my-jobs/:jobId/applicants" element={<RecruiterRoute><JobApplicantsPage /></RecruiterRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
