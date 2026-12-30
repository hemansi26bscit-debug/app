import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, LogIn, Mail, User, UserPlus, X } from 'lucide-react';
import type { UserMode } from '../types/job';

export type AuthMode = 'login' | 'signup';

export interface AuthUser {
  name: string;
  email: string;
  role: UserMode;
  createdAt: string;
  phone?: string;
  location?: string;
  headline?: string;
  experienceLevel?: string;
  workMode?: string;
  skills?: string[];
  companyName?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  jobTitle?: string;
  verified?: boolean;
  verifiedVia?: 'email' | 'mobile';
}

interface AuthModalProps {
  initialMode: AuthMode;
  onClose: () => void;
  onAuthenticate: (user: AuthUser, mode: AuthMode) => void;
}

export function AuthModal({
  initialMode,
  onClose,
  onAuthenticate,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserMode>('candidate');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (mode === 'signup' && cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    const derivedName =
      mode === 'signup'
        ? cleanName
        : cleanEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

    onAuthenticate(
      {
        name: derivedName,
        email: cleanEmail,
        role,
        createdAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      },
      mode
    );
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" style={{ maxWidth: 460 }}>
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <div>
              <h3 id="auth-modal-title">
                {mode === 'login' ? 'Welcome back to JOBORA' : 'Create your JOBORA account'}
              </h3>
              <p className="modal-subtitle">
                {mode === 'login'
                  ? 'Sign in to access your saved roles and applications.'
                  : 'Join verified candidates and hiring teams in seconds.'}
              </p>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close authentication modal"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div className="auth-tab-switch" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                <LogIn size={14} /> Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
              >
                <UserPlus size={14} /> Sign Up
              </button>
            </div>

            {mode === 'signup' && (
              <div className="form-field">
                <label htmlFor="auth-name">Full name</label>
                <div className="input-with-icon">
                  <User size={16} className="field-icon" />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Taylor"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="auth-email">Email address</label>
              <div className="input-with-icon">
                <Mail size={16} className="field-icon" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="auth-password">Password</label>
              <div className="input-with-icon">
                <Lock size={16} className="field-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="form-field">
              <label>I am joining as</label>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-option ${role === 'candidate' ? 'active' : ''}`}
                  onClick={() => setRole('candidate')}
                >
                  <strong>Candidate</strong>
                  <span>Find & apply to jobs</span>
                </button>
                <button
                  type="button"
                  className={`role-option ${role === 'recruiter' ? 'active' : ''}`}
                  onClick={() => setRole('recruiter')}
                >
                  <strong>Recruiter</strong>
                  <span>Post roles & hire talent</span>
                </button>
              </div>
            </div>

            {error && <p className="form-error">{error}</p>}

            <p className="auth-demo-note">
              Demo authentication runs locally in your browser — passwords are never stored or sent.
            </p>
          </div>

          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError('');
              }}
            >
              {mode === 'login' ? 'Need an account? Sign Up' : 'Already have an account? Log In'}
            </button>
            <button type="submit" className="btn btn-primary">
              {mode === 'login' ? 'Log In' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
