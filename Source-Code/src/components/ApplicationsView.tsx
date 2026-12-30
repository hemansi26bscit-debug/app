import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Copy,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { formatSalaryRange } from '../data/jobs';
import type {
  Application,
  ApplicationStatus,
  Company,
  InterviewSchedule,
  Job,
} from '../types/job';
import {
  ALL_APPLICATION_STATUSES,
  getStatusBadgeClass,
  getStatusDescription,
} from '../utils/applicationStatus';
import {
  formatInterviewDate,
  formatInterviewTime,
  getInterviewStatusClass,
} from '../utils/interview';

interface ApplicationsViewProps {
  applications: Application[];
  interviews: InterviewSchedule[];
  jobs: Job[];
  companies: Company[];
  onExploreJobs: () => void;
  onOpenJobDetails: (jobId: string) => void;
  onUpdateStatus: (applicationId: string, status: ApplicationStatus) => void;
  onWithdraw: (applicationId: string) => void;
  onMessageEmployer: (application: Application) => void;
  onSeedSample: () => void;
  onToast: (msg: string) => void;
}

type StatusFilter = 'all' | ApplicationStatus;

export function ApplicationsView({
  applications,
  interviews,
  jobs,
  companies,
  onExploreJobs,
  onOpenJobDetails,
  onUpdateStatus,
  onWithdraw,
  onMessageEmployer,
  onSeedSample,
  onToast,
}: ApplicationsViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const getJob = (id: string) => jobs.find((j) => j.id === id);
  const getCompany = (id: string) => companies.find((c) => c.id === id);

  const counts = useMemo(() => {
    const map: Record<ApplicationStatus, number> = {
      Applied: 0,
      Shortlisted: 0,
      Selected: 0,
      Rejected: 0,
    };
    applications.forEach((a) => {
      map[a.status] = (map[a.status] ?? 0) + 1;
    });
    return map;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (q) {
        const job = getJob(app.jobId);
        const company = job ? getCompany(job.companyId) : undefined;
        const hay = [
          job?.title ?? '',
          company?.name ?? '',
          app.status,
          app.resumeName,
          app.coverNote,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applications, jobs, companies, statusFilter, search]);

  return (
    <section className="apps-page" aria-label="Application status tracker">
      <div className="section-header">
        <div>
          <h2>Applications Tracker</h2>
          <p>
            Track every status milestone — <strong>Applied</strong>,{' '}
            <strong>Shortlisted</strong>, <strong>Rejected</strong>, and{' '}
            <strong>Selected</strong> — in one clear view.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {applications.length === 0 && (
            <button type="button" className="btn btn-soft" onClick={onSeedSample}>
              <Sparkles size={15} /> Load Sample Tracker
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onExploreJobs}>
            Browse Open Roles
          </button>
        </div>
      </div>

      {/* 5-card KPI summary strip */}
      <div className="status-stats-strip">
        <button
          type="button"
          className={`status-metric-card ${statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          <div className="metric-label">Total</div>
          <div className="metric-value tabular">{applications.length}</div>
        </button>

        <button
          type="button"
          className={`status-metric-card ${statusFilter === 'Applied' ? 'active' : ''}`}
          onClick={() => setStatusFilter('Applied')}
        >
          <div className="metric-label">Applied</div>
          <div className="metric-value tabular" style={{ color: 'var(--blue-700)' }}>
            {counts.Applied}
          </div>
        </button>

        <button
          type="button"
          className={`status-metric-card ${statusFilter === 'Shortlisted' ? 'active' : ''}`}
          onClick={() => setStatusFilter('Shortlisted')}
        >
          <div className="metric-label">Shortlisted</div>
          <div className="metric-value tabular" style={{ color: 'var(--amber-700)' }}>
            {counts.Shortlisted}
          </div>
        </button>

        <button
          type="button"
          className={`status-metric-card ${statusFilter === 'Selected' ? 'active' : ''}`}
          onClick={() => setStatusFilter('Selected')}
        >
          <div className="metric-label">Selected</div>
          <div className="metric-value tabular" style={{ color: 'var(--emerald-700)' }}>
            {counts.Selected}
          </div>
        </button>

        <button
          type="button"
          className={`status-metric-card ${statusFilter === 'Rejected' ? 'active' : ''}`}
          onClick={() => setStatusFilter('Rejected')}
        >
          <div className="metric-label">Rejected</div>
          <div className="metric-value tabular" style={{ color: 'var(--rose-700)' }}>
            {counts.Rejected}
          </div>
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FileText size={26} />
          </div>
          <h3>No applications yet</h3>
          <p>
            Apply to verified roles or load sample entries to preview Applied, Shortlisted, Rejected, and Selected status tracking.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-soft" onClick={onSeedSample}>
              <Sparkles size={15} /> Load Sample Tracker
            </button>
            <button type="button" className="btn btn-primary" onClick={onExploreJobs}>
              Discover Jobs
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Search + filter pills */}
          <div className="saved-toolbar">
            <div className="saved-search-box">
              <Search size={16} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by job title, company, status, or resume…"
                aria-label="Search applications"
              />
              {search && (
                <button
                  type="button"
                  className="clear-input-btn"
                  aria-label="Clear application search"
                  onClick={() => setSearch('')}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="dash-filter-pills" style={{ marginBottom: 0 }}>
              {(['all', ...ALL_APPLICATION_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-chip ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'all' ? `All (${applications.length})` : `${status} (${counts[status]})`}
                </button>
              ))}
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="empty-state">
              <h3>No {statusFilter === 'all' ? '' : statusFilter.toLowerCase()} applications found</h3>
              <p>Try switching status filters or clearing your search query.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setStatusFilter('all');
                  setSearch('');
                }}
              >
                Show All Applications
              </button>
            </div>
          ) : (
            <div className="applications-list">
              {filteredApplications.map((app) => {
                const job = getJob(app.jobId);
                const company = job ? getCompany(job.companyId) : undefined;
                if (!job || !company) return null;

                const isRejected = app.status === 'Rejected';
                const stepIndex =
                  app.status === 'Applied'
                    ? 0
                    : app.status === 'Shortlisted'
                      ? 1
                      : app.status === 'Selected'
                        ? 2
                        : -1;

                return (
                  <article key={app.id} className={`application-card status-${app.status.toLowerCase()}`}>
                    <div className="application-card-top">
                      <div className="job-card-identity">
                        <div
                          className="company-avatar"
                          style={{ background: company.accentBg, color: company.accentColor }}
                          aria-hidden="true"
                        >
                          {company.initials}
                        </div>
                        <div>
                          <button
                            type="button"
                            className="saved-job-title-btn"
                            onClick={() => onOpenJobDetails(job.id)}
                          >
                            {job.title}
                          </button>
                          <div className="job-company-row">
                            <span>{company.name}</span>
                            {company.verified && <BadgeCheck size={15} className="verified-icon" />}
                            <span aria-hidden="true">·</span>
                            <span className="tabular">
                              {formatSalaryRange(job.salaryMin, job.salaryMax)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="app-card-controls">
                        <span className={getStatusBadgeClass(app.status)}>{app.status}</span>
                        <select
                          className="status-select"
                          value={app.status}
                          aria-label={`Update status for ${job.title}`}
                          title="Demo status control"
                          onChange={(e) =>
                            onUpdateStatus(app.id, e.target.value as ApplicationStatus)
                          }
                        >
                          {ALL_APPLICATION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              Set: {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => onMessageEmployer(app)}
                        >
                          <MessageSquare size={14} /> Message
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onWithdraw(app.id)}
                        >
                          <Trash2 size={14} /> Withdraw
                        </button>
                      </div>
                    </div>

                    {/* Visual Status Progress Stepper */}
                    {isRejected ? (
                      <div className="status-rejected-banner">
                        <XCircle size={16} />
                        <span>{getStatusDescription('Rejected')}</span>
                      </div>
                    ) : (
                      <div className="status-stepper" aria-label={`Progress: ${app.status}`}>
                        {(['Applied', 'Shortlisted', 'Selected'] as const).map((stage, idx) => {
                          const completed = stepIndex > idx;
                          const current = stepIndex === idx;
                          return (
                            <div
                              key={stage}
                              className={`status-step ${completed ? 'completed' : ''} ${current ? 'current' : ''} ${stage === 'Selected' && current ? 'selected-final' : ''}`}
                            >
                              <div className="status-step-node">
                                {completed || (stage === 'Selected' && current) ? (
                                  <CheckCircle2 size={14} />
                                ) : (
                                  <span>{idx + 1}</span>
                                )}
                              </div>
                              <span className="status-step-label">{stage}</span>
                              {idx < 2 && <div className="status-step-line" aria-hidden="true" />}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <p className="status-desc-line">{getStatusDescription(app.status)}</p>

                    <div className="application-meta">
                      <span className="meta-item">
                        <MapPin size={14} /> {job.workMode} · {job.location}
                      </span>
                      <span className="meta-item">
                        <Calendar size={14} /> Applied {app.appliedAt}
                      </span>
                      <span className="meta-item">
                        <Mail size={14} /> {app.email}
                      </span>
                      <span className="meta-item">
                        <FileText size={14} style={{ color: 'var(--blue-700)' }} />
                        <span>
                          {app.resumeName}
                          {app.resumeSizeLabel ? ` (${app.resumeSizeLabel})` : ''}
                        </span>
                      </span>
                    </div>

                    {(() => {
                      const interview =
                        interviews.find(
                          (i) => i.applicationId === app.id && i.status !== 'Cancelled'
                        ) ?? null;
                      if (!interview) return null;
                      return (
                        <div className="interview-inline-callout">
                          <div className="interview-callout-head">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <Calendar size={15} />
                              <strong>Interview {interview.status}</strong>
                            </span>
                            <span className={getInterviewStatusClass(interview.status)}>
                              {interview.format}
                            </span>
                          </div>
                          <p className="tabular">
                            <strong>{formatInterviewDate(interview.date)}</strong> at{' '}
                            <strong>{formatInterviewTime(interview.time)}</strong> (
                            {interview.duration}) · Host: {interview.interviewerName}
                          </p>
                          <div className="interview-meeting-row" style={{ marginTop: 6 }}>
                            <span className="interview-meeting-text">{interview.meetingDetails}</span>
                            <button
                              type="button"
                              className="forgot-link-btn"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              onClick={() => {
                                void navigator.clipboard?.writeText(interview.meetingDetails);
                                onToast('Meeting details copied');
                              }}
                            >
                              <Copy size={12} /> Copy
                            </button>
                          </div>
                          {interview.agenda && (
                            <p className="interview-agenda-text">{interview.agenda}</p>
                          )}
                        </div>
                      );
                    })()}

                    {app.coverNote && (
                      <p className="application-note">“{app.coverNote}”</p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
