import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function VerifyCode() {
  const { verifyCode, resendCode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const email =
    location.state?.email || localStorage.getItem('auth_email') || '';

  useEffect(() => {
    if (!email) {
      navigate('/', { replace: true });
    }
  }, [email, navigate]);

  const handleChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(val);
  };

  const startResendCountdown = () => {
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError('Please enter a 6-digit code');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await verifyCode(email, code);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    try {
      await resendCode(email);
      setResendTimer(60);
      startResendCountdown();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code');
    }
  };

  return (
    <div className="page auth-page">
      <nav className="top-nav">
        <Link to="/">CEW Crypto</Link>
        <Link to="/login" className="nav-link">Login</Link>
      </nav>

      <main className="main-content">
        <div className="auth-card">
          <h1>Enter verification code</h1>
          <p className="subtitle">
            We sent a 6-digit code to <strong>{email}</strong>
          </p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleVerify} className="auth-form">
            <div className="otp-inputs">
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={handleChange}
                onPaste={(e) => {
                  const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                  setCode(paste);
                }}
                placeholder="000000"
                autoFocus
                autoComplete="one-time-code"
                disabled={loading}
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          <div className="resend-section">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResend}
              disabled={resendTimer > 0 || loading}
            >
              {resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Resend code'}
            </button>
          </div>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </main>
    </div>
  );
}