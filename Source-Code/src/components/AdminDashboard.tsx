import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  Flag,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { formatSalaryRange } from '../data/jobs';
import type {
  AdminReport,
  AdminUserRecord,
  Company,
  Job,
  JobModerationStatus,
  ModerationStatus,
  ReportStatus,
} from '../types/job';
import { CompanyLogoMark } from './CompanyLogoMark';

interface AdminDashboardProps {
  users: AdminUserRecord[];
  companies: Company[];
  employerStatuses: Record<string, ModerationStatus>;
  employerVerifiedOverrides: Record<string, boolean>;
  jobs: Job[];
  jobModeration: Record<string, JobModerationStatus>;
  reports: AdminReport[];
  dbStats: { keysCount: number; approxKb: number; registeredAuthCount: number; activeSession: boolean };
  onToggleUserVerified: (userId: string) => void;
  onToggleUserStatus: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  onToggleEmployerVerified: (companyId: string, current: boolean) => void;
  onToggleEmployerStatus: (companyId: string) => void;
  onSetJobModeration: (jobId: string, status: JobModerationStatus) => void;
  onInspectJob: (jobId: string) => void;
  onUpdateReportStatus: (reportId: string, status: ReportStatus) => void;
  onExportDatabaseBackup: () => void;
  onResetDatabase: () => void;
  onToast: (msg: string) => void;
}

type AdminTab = 'users' | 'employers' | 'jobs' | 'reports';

