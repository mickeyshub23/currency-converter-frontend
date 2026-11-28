import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="page support-page">
      <nav className="top-nav">
        <Link to="/">CEW Crypto</Link>
        <div className="nav-right">
          {isAuthenticated ? (
            <>
              <Link to="/support" className="nav-link">Support</Link>
              <button className="btn-logout" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </>
          )}
        </div>
      </nav>

      <main className="main-content">
        <div className="support-card">
          <h1>Welcome to CEW Crypto</h1>
          <p className="subtitle">
            {isAuthenticated
              ? `Hello, ${user?.name || 'User'}! You're logged in.`
              : 'Your secure crypto currency converter.'}
          </p>
          {isAuthenticated ? (
            <p>Use the navigation to contact support if you need help.</p>
          ) : (
            <p>
              <Link to="/login">Sign in</Link> or{' '}
              <Link to="/register">create an account</Link> to get started.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}