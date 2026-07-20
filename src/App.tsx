import { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Welcome } from './pages/Welcome';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { AppLayout } from './layouts/AppLayout';
import { Home } from './pages/Home';
import { MapScreen } from './pages/MapScreen';
import { GuardApproval } from './pages/GuardApproval';
import { Prediction } from './pages/Prediction';
import { ReportScreen } from './pages/ReportScreen';
import { Emergency } from './pages/Emergency';
import { Community } from './pages/Community';
import { Profile } from './pages/Profile';
import { Shield } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import './App.css';

// Separate component to access useAuth hook inside Router context
function AppContent() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  // Show a premium loading spinner during auth checks
  if (isLoading) {
    return (
      <div className="w-full h-screen bg-[#0F172A] flex flex-col justify-center items-center select-none">
        <div className="relative flex items-center justify-center w-16 h-16 mb-4">
          <div className="absolute w-12 h-12 rounded-full border-4 border-forest-500/25" />
          <div className="w-12 h-12 rounded-full border-t-4 border-r-4 border-forest-500 animate-spin" />
          <Shield className="absolute w-5.5 h-5.5 text-emerald-400" />
        </div>
        <span className="text-xs text-slate-400 font-extrabold uppercase tracking-widest animate-pulse">
          Securing Alert Feeds...
        </span>
      </div>
    );
  }

  return (
    <Routes>
      {/* 1. GUEST/UNAUTHENTICATED ROUTES */}
      {!user ? (
        <>
          <Route path="/" element={<Welcome onFinish={() => navigate('/login')} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          {/* Protect any nested App pages: redirect to landing page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      ) : (
        /* 2. AUTHENTICATED/PROTECTED ROUTES */
        <>
          <Route path="/" element={<Navigate to="/app/home" replace />} />
          <Route path="/login" element={<Navigate to="/app/home" replace />} />
          <Route path="/signup" element={<Navigate to="/app/home" replace />} />
          
          <Route path="/app" element={<AppLayout />}>
            <Route path="home" element={<Home />} />
            <Route path="prediction" element={<Prediction />} />
            <Route path="guard" element={<GuardApproval />} />
            <Route path="map" element={<MapScreen />} />
            <Route path="report" element={<ReportScreen />} />
            <Route path="emergency" element={<Emergency />} />
            <Route path="community" element={<Community />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Fallback routing */}
          <Route path="*" element={<Navigate to="/app/home" replace />} />
        </>
      )}
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </HashRouter>
    </ErrorBoundary>
  );
}

export default App;