export function AdminDashboard({
  users,
  companies,
  employerStatuses,
  employerVerifiedOverrides,
  jobs,
  jobModeration,
  reports,
  dbStats,
  onToggleUserVerified,
  onToggleUserStatus,
  onDeleteUser,
  onToggleEmployerVerified,
  onToggleEmployerStatus,
  onSetJobModeration,
  onInspectJob,
  onUpdateReportStatus,
  onExportDatabaseBackup,
  onResetDatabase,
  onToast,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('users');
  const [search, setSearch] = useState('');
  const [reportFilter, setReportFilter] = useState<'all' | ReportStatus>('all');
  const [jobStatusFilter, setJobStatusFilter] = useState<'all' | JobModerationStatus>('all');

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId) ?? companies[0];

  const isCompanyVerified = (company: Company) =>
    employerVerifiedOverrides[company.id] ?? company.verified;

  const getCompanyStatus = (companyId: string): ModerationStatus =>
    employerStatuses[companyId] ?? 'Active';

  const getJobStatus = (jobId: string): JobModerationStatus =>
    jobModeration[jobId] ?? 'Approved';

  const openReportsCount = reports.filter(
    (r) => r.status === 'Open' || r.status === 'Investigating'
  ).length;
  const flaggedJobsCount = jobs.filter((j) => getJobStatus(j.id) === 'Flagged').length;
  const verifiedEmployersCount = companies.filter((c) => isCompanyVerified(c)).length;

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.role, u.headline, u.status].join(' ').toLowerCase().includes(q)
    );
  }, [users, search]);

  const filteredEmployers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter((c) =>
      [c.name, c.industry, c.headquarters, c.website].join(' ').toLowerCase().includes(q)
    );
  }, [companies, search]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const st = getJobStatus(job.id);
      if (jobStatusFilter !== 'all' && st !== jobStatusFilter) return false;
      if (q) {
        const company = getCompany(job.companyId);
        return [job.title, company.name, job.category, job.location, st]
          .join(' ')
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, companies, jobModeration, jobStatusFilter, search]);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((rep) => {
      if (reportFilter !== 'all' && rep.status !== reportFilter) return false;
      if (q) {
        return [rep.type, rep.targetName, rep.reportedBy, rep.reason, rep.priority, rep.status]
          .join(' ')
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [reports, reportFilter, search]);

  const handleExportCsv = () => {
    let headers: string[] = [];
    let rows: string[][] = [];

    if (tab === 'users') {
      headers = ['Name', 'Email', 'Role', 'Verified', 'Status', 'Joined'];
      rows = filteredUsers.map((u) => [
        u.name,
        u.email,
        u.role,
        u.verified ? 'Yes' : 'No',
        u.status,
        u.joinedAt,
      ]);
    } else if (tab === 'employers') {
      headers = ['Company', 'Industry', 'Headquarters', 'Verified', 'Status', 'Rating'];
      rows = filteredEmployers.map((c) => [
        c.name,
        c.industry,
        c.headquarters,
        isCompanyVerified(c) ? 'Yes' : 'No',
        getCompanyStatus(c.id),
        String(c.rating),
      ]);
    } else if (tab === 'jobs') {
      headers = ['Title', 'Company', 'Category', 'Location', 'Salary', 'Moderation'];
      rows = filteredJobs.map((j) => [
        j.title,
        getCompany(j.companyId).name,
        j.category,
        j.location,
        formatSalaryRange(j.salaryMin, j.salaryMax),
        getJobStatus(j.id),
      ]);
    } else {
      headers = ['Type', 'Target', 'Priority', 'Status', 'Reported By', 'Date'];
      rows = filteredReports.map((r) => [
        r.type,
        r.targetName,
        r.priority,
        r.status,
        r.reportedBy,
        r.createdAt,
      ]);
    }

    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jobora-admin-${tab}-report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast(`Exported ${tab} snapshot as CSV`);
  };

  const getReportPriorityClass = (priority: AdminReport['priority']) => {
    if (priority === 'High') return 'badge badge-rose';
    if (priority === 'Medium') return 'badge badge-amber';
    return 'badge badge-blue';
  };

  const getReportStatusClass = (status: ReportStatus) => {
    if (status === 'Resolved') return 'badge badge-emerald';
    if (status === 'Investigating') return 'badge badge-amber';
    if (status === 'Dismissed') return 'badge badge-navy';
    return 'badge badge-rose';
  };

  const getJobStatusClass = (status: JobModerationStatus) => {
    if (status === 'Approved') return 'badge badge-emerald';
    if (status === 'Flagged') return 'badge badge-amber';
    return 'badge badge-rose';
  };

  return (
    <section className="admin-page" aria-label="JOBORA Admin Dashboard">
      {/* Sapphire Executive Banner */}
      <div className="dash-hero">
        <div className="dash-hero-grid" aria-hidden="true" />
        <div className="dash-hero-orb" aria-hidden="true" />

        <div className="dash-hero-content">
          <div className="dash-hero-top" style={{ marginBottom: 0 }}>
            <div>
              <span className="dash-eyebrow">
                <ShieldCheck size={13} /> Platform Governance Console
              </span>
              <h1 className="dash-title">JOBORA Admin Dashboard</h1>
              <p className="dash-subtitle">
                Manage registered users, verify employers, moderate job listings, and
                resolve safety reports from one centralized console.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-lg jdp-apply-btn"
              style={{ width: 'auto' }}
              onClick={handleExportCsv}
            >
              <Download size={16} /> Export {tab.charAt(0).toUpperCase() + tab.slice(1)} CSV
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI cards */}
      <div className="dash-metrics-grid">
        <button type="button" className="dash-metric-card" onClick={() => setTab('users')}>
          <div className="dash-metric-icon blue">
            <Users size={19} />
          </div>
          <div>
            <span className="metric-label">Registered Users</span>
            <div className="dash-metric-value tabular">{users.length}</div>
            <span className="emp-sub-metric tabular">
              {users.filter((u) => u.verified).length} verified
            </span>
          </div>
        </button>

        <button type="button" className="dash-metric-card" onClick={() => setTab('employers')}>
          <div className="dash-metric-icon sky">
            <Building2 size={19} />
          </div>
          <div>
            <span className="metric-label">Employers</span>
            <div className="dash-metric-value tabular">{companies.length}</div>
            <span className="emp-sub-metric tabular">
              {verifiedEmployersCount} verified partners
            </span>
          </div>
        </button>

        <button type="button" className="dash-metric-card" onClick={() => setTab('jobs')}>
          <div className="dash-metric-icon navy">
            <Briefcase size={19} />
          </div>
          <div>
            <span className="metric-label">Listed Jobs</span>
            <div className="dash-metric-value tabular">{jobs.length}</div>
            <span className="emp-sub-metric tabular">
              {flaggedJobsCount} flagged for review
            </span>
          </div>
        </button>

        <button type="button" className="dash-metric-card" onClick={() => setTab('reports')}>
          <div className="dash-metric-icon emerald" style={openReportsCount > 0 ? { background: 'var(--rose-50)', color: 'var(--rose-700)' } : undefined}>
            <ShieldAlert size={19} />
          </div>
          <div>
            <span className="metric-label">Open Reports</span>
            <div
              className="dash-metric-value tabular"
              style={{ color: openReportsCount > 0 ? 'var(--rose-700)' : 'var(--emerald-700)' }}
            >
              {openReportsCount}
            </div>
            <span className="emp-sub-metric tabular">{reports.length} total logged</span>
          </div>
        </button>
      </div>

      {/* Section tabs + Search */}
      <div className="emp-tabs-bar">
        <div className="emp-tab-group" role="tablist" aria-label="Admin management sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'users'}
            className={`emp-tab-btn ${tab === 'users' ? 'active' : ''}`}
            onClick={() => {
              setTab('users');
              setSearch('');
            }}
          >
            <Users size={15} /> Users ({users.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'employers'}
            className={`emp-tab-btn ${tab === 'employers' ? 'active' : ''}`}
            onClick={() => {
              setTab('employers');
              setSearch('');
            }}
          >
            <Building2 size={15} /> Employers ({companies.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'jobs'}
            className={`emp-tab-btn ${tab === 'jobs' ? 'active' : ''}`}
            onClick={() => {
              setTab('jobs');
              setSearch('');
            }}
          >
            <Briefcase size={15} /> Jobs ({jobs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reports'}
            className={`emp-tab-btn ${tab === 'reports' ? 'active' : ''}`}
            onClick={() => {
              setTab('reports');
              setSearch('');
            }}
          >
            <AlertTriangle size={15} /> Reports ({openReportsCount})
          </button>
        </div>

        <div className="saved-search-box" style={{ maxWidth: 340 }}>
          <Search size={15} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab}…`}
            aria-label={`Search ${tab}`}
          />
          {search && (
            <button
              type="button"
              className="clear-input-btn"
              aria-label="Clear admin search"
              onClick={() => setSearch('')}
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* USERS MANAGEMENT */}
      {tab === 'users' && (
        <div className="admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Verification</th>
                  <th>Account Status</th>
                  <th>Joined</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const initials = u.name
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase())
                    .join('');
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="admin-user-cell">
                          <div className="admin-avatar">{initials || 'U'}</div>
                          <div>
                            <strong>{u.name}</strong>
                            <span>{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>
                          {u.role === 'candidate' ? 'Job Seeker' : 'Employer'}
                        </span>
                      </td>
                      <td>
                        {u.verified ? (
                          <span className="badge badge-emerald">
                            <BadgeCheck size={12} /> Verified
                          </span>
                        ) : (
                          <span className="badge badge-amber">Unverified</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={
                            u.status === 'Active' ? 'badge badge-emerald' : 'badge badge-rose'
                          }
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="tabular">{u.joinedAt}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn-soft btn-sm"
                            onClick={() => onToggleUserVerified(u.id)}
                          >
                            <UserCheck size={13} /> {u.verified ? 'Unverify' : 'Verify'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onToggleUserStatus(u.id)}
                          >
                            {u.status === 'Active' ? 'Suspend' : 'Reinstate'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-sm"
                            title="Delete user"
                            aria-label={`Delete ${u.name}`}
                            onClick={() => onDeleteUser(u.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-empty-cell">
                      No matching users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EMPLOYERS MANAGEMENT */}
      {tab === 'employers' && (
        <div className="admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Industry &amp; HQ</th>
                  <th>Open Jobs</th>
                  <th>Verification</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployers.map((company) => {
                  const verified = isCompanyVerified(company);
                  const status = getCompanyStatus(company.id);
                  const openCount = jobs.filter((j) => j.companyId === company.id).length;

                  return (
                    <tr key={company.id}>
                      <td>
                        <div className="admin-user-cell">
                          <CompanyLogoMark company={company} size="md" />
                          <div>
                            <strong>{company.name}</strong>
                            <span>{company.website}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong style={{ fontSize: 13 }}>{company.industry}</strong>
                          <span style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)' }}>
                            {company.headquarters}
                          </span>
                        </div>
                      </td>
                      <td className="tabular">
                        <strong>{openCount}</strong> roles
                      </td>
                      <td>
                        {verified ? (
                          <span className="badge badge-blue">
                            <BadgeCheck size={12} /> Verified
                          </span>
                        ) : (
                          <span className="badge badge-amber">Pending</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={
                            status === 'Active' ? 'badge badge-emerald' : 'badge badge-rose'
                          }
                        >
                          {status}
                        </span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn-soft btn-sm"
                            onClick={() => onToggleEmployerVerified(company.id, verified)}
                          >
                            <BadgeCheck size={13} /> {verified ? 'Revoke' : 'Verify'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onToggleEmployerStatus(company.id)}
                          >
                            {status === 'Active' ? 'Suspend' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* JOBS MODERATION */}
      {tab === 'jobs' && (
        <div className="admin-table-card">
          <div className="admin-sub-toolbar">
            {(['all', 'Approved', 'Flagged', 'Removed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-chip ${jobStatusFilter === st ? 'active' : ''}`}
                onClick={() => setJobStatusFilter(st)}
              >
                {st === 'all' ? `All (${jobs.length})` : st}
              </button>
            ))}
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Employer</th>
                  <th>Category</th>
                  <th>Salary</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Moderation</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => {
                  const company = getCompany(job.companyId);
                  const modStatus = getJobStatus(job.id);
                  return (
                    <tr key={job.id}>
                      <td>
                        <div>
                          <strong>{job.title}</strong>
                          <span style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)' }}>
                            {job.workMode} · {job.location}
                          </span>
                        </div>
                      </td>
                      <td>{company.name}</td>
                      <td>
                        <span className="badge badge-blue">{job.category}</span>
                      </td>
                      <td className="tabular">{formatSalaryRange(job.salaryMin, job.salaryMax)}</td>
                      <td>
                        <span className={getJobStatusClass(modStatus)}>{modStatus}</span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onInspectJob(job.id)}
                          >
                            <Eye size={13} /> View
                          </button>
                          {modStatus !== 'Approved' && (
                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              onClick={() => onSetJobModeration(job.id, 'Approved')}
                            >
                              <CheckCircle2 size={13} /> Approve
                            </button>
                          )}
                          {modStatus !== 'Flagged' && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => onSetJobModeration(job.id, 'Flagged')}
                            >
                              <Flag size={13} /> Flag
                            </button>
                          )}
                          {modStatus !== 'Removed' && (
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-sm"
                              onClick={() => onSetJobModeration(job.id, 'Removed')}
                            >
                              <XCircle size={13} /> Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORTS MANAGEMENT */}
      {tab === 'reports' && (
        <div className="admin-table-card">
          <div className="admin-sub-toolbar">
            {(['all', 'Open', 'Investigating', 'Resolved', 'Dismissed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-chip ${reportFilter === st ? 'active' : ''}`}
                onClick={() => setReportFilter(st)}
              >
                {st === 'all' ? `All (${reports.length})` : st}
              </button>
            ))}
          </div>

          <div className="admin-reports-list">
            {filteredReports.length === 0 ? (
              <div className="empty-state" style={{ border: 'none' }}>
                <h3>No matching reports</h3>
                <p>All clear in this moderation queue.</p>
              </div>
            ) : (
              filteredReports.map((rep) => (
                <article key={rep.id} className="admin-report-row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <strong style={{ fontSize: 15, color: 'var(--navy-900)' }}>
                        {rep.type}
                      </strong>
                      <span className={getReportPriorityClass(rep.priority)}>
                        {rep.priority} Priority
                      </span>
                      <span className={getReportStatusClass(rep.status)}>{rep.status}</span>
                    </div>
                    <p className="admin-report-target">
                      Target: <strong>{rep.targetName}</strong> ({rep.targetType}) · Reported by{' '}
                      <strong>{rep.reportedBy}</strong> · {rep.createdAt}
                    </p>
                    <p className="admin-report-reason">{rep.reason}</p>
                  </div>

                  <div className="admin-row-actions">
                    {rep.status !== 'Investigating' && rep.status !== 'Resolved' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onUpdateReportStatus(rep.id, 'Investigating')}
                      >
                        Investigate
                      </button>
                    )}
                    {rep.status !== 'Resolved' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onUpdateReportStatus(rep.id, 'Resolved')}
                      >
                        <CheckCircle2 size={14} /> Resolve
                      </button>
                    )}
                    {rep.status !== 'Dismissed' && rep.status !== 'Resolved' && (
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => onUpdateReportStatus(rep.id, 'Dismissed')}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* Unified Database & System Health Bar */}
      <div className="admin-db-bar">
        <div className="admin-db-info">
          <div className="admin-db-status-dot" aria-hidden="true" />
          <div>
            <strong>Unified Local Database &amp; Auth API Connected</strong>
            <span className="tabular">
              {dbStats.keysCount} storage keys · ~{dbStats.approxKb} KB used ·{' '}
              {dbStats.registeredAuthCount} hashed accounts · Session{' '}
              {dbStats.activeSession ? 'Active' : 'Guest'}
            </span>
          </div>
        </div>
        <div className="admin-row-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onExportDatabaseBackup}
          >
            <Download size={14} /> Backup JSON
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={onResetDatabase}
          >
            <Trash2 size={14} /> Reset Demo DB
          </button>
        </div>
      </div>
    </section>
  );
}
