import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  ShieldEllipsis,
} from 'lucide-react';
import type { UserMode } from '../types/job';
import type { AuthUser } from './AuthModal';
import { BrandLogo } from './Navbar';

interface LoginPageProps {
  onBack: () => void;
  onSuccess: (user: AuthUser) => void;
  onOpenSignup: () => void;
  onOpenOtpLogin: () => void;
}

const REMEMBER_EMAIL_KEY = 'jobora_remembered_email_v1';

export function LoginPage({
  onBack,
  onSuccess,
  onOpenSignup,
  onOpenOtpLogin,
}: LoginPageProps) {
  const [view, setView] = useState<'login' | 'forgot' | 'reset-sent'>('login');
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [role, setRole] = useState<UserMode>('candidate');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setTimeout(() => setLockoutSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [lockoutSeconds]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const handleCapsLock = (e: KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0 || submitting) return;

    const cleanEmail = email.trim();
    if (!/\S+@\S+\.\S+/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setLockoutSeconds(15);
        setFailedAttempts(0);
        setError('Too many invalid attempts. Please wait 15 seconds before trying again.');
      } else {
        setError(
          `Password must be at least 8 characters (${5 - nextAttempts} attempts left before brief pause).`
        );
      }
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // ignore storage errors
    }

    window.setTimeout(() => {
      const derivedName = cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      setSubmitting(false);
      setFailedAttempts(0);
      onSuccess({
        name: derivedName,
        email: cleanEmail,
        role,
        createdAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      });
    }, 450);
  };

  const handleForgotSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = resetEmail.trim();
    if (!/\S+@\S+\.\S+/.test(cleanEmail)) {
      setError('Please enter the valid email address linked to your account.');
      return;
    }
    setError('');
    setResendCooldown(30);
    setView('reset-sent');
  };

  const openForgotView = () => {
    setResetEmail(email.trim());
    setError('');
    setView('forgot');
  };

  const returnToLogin = () => {
    setError('');
    setView('login');
  };

  return (
    <div className="login-page">
      {/* Left deep sapphire security & brand panel */}
      <aside className="login-brand-panel" aria-label="JOBORA security overview">
        <div className="login-panel-grid" aria-hidden="true" />
        <div className="login-panel-orb" aria-hidden="true" />

        <div className="login-panel-top">
          <button
            type="button"
            className="login-back-link"
            onClick={onBack}
          >
            <ArrowLeft size={16} /> Back to Welcome
          </button>

          <div className="brand" style={{ marginTop: 32 }}>
            <BrandLogo />
            <span className="brand-text">
              <span className="brand-name" style={{ color: '#FFFFFF' }}>
                JOB<span style={{ color: '#60A5FA' }}>ORA</span>
              </span>
              <span className="brand-tag" style={{ color: '#93C5FD' }}>
                Talent Network
              </span>
            </span>
          </div>

          <h1 className="login-panel-title">
            Protected access for your career & hiring workspace.
          </h1>
          <p className="login-panel-subtitle">
            Sign in with your verified credentials to manage applications, saved
            shortlists, and direct employer conversations.
          </p>
        </div>

        <div className="login-security-list">
          <div className="login-security-item">
            <div className="login-security-icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Protected sign-in safeguards</strong>
              <span>Validation, Caps Lock alerts, and retry cooldowns.</span>
            </div>
          </div>
          <div className="login-security-item">
            <div className="login-security-icon">
              <Lock size={18} />
            </div>
            <div>
              <strong>No plaintext password storage</strong>
              <span>This local demo never saves passwords to browser storage.</span>
            </div>
          </div>
          <div className="login-security-item">
            <div className="login-security-icon">
              <KeyRound size={18} />
            </div>
            <div>
              <strong>Instant password recovery</strong>
              <span>Self-service reset link request with resend protection.</span>
            </div>
          </div>
        </div>

        <div className="login-panel-footer">
          © 2026 JOBORA · Verified Global Talent Network
        </div>
      </aside>

      {/* Right clean white authentication card */}
      <main className="login-form-side">
        <div className="login-mobile-bar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowLeft size={15} /> Back
          </button>
          <span className="brand-name" style={{ fontSize: 18 }}>
            JOB<span>ORA</span>
          </span>
        </div>

        <div className="login-card">
          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} noValidate>
              <div className="login-card-badge">
                <ShieldEllipsis size={14} />
                <span>Secure Sign In</span>
              </div>

              <h2 className="login-card-title">Log in to your account</h2>
              <p className="login-card-subtitle">
                Enter your email and password to continue to your JOBORA workspace.
              </p>

              <div className="login-form-fields">
                <div className="form-field">
                  <label htmlFor="login-email">Email address</label>
                  <div className="input-with-icon">
                    <Mail size={16} className="field-icon" />
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="name@company.com"
                      autoComplete="email"
                      aria-invalid={Boolean(error) && !/\S+@\S+\.\S+/.test(email.trim())}
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <div className="login-label-row">
                    <label htmlFor="login-password">Password</label>
                    <button
                      type="button"
                      className="forgot-link-btn"
                      onClick={openForgotView}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="input-with-icon">
                    <Lock size={16} className="field-icon" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      onKeyUp={handleCapsLock}
                      onKeyDown={handleCapsLock}
                      placeholder="Enter your password (8+ chars)"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {capsLockOn && (
                    <span className="caps-warning">
                      <AlertCircle size={13} /> Caps Lock is currently turned on
                    </span>
                  )}
                </div>

                <div className="login-options-row">
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember my email</span>
                  </label>

                  <div className="mode-switch" role="group" aria-label="Sign in as">
                    <button
                      type="button"
                      className={`mode-btn ${role === 'candidate' ? 'active' : ''}`}
                      onClick={() => setRole('candidate')}
                    >
                      Candidate
                    </button>
                    <button
                      type="button"
                      className={`mode-btn ${role === 'recruiter' ? 'active' : ''}`}
                      onClick={() => setRole('recruiter')}
                    >
                      Recruiter
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="login-error-box" role="alert">
                    <AlertCircle size={16} style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg login-submit-btn"
                  disabled={submitting || lockoutSeconds > 0}
                >
                  <LogIn size={17} />
                  {lockoutSeconds > 0
                    ? `Paused (${lockoutSeconds}s)`
                    : submitting
                      ? 'Verifying…'
                      : 'Sign In Securely'}
                </button>

                <button
                  type="button"
                  className="btn btn-soft btn-lg login-submit-btn"
                  style={{ marginTop: 0 }}
                  onClick={onOpenOtpLogin}
                >
                  <KeyRound size={16} /> Verify with Email / Mobile OTP
                </button>
              </div>

              <div className="login-card-footer">
                <span>New to JOBORA?</span>
                <button type="button" className="login-inline-link" onClick={onOpenSignup}>
                  Create an account
                </button>
              </div>

              <p className="auth-demo-note" style={{ marginTop: 18 }}>
                Local demo mode: enter any valid email and an 8+ character password to sign in.
                No credentials leave your browser.
              </p>
            </form>
          )}

          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} noValidate>
              <button
                type="button"
                className="forgot-back-btn"
                onClick={returnToLogin}
              >
                <ArrowLeft size={15} /> Back to Sign In
              </button>

              <div className="login-icon-header">
                <KeyRound size={24} />
              </div>

              <h2 className="login-card-title">Reset your password</h2>
              <p className="login-card-subtitle">
                Enter the email address associated with your JOBORA account and we’ll
                prepare a password reset link (simulated in local demo mode).
              </p>

              <div className="login-form-fields">
                <div className="form-field">
                  <label htmlFor="reset-email">Account email</label>
                  <div className="input-with-icon">
                    <Mail size={16} className="field-icon" />
                    <input
                      id="reset-email"
                      type="email"
                      value={resetEmail}
                      onChange={(e) => {
                        setResetEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="name@company.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="login-error-box" role="alert">
                    <AlertCircle size={16} style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg login-submit-btn"
                >
                  Send Reset Link
                </button>
              </div>
            </form>
          )}

          {view === 'reset-sent' && (
            <div className="login-reset-success">
              <div className="success-circle">
                <CheckCircle2 size={30} />
              </div>
              <h2 className="login-card-title" style={{ textAlign: 'center' }}>
                Check your inbox
              </h2>
              <p className="login-card-subtitle" style={{ textAlign: 'center' }}>
                If an account exists for <strong>{resetEmail.trim()}</strong>, a secure
                password reset link has been queued.
              </p>

              <div className="auth-demo-note" style={{ textAlign: 'center', marginBottom: 20 }}>
                Demo notice: no real email is sent without a backend mail service.
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg login-submit-btn"
                  onClick={returnToLogin}
                >
                  Return to Sign In
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg login-submit-btn"
                  disabled={resendCooldown > 0}
                  onClick={() => setResendCooldown(30)}
                >
                  {resendCooldown > 0
                    ? `Resend link in ${resendCooldown}s`
                    : 'Resend reset link'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
