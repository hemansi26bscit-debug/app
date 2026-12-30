import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { formatPostedTime, formatSalaryRange } from '../data/jobs';
import type {
  Application,
  ApplicationStatus,
  Company,
  Job,
  SeekerProfile,
  StoredResume,
} from '../types/job';
import type { AuthUser } from './AuthModal';
import { CandidateDetailModal } from './CandidateDetailModal';
import {
  ALL_APPLICATION_STATUSES,
  getStatusBadgeClass,
} from '../utils/applicationStatus';

interface EmployerDashboardProps {
  user: AuthUser | null;
  jobs: Job[];
  customJobIds: Set<string>;
  companies: Company[];
  applications: Application[];
  seekerProfile: SeekerProfile;
  savedResume: StoredResume | null;
  onOpenPostJob: () => void;
  onInspectJob: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
  onUpdateApplicationStatus: (applicationId: string, status: ApplicationStatus) => void;
  onSaveRecruiterNote: (applicationId: string, note: string) => void;
  onSeedApplicants: () => void;
  onToast: (msg: string) => void;
}

type EmployerTab = 'postings' | 'applicants';

export function EmployerDashboard({
  user,
  jobs,
  customJobIds,
  companies,
  applications,
  seekerProfile,
  savedResume,
  onOpenPostJob,
  onInspectJob,
  onDeleteJob,
  onUpdateApplicationStatus,
  onSaveRecruiterNote,
  onSeedApplicants,
  onToast,
}: EmployerDashboardProps) {
  const [section, setSection] = useState<EmployerTab>('postings');
  const [jobSearch, setJobSearch] = useState('');
  const [applicantSearch, setApplicantSearch] = useState('');
  const [selectedJobFilter, setSelectedJobFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [reviewState, setReviewState] = useState<{
    applicationId: string;
    tab: 'profile' | 'resume' | 'application';
  } | null>(null);

  const reviewedApplication = useMemo(
    () =>
      reviewState
        ? applications.find((a) => a.id === reviewState.applicationId) ?? null
        : null,
    [applications, reviewState]
  );

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId) ?? companies[0];
  const getJob = (jobId: string) => jobs.find((j) => j.id === jobId);

  const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;
  const selectedCount = applications.filter((a) => a.status === 'Selected').length;
  const totalApplicantSignals =
    applications.length + jobs.reduce((acc, j) => acc + j.applicantsCount, 0);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return jobs.filter((job) => {
      if (!q) return true;
      const company = getCompany(job.companyId);
      return [job.title, company.name, job.category, job.location, job.workMode]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, companies, jobSearch]);

  const filteredApplicants = useMemo(() => {
    const q = applicantSearch.trim().toLowerCase();
    return applications.filter((app) => {
      if (selectedJobFilter !== 'all' && app.jobId !== selectedJobFilter) return false;
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (q) {
        const job = getJob(app.jobId);
        const hay = [
          app.fullName,
          app.email,
          app.resumeName,
          app.status,
          app.coverNote,
          job?.title ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applications, jobs, selectedJobFilter, statusFilter, applicantSearch]);

  const viewApplicantsForJob = (jobId: string) => {
    setSelectedJobFilter(jobId);
    setStatusFilter('all');
    setSection('applicants');
  };

  const brandName = user?.companyName || 'Your Hiring Workspace';
  const greetingName = user?.name ? user.name.split(' ')[0] : 'Recruiter';

  return (
    <section className="employer-dashboard" aria-label="Employer Dashboard">
      {/* Sapphire Executive Header */}
      <div className="dash-hero">
        <div className="dash-hero-grid" aria-hidden="true" />
        <div className="dash-hero-orb" aria-hidden="true" />

        <div className="dash-hero-content">
          <div className="dash-hero-top" style={{ marginBottom: 0 }}>
            <div>
              <span className="dash-eyebrow">
                <Building2 size={13} /> Employer Hiring Console
              </span>
              <h1 className="dash-title">{brandName}</h1>
              <p className="dash-subtitle">
                Welcome, {greetingName}. Publish transparent job listings, review incoming
                candidates, and update hiring statuses in real time.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-lg jdp-apply-btn"
              style={{ width: 'auto' }}
              onClick={onOpenPostJob}
            >
              <Plus size={18} /> Post a New Job
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI cards */}
      <div className="dash-metrics-grid">
        <button
          type="button"
          className="dash-metric-card"
          onClick={() => setSection('postings')}
        >
          <div className="dash-metric-icon blue">
            <Briefcase size={19} />
          </div>
          <div>
            <span className="metric-label">Active Job Postings</span>
            <div className="dash-metric-value tabular">{jobs.length}</div>
          </div>
        </button>

        <button
          type="button"
          className="dash-metric-card"
          onClick={() => setSection('applicants')}
        >
          <div className="dash-metric-icon sky">
            <Users size={19} />
          </div>
          <div>
            <span className="metric-label">Submitted Applicants</span>
            <div className="dash-metric-value tabular">{applications.length}</div>
            <span className="emp-sub-metric tabular">
              {totalApplicantSignals} total board interest
            </span>
          </div>
        </button>

        <button
          type="button"
          className="dash-metric-card"
          onClick={() => {
            setStatusFilter('Shortlisted');
            setSection('applicants');
          }}
        >
          <div className="dash-metric-icon navy">
            <UserCheck size={19} />
          </div>
          <div>
            <span className="metric-label">Shortlisted</span>
            <div className="dash-metric-value tabular">{shortlistedCount}</div>
          </div>
        </button>

        <button
          type="button"
          className="dash-metric-card"
          onClick={() => {
            setStatusFilter('Selected');
            setSection('applicants');
          }}
        >
          <div className="dash-metric-icon emerald">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <span className="metric-label">Selected Hires</span>
            <div className="dash-metric-value tabular">{selectedCount}</div>
          </div>
        </button>
      </div>

      {/* Main section switcher */}
      <div className="emp-tabs-bar">
        <div className="emp-tab-group" role="tablist" aria-label="Employer sections">
          <button
            type="button"
            role="tab"
            aria-selected={section === 'postings'}
            className={`emp-tab-btn ${section === 'postings' ? 'active' : ''}`}
            onClick={() => setSection('postings')}
          >
            <Briefcase size={15} /> Job Postings ({jobs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'applicants'}
            className={`emp-tab-btn ${section === 'applicants' ? 'active' : ''}`}
            onClick={() => setSection('applicants')}
          >
            <Users size={15} /> Applicant Management ({applications.length})
          </button>
        </div>

        <button type="button" className="btn btn-soft btn-sm" onClick={onOpenPostJob}>
          <Plus size={14} /> New Listing
        </button>
      </div>

      {/* TAB 1: JOB POSTINGS MANAGEMENT */}
      {section === 'postings' && (
        <div className="emp-panel">
          <div className="saved-toolbar" style={{ marginBottom: 14 }}>
            <div className="saved-search-box">
              <Search size={16} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
              <input
                type="text"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Search job postings by title, department, or location…"
                aria-label="Search job postings"
              />
              {jobSearch && (
                <button
                  type="button"
                  className="clear-input-btn"
                  aria-label="Clear postings search"
                  onClick={() => setJobSearch('')}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <span className="results-summary tabular">
              Showing <strong>{filteredJobs.length}</strong> open roles
            </span>
          </div>

          <div className="emp-jobs-list">
            {filteredJobs.map((job) => {
              const company = getCompany(job.companyId);
              const directApplicants = applications.filter((a) => a.jobId === job.id).length;
              const isCustom = customJobIds.has(job.id);

              return (
                <article key={job.id} className="emp-job-row">
                  <div className="job-card-identity" style={{ flex: 1 }}>
                    <div
                      className="company-avatar"
                      style={{ background: company.accentBg, color: company.accentColor }}
                      aria-hidden="true"
                    >
                      {company.initials}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <h3 className="job-title">{job.title}</h3>
                        {isCustom && <span className="badge badge-navy">Your Post</span>}
                        <span className="badge badge-blue">{job.category}</span>
                      </div>
                      <div className="job-company-row" style={{ flexWrap: 'wrap' }}>
                        <span>{company.name}</span>
                        {company.verified && <BadgeCheck size={14} className="verified-icon" />}
                        <span aria-hidden="true">·</span>
                        <span>{job.workMode} · {job.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular">{formatSalaryRange(job.salaryMin, job.salaryMax)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="meta-item">
                          <Clock size={12} /> {formatPostedTime(job.postedDaysAgo)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="emp-job-right">
                    <button
                      type="button"
                      className="emp-applicant-pill tabular"
                      onClick={() => viewApplicantsForJob(job.id)}
                    >
                      <Users size={14} />
                      <span>
                        <strong>{directApplicants}</strong> submitted
                      </span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onInspectJob(job.id)}
                    >
                      <Eye size={14} /> View
                    </button>

                    {isCustom && (
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        title="Delete posted job"
                        onClick={() => onDeleteJob(job.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: APPLICANT MANAGEMENT PIPELINE */}
      {section === 'applicants' && (
        <div className="emp-panel">
          {applications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Users size={26} />
              </div>
              <h3>No applicants submitted yet</h3>
              <p>
                Once candidates apply to your roles, they appear here for screening, shortlisting, selection, or rejection.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-soft" onClick={onSeedApplicants}>
                  <Sparkles size={15} /> Load Sample Applicants
                </button>
                <button type="button" className="btn btn-primary" onClick={onOpenPostJob}>
                  <Plus size={15} /> Post a New Job
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="saved-toolbar" style={{ marginBottom: 14 }}>
                <div className="saved-search-box">
                  <Search size={16} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
                  <input
                    type="text"
                    value={applicantSearch}
                    onChange={(e) => setApplicantSearch(e.target.value)}
                    placeholder="Search candidate name, email, resume, or note…"
                    aria-label="Search applicants"
                  />
                  {applicantSearch && (
                    <button
                      type="button"
                      className="clear-input-btn"
                      aria-label="Clear applicant search"
                      onClick={() => setApplicantSearch('')}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                <select
                  className="sort-select"
                  value={selectedJobFilter}
                  aria-label="Filter applicants by job"
                  onChange={(e) => setSelectedJobFilter(e.target.value)}
                >
                  <option value="all">All Roles ({applications.length})</option>
                  {jobs.map((j) => {
                    const count = applications.filter((a) => a.jobId === j.id).length;
                    if (count === 0) return null;
                    return (
                      <option key={j.id} value={j.id}>
                        {j.title} ({count})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="dash-filter-pills">
                {(['all', ...ALL_APPLICATION_STATUSES] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-chip ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'all'
                      ? `All (${applications.length})`
                      : `${st} (${applications.filter((a) => a.status === st).length})`}
                  </button>
                ))}
              </div>

              {filteredApplicants.length === 0 ? (
                <div className="empty-state">
                  <h3>No applicants match these filters</h3>
                  <p>Clear your search or choose another role / status filter.</p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setApplicantSearch('');
                      setSelectedJobFilter('all');
                      setStatusFilter('all');
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="applications-list">
                  {filteredApplicants.map((app) => {
                    const job = getJob(app.jobId);
                    const initials = app.fullName
                      .split(' ')
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase())
                      .join('');

                    return (
                      <article
                        key={app.id}
                        className={`application-card emp-applicant-card status-${app.status.toLowerCase()}`}
                      >
                        <div className="application-card-top">
                          <div className="job-card-identity">
                            <div className="emp-candidate-avatar" aria-hidden="true">
                              {initials || 'C'}
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                                <button
                                  type="button"
                                  className="saved-job-title-btn"
                                  onClick={() =>
                                    setReviewState({ applicationId: app.id, tab: 'profile' })
                                  }
                                >
                                  {app.fullName}
                                </button>
                                <span className={getStatusBadgeClass(app.status)}>
                                  {app.status}
                                </span>
                                {app.recruiterNote && (
                                  <span className="badge badge-blue" title="Has recruiter evaluation note">
                                    <Save size={11} /> Note saved
                                  </span>
                                )}
                              </div>
                              <div className="job-company-row">
                                <span>
                                  Applied for <strong>{job?.title ?? 'Open Role'}</strong>
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{app.appliedAt}</span>
                              </div>
                            </div>
                          </div>

                          <div className="emp-decision-actions">
                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              onClick={() =>
                                setReviewState({ applicationId: app.id, tab: 'profile' })
                              }
                            >
                              <Eye size={14} /> Profile
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                setReviewState({ applicationId: app.id, tab: 'resume' })
                              }
                            >
                              <FileText size={14} /> Resume
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${app.status === 'Shortlisted' ? 'btn-soft' : 'btn-secondary'}`}
                              onClick={() => onUpdateApplicationStatus(app.id, 'Shortlisted')}
                            >
                              <UserCheck size={14} /> Shortlist
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => onUpdateApplicationStatus(app.id, 'Selected')}
                            >
                              <CheckCircle2 size={14} /> Select
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-sm"
                              onClick={() => onUpdateApplicationStatus(app.id, 'Rejected')}
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          </div>
                        </div>

                        <div className="application-meta">
                          <span className="meta-item">
                            <Mail size={14} /> {app.email}
                          </span>
                          {app.phone && (
                            <span className="meta-item">
                              <Phone size={14} /> {app.phone}
                            </span>
                          )}
                          <span className="meta-item">
                            <FileText size={14} style={{ color: 'var(--blue-700)' }} />
                            <span>
                              {app.resumeName}
                              {app.resumeSizeLabel ? ` (${app.resumeSizeLabel})` : ''}
                            </span>
                          </span>
                          {job && (
                            <span className="meta-item">
                              <MapPin size={14} /> {job.workMode} · {job.location}
                            </span>
                          )}
                        </div>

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
        </div>
      )}

      {reviewedApplication && reviewState && (
        <CandidateDetailModal
          application={reviewedApplication}
          job={getJob(reviewedApplication.jobId)}
          company={
            getJob(reviewedApplication.jobId)
              ? getCompany(getJob(reviewedApplication.jobId)!.companyId)
              : undefined
          }
          seekerProfile={seekerProfile}
          savedResume={savedResume}
          initialTab={reviewState.tab}
          onClose={() => setReviewState(null)}
          onUpdateStatus={onUpdateApplicationStatus}
          onSaveRecruiterNote={onSaveRecruiterNote}
          onToast={onToast}
        />
      )}
    </section>
  );
}
