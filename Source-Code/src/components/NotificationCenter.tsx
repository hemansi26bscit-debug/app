import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Calendar,
  CheckCheck,
  FileText,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppNotification, NotificationType } from '../types/job';

interface NotificationCenterProps {
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onOpenNotification: (notification: AppNotification) => void;
}

type NotifFilter = 'all' | NotificationType;

const FILTER_OPTIONS: Array<{ id: NotifFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'new_job', label: 'New Jobs' },
  { id: 'application', label: 'Applications' },
  { id: 'interview', label: 'Interviews' },
  { id: 'status', label: 'Status' },
];

function getNotifIcon(type: NotificationType) {
  switch (type) {
    case 'new_job':
      return { icon: Briefcase, className: 'notif-icon blue' };
    case 'application':
      return { icon: FileText, className: 'notif-icon sky' };
    case 'interview':
      return { icon: Calendar, className: 'notif-icon navy' };
    case 'status':
      return { icon: Sparkles, className: 'notif-icon emerald' };
  }
}

export function NotificationCenter({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onOpenNotification,
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<NotifFilter>('all');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? notifications
        : notifications.filter((n) => n.type === filter),
    [notifications, filter]
  );

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div className="notif-wrap" ref={containerRef}>
      <button
        type="button"
        className={`icon-btn notif-trigger ${open ? 'active' : ''}`}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="notif-badge tabular">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notif-popover" role="region" aria-label="Notifications panel">
          <div className="notif-header">
            <div>
              <strong>Notifications</strong>
              <span className="notif-header-sub tabular">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </span>
            </div>

            <div className="notif-header-actions">
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="forgot-link-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  onClick={onMarkAllRead}
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  className="notif-clear-btn"
                  title="Clear all notifications"
                  aria-label="Clear all notifications"
                  onClick={onClearAll}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="notif-filters" role="tablist" aria-label="Notification categories">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={filter === opt.id}
                className={`notif-filter-chip ${filter === opt.id ? 'active' : ''}`}
                onClick={() => setFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="notif-list">
            {filtered.length === 0 ? (
              <div className="notif-empty">
                <Bell size={22} />
                <p>No {filter === 'all' ? '' : filter.replace('_', ' ')} notifications yet.</p>
                <span>New jobs, applications, interviews, and status updates appear here automatically.</span>
              </div>
            ) : (
              filtered.map((notif) => {
                const { icon: Icon, className } = getNotifIcon(notif.type);
                return (
                  <button
                    key={notif.id}
                    type="button"
                    className={`notif-item ${notif.read ? 'read' : 'unread'}`}
                    onClick={() => {
                      onMarkRead(notif.id);
                      onOpenNotification(notif);
                      setOpen(false);
                    }}
                  >
                    <div className={className} aria-hidden="true">
                      <Icon size={16} />
                    </div>
                    <div className="notif-item-body">
                      <div className="notif-item-top">
                        <strong>{notif.title}</strong>
                        {!notif.read && <span className="notif-unread-dot" aria-label="Unread" />}
                      </div>
                      <p>{notif.message}</p>
                      <span className="notif-time tabular">{notif.timestamp}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
