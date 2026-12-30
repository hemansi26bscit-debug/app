import { BrandLogo } from './Navbar';
import type { ActiveTab } from '../types/job';

interface FooterProps {
  onTabChange: (tab: ActiveTab) => void;
  onOpenPostJob: () => void;
  onReplaySplash: () => void;
  onShowWelcome: () => void;
  onShowLogin: () => void;
  onShowRegister: () => void;
  onShowOtp: () => void;
}

export function Footer({
  onTabChange,
  onOpenPostJob,
  onReplaySplash,
  onShowWelcome,
  onShowLogin,
  onShowRegister,
  onShowOtp,
}: FooterProps) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <div className="brand">
            <BrandLogo />
            <span className="brand-text">
              <span className="brand-name">
                JOB<span>ORA</span>
              </span>
              <span className="brand-tag">Talent Network</span>
            </span>
          </div>

          <div className="footer-links">
            <button type="button" onClick={() => onTabChange('dashboard')}>
              Dashboard
            </button>
            <button type="button" onClick={() => onTabChange('jobs')}>
              Discover Jobs
            </button>
            <button type="button" onClick={() => onTabChange('companies')}>
              Companies
            </button>
            <button type="button" onClick={() => onTabChange('saved')}>
              Saved Roles
            </button>
            <button type="button" onClick={() => onTabChange('applications')}>
              Applications
            </button>
            <button type="button" onClick={() => onTabChange('messages')}>
              Messages
            </button>
            <button type="button" onClick={() => onTabChange('profile')}>
              My Profile
            </button>
            <button type="button" onClick={() => onTabChange('admin')}>
              Admin Dashboard
            </button>
            <button type="button" onClick={onOpenPostJob}>
              Post a Job
            </button>
            <button type="button" onClick={onShowLogin}>
              Log In Page
            </button>
            <button type="button" onClick={onShowRegister}>
              Register
            </button>
            <button type="button" onClick={onShowOtp}>
              OTP Verification
            </button>
            <button type="button" onClick={onShowWelcome}>
              Welcome Screen
            </button>
            <button type="button" onClick={onReplaySplash}>
              Replay Intro
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 JOBORA Recruitment Platform. Crafted with clarity and precision.</span>
          <span>Local demo workspace · Saved jobs & applications persist in your browser</span>
        </div>
      </div>
    </footer>
  );
}
