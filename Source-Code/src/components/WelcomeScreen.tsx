import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  LogIn,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import { BrandLogo } from './Navbar';

interface WelcomeScreenProps {
  totalJobs: number;
  verifiedCompaniesCount: number;
  remoteCount: number;
  onGetStarted: () => void;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onReplayIntro: () => void;
}

export function WelcomeScreen({
  totalJobs,
  verifiedCompaniesCount,
  remoteCount,
  onGetStarted,
  onOpenLogin,
  onOpenSignup,
  onReplayIntro,
}: WelcomeScreenProps) {
  return (
    <div className="welcome-page">
      <div className="welcome-bg-orb welcome-bg-orb-1" aria-hidden="true" />
      <div className="welcome-bg-orb welcome-bg-orb-2" aria-hidden="true" />

      <div className="container welcome-container">
        <header className="welcome-header">
          <div className="brand">
            <BrandLogo />
            <span className="brand-text">
              <span className="brand-name">
                JOB<span>ORA</span>
              </span>
              <span className="brand-tag">Talent Network</span>
            </span>
          </div>

          <div className="welcome-header-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onReplayIntro}>
              Replay Intro
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenLogin}>
              Log In
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenSignup}>
              Sign Up
            </button>
          </div>
        </header>

        <main className="welcome-grid">
          {/* Left column: headline & primary actions */}
          <section className="welcome-copy">
            <div className="hero-eyebrow">
              <Sparkles size={14} style={{ color: 'var(--blue-700)' }} />
              <span>Trusted platform for candidates & recruiters</span>
            </div>

            <h1 className="welcome-title">
              Your next{' '}
              <span className="hero-title-accent">career chapter</span> starts
              right here.
            </h1>

            <p className="welcome-subtitle">
              Discover curated roles with transparent compensation, apply directly
              to verified hiring teams, and track every milestone in one refined
              blue-and-white workspace.
            </p>

            <div className="welcome-cta-group">
              <button
                type="button"
                className="btn btn-primary btn-lg welcome-btn-main"
                onClick={onGetStarted}
              >
                Get Started <ArrowRight size={17} />
              </button>

              <div className="welcome-auth-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={onOpenLogin}
                >
                  <LogIn size={17} /> Log In
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-lg"
                  onClick={onOpenSignup}
                >
                  <UserPlus size={17} /> Sign Up
                </button>
              </div>
            </div>

            <div className="welcome-perks">
              <span>
                <CheckCircle2 size={15} /> Verified employers
              </span>
              <span>
                <CheckCircle2 size={15} /> Transparent salary bands
              </span>
              <span>
                <CheckCircle2 size={15} /> One-click tracking
              </span>
            </div>

            <div className="welcome-stats">
              <div className="welcome-stat">
                <strong className="tabular">{totalJobs}+</strong>
                <span>Curated roles</span>
              </div>
              <div className="welcome-stat-divider" aria-hidden="true" />
              <div className="welcome-stat">
                <strong className="tabular">{verifiedCompaniesCount}</strong>
                <span>Verified teams</span>
              </div>
              <div className="welcome-stat-divider" aria-hidden="true" />
              <div className="welcome-stat">
                <strong className="tabular">{remoteCount}</strong>
                <span>Remote openings</span>
              </div>
            </div>
          </section>

          {/* Right column: executive visual showcase */}
          <aside className="welcome-showcase" aria-label="JOBORA platform preview">
            <div className="showcase-grid-pattern" aria-hidden="true" />
            <div className="showcase-glow" aria-hidden="true" />

            <div className="showcase-top-badge">
              <ShieldCheck size={15} />
              <span>JOBORA Live Talent Feed</span>
            </div>

            <div className="showcase-card showcase-card-primary">
              <div className="showcase-card-head">
                <div className="showcase-company-icon">MC</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="showcase-role-title">Senior Frontend Engineer</div>
                  <div className="showcase-role-meta">
                    <span>Meridian Cloud</span>
                    <BadgeCheck size={14} style={{ color: 'var(--blue-600)' }} />
                  </div>
                </div>
                <span className="badge badge-blue">Hybrid</span>
              </div>

              <div className="showcase-card-details">
                <span className="meta-item">
                  <MapPin size={13} style={{ color: 'var(--blue-600)' }} />
                  San Francisco, CA
                </span>
                <span className="showcase-salary tabular">$155k – $195k</span>
              </div>

              <div className="showcase-tags">
                <span className="skill-tag">React</span>
                <span className="skill-tag">TypeScript</span>
                <span className="skill-tag">Design Systems</span>
              </div>
            </div>

            <div className="showcase-card-row">
              <div className="showcase-mini-card">
                <div className="showcase-mini-icon">
                  <TrendingUp size={17} />
                </div>
                <div>
                  <strong className="tabular">92%</strong>
                  <span>Avg. reply rate</span>
                </div>
              </div>

              <div className="showcase-mini-card">
                <div className="showcase-mini-icon">
                  <Building2 size={17} />
                </div>
                <div>
                  <strong className="tabular">{verifiedCompaniesCount} Teams</strong>
                  <span>Actively hiring</span>
                </div>
              </div>
            </div>

            <div className="showcase-card showcase-card-secondary">
              <div className="showcase-status-row">
                <div className="showcase-status-icon">
                  <Briefcase size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="showcase-status-title">Application Shortlisted</div>
                  <div className="showcase-status-sub">
                    Staff ML Engineer · Cobalt Health AI
                  </div>
                </div>
                <span className="badge badge-emerald">Active</span>
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
