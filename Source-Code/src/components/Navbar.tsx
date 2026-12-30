import { useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { ActiveTab, AppNotification, UserMode } from '../types/job';
import type { AuthUser } from './AuthModal';
import { NotificationCenter } from './NotificationCenter';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  userMode: UserMode;
  onUserModeChange: (mode: UserMode) => void;
  savedCount: number;
  applicationsCount: number;
  unreadMessagesCount: number;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onClearNotifications: () => void;
  onOpenNotification: (notification: AppNotification) => void;
  user: AuthUser | null;
  onOpenPostJob: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function BrandLogo() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 17V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"
          stroke="currentColor"
          strokeWidth="2.1"
        />
        <path
          d="M4 12h16"
          stroke="#93C5FD"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function Navbar({
  activeTab,
  onTabChange,
  userMode,
  onUserModeChange,
  savedCount,
  applicationsCount,
  unreadMessagesCount,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onClearNotifications,
  onOpenNotification,
  user,
  onOpenPostJob,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initials = user
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join('')
    : '';

  const handleNav = (tab: ActiveTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => handleNav('dashboard')}
          aria-label="JOBORA home"
        >
          <BrandLogo />
          <span className="brand-text">
            <span className="brand-name">
              JOB<span>ORA</span>
            </span>
            <span className="brand-tag">Talent Network</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleNav('dashboard')}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === 'jobs' ? 'active' : ''}`}
            onClick={() => handleNav('jobs')}
          >
            <Briefcase size={16} />
            Discover Jobs
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === 'companies' ? 'active' : ''}`}
            onClick={() => handleNav('companies')}
          >
            <Building2 size={16} />
            Companies
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => handleNav('saved')}
          >
            <Bookmark size={16} />
            Saved
            {savedCount > 0 && <span className="nav-badge subtle tabular">{savedCount}</span>}
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => handleNav('applications')}
          >
            <FileText size={16} />
            Applications
            {applicationsCount > 0 && (
              <span className="nav-badge subtle tabular">{applicationsCount}</span>
            )}
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => handleNav('messages')}
          >
            <MessageSquare size={16} />
            Messages
            {unreadMessagesCount > 0 && (
              <span className="nav-badge tabular">{unreadMessagesCount}</span>
            )}
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => handleNav('profile')}
          >
            <User size={16} />
            Profile
          </button>
        </nav>

        <div className="nav-actions">
          <div className="mode-switch" role="group" aria-label="Workspace mode">
            <button
              type="button"
              className={`mode-btn ${userMode === 'candidate' ? 'active' : ''}`}
              onClick={() => onUserModeChange('candidate')}
            >
              Candidate
            </button>
            <button
              type="button"
              className={`mode-btn ${userMode === 'recruiter' ? 'active' : ''}`}
              onClick={() => onUserModeChange('recruiter')}
            >
              Recruiter
            </button>
          </div>

          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenPostJob}>
            <Plus size={15} />
            Post a Job
          </button>

          <NotificationCenter
            notifications={notifications}
            onMarkRead={onMarkNotificationRead}
            onMarkAllRead={onMarkAllNotificationsRead}
            onClearAll={onClearNotifications}
            onOpenNotification={onOpenNotification}
          />

          <button
            type="button"
            className={`icon-btn ${activeTab === 'admin' ? 'saved' : ''}`}
            aria-label="Open Admin Dashboard"
            title="Admin Dashboard"
            onClick={() => handleNav('admin')}
          >
            <ShieldCheck size={17} />
          </button>

          {user ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="user-chip"
                title="View profile"
                style={{ border: '1px solid var(--blue-100)' }}
                onClick={() => handleNav('profile')}
              >
                <span className="user-avatar-sm">{initials || 'U'}</span>
                <span>{user.name.split(' ')[0]}</span>
                {user.verified && (
                  <BadgeCheck
                    size={14}
                    style={{ color: 'var(--blue-700)' }}
                    aria-label="Verified account"
                  />
                )}
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Sign out"
                title="Sign out"
                onClick={onSignOut}
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenAuth}>
              Log In
            </button>
          )}

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={`mobile-nav ${mobileMenuOpen ? 'open' : ''}`}>
        <button
          type="button"
          className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => handleNav('dashboard')}
        >
          <LayoutDashboard size={16} /> Dashboard
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => handleNav('jobs')}
        >
          <Briefcase size={16} /> Discover Jobs
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'companies' ? 'active' : ''}`}
          onClick={() => handleNav('companies')}
        >
          <Building2 size={16} /> Companies
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => handleNav('saved')}
        >
          <Bookmark size={16} /> Saved Jobs ({savedCount})
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => handleNav('applications')}
        >
          <FileText size={16} /> Applications ({applicationsCount})
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'messages' ? 'active' : ''}`}
          onClick={() => handleNav('messages')}
        >
          <MessageSquare size={16} /> Messages
          {unreadMessagesCount > 0 ? ` (${unreadMessagesCount})` : ''}
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => handleNav('profile')}
        >
          <User size={16} /> Profile
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'admin' ? 'active' : ''}`}
          onClick={() => handleNav('admin')}
        >
          <ShieldCheck size={16} /> Admin Dashboard
        </button>
        <div className="mode-switch" style={{ alignSelf: 'flex-start', marginTop: 6 }}>
          <button
            type="button"
            className={`mode-btn ${userMode === 'candidate' ? 'active' : ''}`}
            onClick={() => onUserModeChange('candidate')}
          >
            Candidate
          </button>
          <button
            type="button"
            className={`mode-btn ${userMode === 'recruiter' ? 'active' : ''}`}
            onClick={() => onUserModeChange('recruiter')}
          >
            Recruiter
          </button>
        </div>
      </div>
    </header>
  );
}
