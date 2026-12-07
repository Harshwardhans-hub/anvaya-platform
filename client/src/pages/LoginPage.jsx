import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  Loader2,
  X,
  KeyRound,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import CaptchaBox from '../components/CaptchaBox';
import api from '../services/api';
import './AuthPages.css';

/**
 * LoginPage — Authenticates a user with email and password.
 *
 * FLOW (viva answer):
 * 1. User fills in email and password
 * 2. Frontend validates inputs are not empty
 * 3. We call auth.login() from AuthContext
 * 4. AuthContext sends POST /api/auth/login to Express
 * 5. Server validates, checks password hash with bcrypt
 * 6. If valid, server returns JWT + user data
 * 7. AuthContext stores the JWT in localStorage and sets the user state
 * 8. We redirect to the dashboard
 * 9. If invalid, server returns an error message and we display it
 */

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, error: authError, clearError } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'student',
  });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);

  const handleCaptchaAnswer = useCallback((val) => {
    setCaptchaAnswer(val);
    setFormErrors((prev) => (prev.captcha ? { ...prev, captcha: '' } : prev));
  }, []);

  // Forgot Password OTP modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [resetStatus, setResetStatus] = useState(null);
  const [resetLoading, setResetLoading] = useState(false);

  // ── Handle input changes ──
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error when user starts typing
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (authError) clearError();
  };

  // ── Handle role selection ──
  const handleRoleSelect = (selectedRole) => {
    setFormData((prev) => ({ ...prev, role: selectedRole }));
    if (authError) clearError();
  };

  // ── Client-side validation ──
  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    }
    if (!captchaAnswer.trim()) {
      errors.captcha = 'Please enter the CAPTCHA code';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ── Handle form submission ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const result = await login(
      formData.email,
      formData.password,
      rememberMe,
      captchaToken,
      captchaAnswer,
      formData.role
    );
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setCaptchaRefresh((n) => n + 1);
    }
    // If login failed, authError is set by AuthContext and displayed below
  };

  return (
    <div className="auth-page">
      {/* Left panel — branding */}
      <div className="auth-page__brand">
        <div className="auth-page__brand-content">
          <Link to="/" className="auth-page__logo">
            <GraduationCap size={36} />
            <span>ANVAYA</span>
          </Link>
          <h1 className="auth-page__brand-title">Welcome Back</h1>
          <p className="auth-page__brand-text">
            Sign in to continue your journey of growth, mentorship, and 
            meaningful connections with your alumni community.
          </p>
          <div className="auth-page__brand-pattern" aria-hidden="true">
            <div className="auth-page__circle auth-page__circle--1"></div>
            <div className="auth-page__circle auth-page__circle--2"></div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="auth-page__form-panel">
        <div className="auth-page__form-container">
          <div className="auth-page__form-header">
            <h2 className="auth-page__form-title">Sign In</h2>
            <p className="auth-page__form-subtitle">
              Enter your credentials to access your account
            </p>
          </div>

          {/* Server error display */}
          {authError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={18} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {/* Portal Role Selector (matches Sign Up) */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>I am signing in as a:</label>
                <button
                  type="button"
                  onClick={() => handleRoleSelect(formData.role === 'admin' ? 'student' : 'admin')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#1D4ED8',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  <ShieldCheck size={14} />
                  <span>{formData.role === 'admin' ? 'Back to Student / Alumni' : 'Admin Portal'}</span>
                </button>
              </div>

              {formData.role === 'admin' ? (
                <div
                  className="role-card role-card--active"
                  style={{ width: '100%', flexDirection: 'row', justifyContent: 'flex-start', textAlign: 'left', gap: '0.75rem', padding: '0.85rem 1rem' }}
                >
                  <div className="role-card__icon">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <span className="role-card__title" style={{ display: 'block' }}>Department Admin Portal</span>
                    <span className="role-card__desc">Only authorized admin accounts can sign in here</span>
                  </div>
                </div>
              ) : (
                <div className="role-selector">
                  <button
                    type="button"
                    className={`role-card ${
                      formData.role === 'student' ? 'role-card--active' : ''
                    }`}
                    onClick={() => handleRoleSelect('student')}
                    disabled={loading}
                  >
                    <div className="role-card__icon">
                      <GraduationCap size={22} />
                    </div>
                    <span className="role-card__title">Student</span>
                    <span className="role-card__desc">Student portal only</span>
                  </button>

                  <button
                    type="button"
                    className={`role-card ${
                      formData.role === 'alumni' ? 'role-card--active' : ''
                    }`}
                    onClick={() => handleRoleSelect('alumni')}
                    disabled={loading}
                  >
                    <div className="role-card__icon">
                      <Briefcase size={22} />
                    </div>
                    <span className="role-card__title">Alumni</span>
                    <span className="role-card__desc">Alumni portal only</span>
                  </button>
                </div>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email Address
              </label>
              <div className="form-input-wrapper">
                <Mail size={18} className="form-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  className={`form-input form-input--icon ${
                    formErrors.email ? 'form-input--error' : ''
                  }`}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
              {formErrors.email && (
                <span className="form-error">{formErrors.email}</span>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="form-input-wrapper">
                <Lock size={18} className="form-input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className={`form-input form-input--icon ${
                    formErrors.password ? 'form-input--error' : ''
                  }`}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="form-input-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {formErrors.password && (
                <span className="form-error">{formErrors.password}</span>
              )}
            </div>

            <CaptchaBox
              value={captchaAnswer}
              onTokenChange={setCaptchaToken}
              onAnswerChange={handleCaptchaAnswer}
              refreshSignal={captchaRefresh}
              disabled={loading}
              error={formErrors.captcha}
            />

            {/* Remember me & Forgot Password (Report Fig 4-1) */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', color: '#475569' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(true);
                  setResetStep(1);
                  setResetEmail(formData.email);
                  setResetStatus(null);
                }}
                style={{ background: 'none', border: 'none', color: '#1D4ED8', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary btn-lg auth-form__submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  Sign In as {formData.role === 'alumni' ? 'Alumni' : formData.role === 'admin' ? 'Admin' : 'Student'}
                </>
              )}
            </button>
          </form>

          {/* Footer link */}
          <p className="auth-page__footer-text">
            Don't have an account?{' '}
            <Link to="/register" className="auth-page__footer-link">
              Create one here
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="modal-overlay" onClick={() => setForgotOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setForgotOpen(false)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <KeyRound size={20} color="#1D4ED8" />
              <span>Reset Password via OTP</span>
            </h2>
            <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '1rem' }}>
              Enter your registered email to receive a 6-digit password reset OTP.
            </p>
            {resetStatus && (
              <div className={`auth-alert ${resetStatus.type === 'error' ? 'auth-alert--error' : ''}`} style={resetStatus.type === 'success' ? { background: '#ECFDF5', color: '#065F46', border: '1px solid #A7F3D0', marginBottom: '1rem' } : { marginBottom: '1rem' }}>
                <span>{resetStatus.message}</span>
              </div>
            )}

            {resetStep === 1 ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    setResetLoading(true);
                    const res = await api.post('/auth/forgot-password', { email: resetEmail });
                    const devOtp = res.data?.data?.devOtp;
                    setResetStep(2);
                    setResetStatus({
                      type: 'success',
                      message: devOtp
                        ? `Your 6-digit Reset OTP: ${devOtp}`
                        : 'If that email exists, a 6-digit OTP has been generated.',
                    });
                  } catch (err) {
                    setResetStatus({ type: 'error', message: err.response?.data?.message || 'Error sending OTP' });
                  } finally {
                    setResetLoading(false);
                  }
                }}
              >
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={resetLoading}>
                  {resetLoading ? 'Sending OTP...' : 'Send Reset OTP'}
                </button>
              </form>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    setResetLoading(true);
                    await api.post('/auth/reset-password', {
                      email: resetEmail,
                      otp: resetOtp,
                      newPassword: resetPasswordVal,
                    });
                    setResetStatus({ type: 'success', message: 'Password updated! You can now sign in.' });
                    setTimeout(() => setForgotOpen(false), 1200);
                  } catch (err) {
                    setResetStatus({ type: 'error', message: err.response?.data?.message || 'Reset failed' });
                  } finally {
                    setResetLoading(false);
                  }
                }}
              >
                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label className="form-label">6-Digit OTP</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">New Password (min 6 chars)</label>
                  <input
                    type="password"
                    className="form-input"
                    required
                    minLength={6}
                    value={resetPasswordVal}
                    onChange={(e) => setResetPasswordVal(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={resetLoading}>
                  {resetLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
