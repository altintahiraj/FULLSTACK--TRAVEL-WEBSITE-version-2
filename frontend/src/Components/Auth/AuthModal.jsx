import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';
import './AuthModal.css';

const EyeOpen = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeClosed = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

export default function AuthModal({ isOpen, onClose }) {
  const [mode, setMode] = useState('signin');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  if (!isOpen) return null;

  const reset = () => {
    setForm({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
    setError('');
  };

  const toggleMode = nextMode => {
    setMode(nextMode);
    reset();
  };

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        const result = await signIn(form.email, form.password);
        if (result.success) {
          onClose?.();
          reset();
          navigate(from || (result.isAdmin ? '/admin' : '/dashboard'), { replace: true });
        } else {
          setError(result.message || 'Invalid email or password');
        }
        return;
      }

      if (!form.name.trim()) {
        setError('Please enter your full name.');
        return;
      }

      if (form.password.length < 12) {
        setError('Password must be at least 12 characters.');
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      const result = await signUp(form.name, form.email, form.password);

      if (result.success) {
        onClose?.();
        reset();
        navigate('/dashboard');
      } else {
        setError(result.message || 'Registration failed.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>
        <h2 className="auth-modal-title">
          {mode === 'signin' ? 'Sign In' : 'Create Account'}
        </h2>

        {error && (
          <div className="auth-modal-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <input
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              className="auth-modal-input"
            />
          )}

          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="auth-modal-input"
          />

          <div className="auth-modal-password-field">
            <input
              name="password"
              type={showPw ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="auth-modal-input"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="auth-modal-password-toggle"
            >
              {showPw ? <EyeClosed /> : <EyeOpen />}
            </button>
          </div>

          {mode === 'signup' && (
            <div className="auth-modal-password-field">
              <input
                name="confirmPassword"
                type={showCPw ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={form.confirmPassword}
                onChange={handleChange}
                className="auth-modal-input"
              />
              <button
                type="button"
                onClick={() => setShowCPw(!showCPw)}
                className="auth-modal-password-toggle"
              >
                {showCPw ? <EyeClosed /> : <EyeOpen />}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="auth-modal-submit"
          >
            {loading ? 'Loading...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="auth-modal-switch">
          {mode === 'signin' ? (
            <>
              Don’t have an account?{' '}
              <button onClick={() => toggleMode('signup')} className="auth-modal-link">
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button onClick={() => toggleMode('signin')} className="auth-modal-link">
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
