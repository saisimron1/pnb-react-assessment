import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import TransactionReports from './pages/TransactionReports';
import QRDetails from './pages/QRDetails';
import LanguageUpdate from './pages/LanguageUpdate';
import HelpSupport from './pages/HelpSupport';
import Login from './pages/auth/Login';
import PasswordChange from './pages/auth/PasswordChange';
import { VPAProvider } from './context/VPAContext';
import './App.css';

function App() {
  const auth = useAuth();

  console.log('[App] Auth State:', {
    isLoading: auth.isLoading,
    isAuthenticated: auth.isAuthenticated,
    user: auth.user ? auth.user.profile?.preferred_username || 'FOUND' : 'NULL'
  });

  // Show spinner while OIDC is initializing or processing the callback
  if (auth.isLoading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p style={{ color: '#333', fontFamily: 'sans-serif', marginTop: 16 }}>
          Verifying session...
        </p>
      </div>
    );
  }

  // Show error screen on auth failures
  if (auth.error) {
    return (
      <div className="error-screen">
        <h3>Authentication Error</h3>
        <p>{auth.error.message}</p>
        <button onClick={() => window.location.replace('/login')}>Back to Login</button>
      </div>
    );
  }

  return (
    <VPAProvider>
      <Router>
        <Routes>
          {/* Login — redirect to dashboard if already authenticated */}
          <Route
            path="/login"
            element={auth.isAuthenticated ? <Navigate to="/" replace /> : <Login />}
          />

          {/* Password Change */}
          <Route path="/change-password" element={<PasswordChange />} />

          {/* OIDC Callback Route */}
          <Route
            path="/redirected"
            element={
              auth.isAuthenticated
                ? <Navigate to="/" replace />
                : (
                  <div className="loading-screen">
                    <div className="loader"></div>
                    <p>Completing sign in...</p>
                  </div>
                )
            }
          />

          {/* Protected Dashboard Routes */}
          <Route
            path="/"
            element={
              auth.isAuthenticated
                ? <Layout />
                : <Navigate to="/login" replace />
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="transactions" element={<TransactionReports />} />
            <Route path="qr" element={<QRDetails />} />
            <Route path="language" element={<LanguageUpdate />} />
            <Route path="support" element={<HelpSupport />} />
          </Route>

          {/* Catch-all */}
          <Route
            path="*"
            element={<Navigate to={auth.isAuthenticated ? '/' : '/login'} replace />}
          />
        </Routes>
      </Router>
    </VPAProvider>
  );
}

export default App;
