import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  FileUp,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { formatPostedTime, formatSalaryRange } from '../data/jobs';
import type { ActiveTab, Application, Company, Job, JobCategory, StoredResume } from '../types/job';
import type { AuthUser } from './AuthModal';
import { CategoryShowcase } from './CategoryShowcase';
import { createStoredResumeAsync, downloadResume, validateResumeFile } from '../utils/resume';
import { getStatusBadgeClass } from '../utils/applicationStatus';

interface SeekerDashboardProps {
  user: AuthUser | null;
  jobs: Job[];
  companies: Company[];
  savedIds: string[];
  applications: Application[];
  savedResume: StoredResume | null;
  onUploadResume: (resume: StoredResume) => void;
  onPreviewResume: () => void;
  onRemoveResume: () => void;
  onToggleSave: (jobId: string) => void;
  onQuickApply: (job: Job) => void;
  onInspectJob: (jobId: string) => void;
  onSearchAllJobs: (query: string, location: string) => void;
  onSelectCategory: (category: JobCategory) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenOtp: () => void;
}

type RecFilter = 'all' | 'remote' | 'high-pay' | 'unapplied';

const QUICK_TERMS = ['IT', 'Banking', 'Marketing', 'Engineering', 'Healthcare', 'Remote'];

function computeMatchScore(job: Job, user: AuthUser | null): {
  score: number;
  matchedSkills: string[];
} {
  let score = 74;
  const matchedSkills: string[] = [];

  if (job.featured) score += 8;
  if (job.postedDaysAgo <= 2) score += 5;

  if (user) {
    if (user.workMode && job.workMode.toLowerCase() === user.workMode.toLowerCase()) {
      score += 6;
    }
    if (
      user.experienceLevel &&
      job.experienceLevel.toLowerCase() === user.experienceLevel.toLowerCase()
    ) {
      score += 5;
    }
    if (user.headline) {
      const words = user.headline.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
      const titleLower = job.title.toLowerCase();
      if (words.some((w) => titleLower.includes(w))) {
        score += 5;
      }
    }
    if (user.skills?.length) {
      const userSkillsLower = user.skills.map((s) => s.toLowerCase());
      job.skills.forEach((skill) => {
        if (userSkillsLower.some((us) => skill.toLowerCase().includes(us) || us.includes(skill.toLowerCase()))) {
          matchedSkills.push(skill);
        }
      });
      score += Math.min(matchedSkills.length * 4, 12);
    }
  } else {
    if (job.category === 'Engineering' || job.category === 'Data & AI') score += 4;
  }

  return { score: Math.min(99, Math.max(72, score)), matchedSkills };
}

export function SeekerDashboard({
  user,
  jobs,
  companies,
  savedIds,
  applications,
  savedResume,
  onUploadResume,
  onPreviewResume,
  onRemoveResume,
  onToggleSave,
  onQuickApply,
  onInspectJob,
  onSearchAllJobs,
  onSelectCategory,
  onNavigateTab,
  onOpenOtp,
}: SeekerDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [recFilter, setRecFilter] = useState<RecFilter>('all');
  const [resumeError, setResumeError] = useState('');

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId) ?? companies[0];

  const appliedJobIds = useMemo(
    () => new Set(applications.map((a) => a.jobId)),
    [applications]
  );

  const scoredJobs = useMemo(
    () =>
      jobs
        .map((job) => {
          const { score, matchedSkills } = computeMatchScore(job, user);
          return { job, company: getCompany(job.companyId), score, matchedSkills };
        })
        .sort((a, b) => b.score - a.score || a.job.postedDaysAgo - b.job.postedDaysAgo),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [jobs, companies, user]
  );

  const filteredRecommendations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();

    return scoredJobs.filter(({ job, company }) => {
      if (recFilter === 'remote' && job.workMode !== 'Remote') return false;
      if (recFilter === 'high-pay' && job.salaryMax < 150) return false;
      if (recFilter === 'unapplied' && appliedJobIds.has(job.id)) return false;

      if (q) {
        const hay = [job.title, company.name, job.category, job.workMode, ...job.skills]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (loc) {
        const locHay = `${job.location} ${job.workMode}`.toLowerCase();
        if (!locHay.includes(loc)) return false;
      }

      return true;
    });
  }, [scoredJobs, recFilter, searchQuery, locationQuery, appliedJobIds]);

  const checklist = [
    { label: 'Account created', done: Boolean(user) },
    { label: 'Professional headline added', done: Boolean(user?.headline) },
    { label: 'Resume uploaded for quick apply', done: Boolean(savedResume) },
    { label: 'Email / mobile OTP verified', done: Boolean(user?.verified) },
    { label: 'First application submitted', done: applications.length > 0 },
  ];

  const completedCount = checklist.filter((item) => item.done).length;
  const profilePercent = Math.round((completedCount / checklist.length) * 100);

  const handleSubmitSearch = (e: FormEvent) => {
    e.preventDefault();
    if (filteredRecommendations.length === 0) {
      onSearchAllJobs(searchQuery, locationQuery);
    }
  };

  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <section className="dashboard-page">
      {/* Modern sapphire-blue gradient hero with integrated search bar */}
      <div className="dash-hero">
        <div className="dash-hero-grid" aria-hidden="true" />
        <div className="dash-hero-orb" aria-hidden="true" />

        <div className="dash-hero-content">
          <div className="dash-hero-top">
            <div>
              <span className="dash-eyebrow">
                <Sparkles size={13} /> Job Seeker Dashboard
              </span>
              <h1 className="dash-title">
                {firstName ? `Welcome back, ${firstName}` : 'Discover your next role'}
              </h1>
              <p className="dash-subtitle">
                {user?.headline
                  ? `${user.headline} · Personalized matches ready for review.`
                  : 'Search verified opportunities and explore jobs tailored to your career goals.'}
              </p>
            </div>

            <button
              type="button"
              className="dash-browse-btn"
              onClick={() => onSearchAllJobs(searchQuery, locationQuery)}
            >
              Browse All Jobs <ArrowRight size={15} />
            </button>
          </div>

          <form className="dash-search-bar" onSubmit={handleSubmitSearch} role="search">
            <div className="search-field">
              <Search size={18} className="search-icon" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, skill, or company (e.g. React, Product, AI)"
                aria-label="Search recommended jobs"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="clear-input-btn"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="search-field divider">
              <MapPin size={18} className="search-icon" aria-hidden="true" />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="City, state, or Remote"
                aria-label="Filter recommended jobs by location"
              />
              {locationQuery && (
                <button
                  type="button"
                  className="clear-input-btn"
                  aria-label="Clear location"
                  onClick={() => setLocationQuery('')}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              onClick={() => {
                if (searchQuery.trim() || locationQuery.trim()) return;
              }}
            >
              Find Matches
            </button>
          </form>

          <div className="dash-quick-pills">
            <span style={{ fontSize: 12.5, color: 'rgba(219, 234, 254, 0.8)' }}>
              Trending:
            </span>
            {QUICK_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                className="dash-quick-pill"
                onClick={() => {
                  if (term === 'Remote') {
                    setRecFilter('remote');
                  } else {
                    setSearchQuery(term);
                  }
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI metrics row */}
      <div className="dash-metrics-grid">
        <button
          type="button"
          className="dash-metric-card"
          onClick={() => setRecFilter('all')}
        >
          <div className="dash-metric-icon blue">
            <TrendingUp size={19} />
          </div>
          <div>
            <span className="metric-label">Recommended Matches</span>
            <div className="dash-metric-value tabular">{scoredJobs.length}</div>
          </div>
        </button>

        <button
          type="button"
          className="dash-metric-card"
          onClick={() => onNavigateTab('saved')}
        >
          <div className="dash-metric-icon sky">
            <Bookmark size={19} />
          </div>
          <div>
            <span className="metric-label">Saved Roles</span>
            <div className="dash-metric-value tabular">{savedIds.length}</div>
          </div>
        </button>

        <button
          type="button"
          className="dash-metric-card"
          onClick={() => onNavigateTab('applications')}
        >
          <div className="dash-metric-icon navy">
            <FileText size={19} />
          </div>
          <div>
            <span className="metric-label">Applications Sent</span>
            <div className="dash-metric-value tabular">{applications.length}</div>
          </div>
        </button>

        <div className="dash-metric-card static">
          <div className="dash-metric-icon emerald">
            <ShieldCheck size={19} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="metric-label">Profile Strength</span>
              <strong style={{ fontSize: 13, color: 'var(--blue-700)' }} className="tabular">
                {profilePercent}%
              </strong>
            </div>
            <div className="dash-mini-progress">
              <div
                className="dash-mini-progress-fill"
                style={{ width: `${profilePercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Browse by industry category */}
      <CategoryShowcase
        jobs={jobs}
        activeCategories={[]}
        onSelectCategory={onSelectCategory}
        title="Browse by Category"
        subtitle="Explore verified roles in IT, Banking, Marketing, Engineering, Healthcare, and more."
      />

      {/* Main 2-column dashboard body */}
      <div className="dash-main-grid">
        {/* Left: Recommended Jobs feed */}
        <div className="dash-primary">
          <div className="dash-section-head">
            <div>
              <h2>Recommended for you</h2>
              <p>
                Ranked by skill overlap, work mode, experience level, and employer verification.
              </p>
            </div>
            <button
              type="button"
              className="forgot-link-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13.5 }}
              onClick={() => onSearchAllJobs(searchQuery, locationQuery)}
            >
              See all roles <ArrowRight size={14} />
            </button>
          </div>

          <div className="dash-filter-pills" role="tablist" aria-label="Recommendation filters">
            {(
              [
                { id: 'all', label: 'All Matches' },
                { id: 'remote', label: 'Remote Only' },
                { id: 'high-pay', label: '$150k+ Salary' },
                { id: 'unapplied', label: 'Ready to Apply' },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={recFilter === pill.id}
                className={`filter-chip ${recFilter === pill.id ? 'active' : ''}`}
                onClick={() => setRecFilter(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {filteredRecommendations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={24} />
              </div>
              <h3>No matching recommendations</h3>
              <p>
                Try clearing your filter or search across the full JOBORA job board.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setLocationQuery('');
                    setRecFilter('all');
                  }}
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onSearchAllJobs(searchQuery, locationQuery)}
                >
                  Search Full Board
                </button>
              </div>
            </div>
          ) : (
            <div className="dash-rec-grid">
              {filteredRecommendations.slice(0, 6).map(({ job, company, score, matchedSkills }) => {
                const isSaved = savedIds.includes(job.id);
                const isApplied = appliedJobIds.has(job.id);

                return (
                  <article key={job.id} className="dash-job-card">
                    <div className="dash-job-top">
                      <div className="job-card-identity">
                        <div
                          className="company-avatar"
                          style={{ background: company.accentBg, color: company.accentColor }}
                          aria-hidden="true"
                        >
                          {company.initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <h3 className="job-title">{job.title}</h3>
                          <div className="job-company-row">
                            <span>{company.name}</span>
                            {company.verified && (
                              <BadgeCheck size={15} className="verified-icon" />
                            )}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="match-pill tabular">{score}% match</span>
                        <button
                          type="button"
                          className={`icon-btn ${isSaved ? 'saved' : ''}`}
                          aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
                          onClick={() => onToggleSave(job.id)}
                        >
                          <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>

                    <div className="job-meta-row" style={{ marginTop: 12 }}>
                      <span className="meta-item">
                        <MapPin size={14} style={{ color: 'var(--blue-600)' }} />
                        {job.workMode} · {job.location}
                      </span>
                      <span className="meta-item">
                        <Briefcase size={14} style={{ color: 'var(--text-muted)' }} />
                        {job.experienceLevel}
                      </span>
                      <span className="meta-item">
                        <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                        {formatPostedTime(job.postedDaysAgo)}
                      </span>
                    </div>

                    <div className="job-tags-row">
                      {job.skills.slice(0, 4).map((skill) => {
                        const isMatched = matchedSkills.includes(skill);
                        return (
                          <span
                            key={skill}
                            className={isMatched ? 'badge badge-blue' : 'skill-tag'}
                          >
                            {skill}
                          </span>
                        );
                      })}
                    </div>

                    <div className="dash-job-footer">
                      <span className="salary-text tabular">
                        {formatSalaryRange(job.salaryMin, job.salaryMax)}
                        <span style={{ fontWeight: 500, fontSize: 12, color: 'var(--text-muted)' }}>
                          {' '}
                          / yr
                        </span>
                      </span>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onInspectJob(job.id)}
                        >
                          Details
                        </button>
                        {isApplied ? (
                          <span className="badge badge-emerald" style={{ padding: '6px 11px' }}>
                            <CheckCircle2 size={13} /> Applied
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onQuickApply(job)}
                          >
                            <Send size={13} /> Quick Apply
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Career checklist & activity sidebar */}
        <aside className="dash-sidebar" aria-label="Career insights">
          <div className="dash-side-card">
            <div className="dash-side-head">
              <h3>My Resume</h3>
              {savedResume ? (
                <span className="badge badge-emerald">Ready</span>
              ) : (
                <span className="badge badge-blue">Missing</span>
              )}
            </div>
            <p className="dash-side-sub">
              Upload once to apply to any JOBORA role in seconds.
            </p>

            {savedResume ? (
              <>
                <div className="resume-attached-card" style={{ marginBottom: 10 }}>
                  <div className="resume-file-badge">{savedResume.extension}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong className="resume-file-name">{savedResume.name}</strong>
                    <span className="resume-file-meta">
                      {savedResume.sizeLabel} · {savedResume.uploadedAt}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove saved resume"
                    onClick={onRemoveResume}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="resume-action-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={onPreviewResume}
                  >
                    <Eye size={14} /> Preview
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const ok = downloadResume(savedResume);
                      if (!ok) {
                        setResumeError(
                          'File bytes exceed 1.5 MB local cache — replace with a smaller file to download.'
                        );
                      } else {
                        setResumeError('');
                      }
                    }}
                  >
                    <Download size={14} /> Download
                  </button>
                </div>
              </>
            ) : null}

            <label htmlFor="dash-resume-upload" className="btn btn-soft btn-sm" style={{ width: '100%', cursor: 'pointer', marginTop: savedResume ? 8 : 0 }}>
              <FileUp size={15} />
              {savedResume ? 'Replace Resume' : 'Upload Resume (PDF/DOCX)'}
              <input
                id="dash-resume-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const err = validateResumeFile(file);
                  if (err) {
                    setResumeError(err);
                    return;
                  }
                  setResumeError('');
                  void createStoredResumeAsync(file)
                    .then(({ resume }) => onUploadResume(resume))
                    .catch(() => setResumeError('Could not read the selected file.'));
                  e.target.value = '';
                }}
              />
            </label>
            {resumeError && <p className="form-error" style={{ marginTop: 8 }}>{resumeError}</p>}
          </div>

          <div className="dash-side-card">
            <div className="dash-side-head">
              <h3>Profile Readiness</h3>
              <span className="badge badge-blue tabular">{profilePercent}%</span>
            </div>
            <p className="dash-side-sub">
              Complete your profile to unlock stronger job recommendations.
            </p>
            <ul className="dash-checklist">
              {checklist.map((item) => (
                <li key={item.label} className={item.done ? 'done' : ''}>
                  <CheckCircle2 size={16} />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
            {!user?.verified && (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ width: '100%', marginTop: 14 }}
                onClick={onOpenOtp}
              >
                <ShieldCheck size={15} /> Verify via Email / Mobile OTP
              </button>
            )}
          </div>

          <div className="dash-side-card">
            <div className="dash-side-head">
              <h3>Recent Applications</h3>
              {applications.length > 0 && (
                <button
                  type="button"
                  className="forgot-link-btn"
                  onClick={() => onNavigateTab('applications')}
                >
                  View all
                </button>
              )}
            </div>

            {applications.length === 0 ? (
              <p className="dash-side-sub" style={{ marginBottom: 0 }}>
                No applications submitted yet. Use <strong>Quick Apply</strong> on any
                recommended role to get started.
              </p>
            ) : (
              <div className="dash-recent-list">
                {applications.slice(0, 3).map((app) => {
                  const job = jobs.find((j) => j.id === app.jobId);
                  const company = job ? getCompany(job.companyId) : null;
                  if (!job || !company) return null;
                  return (
                    <div key={app.id} className="dash-recent-item">
                      <div style={{ minWidth: 0 }}>
                        <strong>{job.title}</strong>
                        <span>
                          {company.name} · {app.appliedAt}
                        </span>
                      </div>
                      <span className={getStatusBadgeClass(app.status)}>{app.status}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="dash-side-card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>
              Quick Actions
            </h3>
            <div className="dash-shortcuts">
              <button
                type="button"
                className="dash-shortcut-btn"
                onClick={() => onNavigateTab('jobs')}
              >
                <Search size={15} />
                <span>Explore all open roles</span>
                <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
              </button>
              <button
                type="button"
                className="dash-shortcut-btn"
                onClick={() => onNavigateTab('companies')}
              >
                <Building2 size={15} />
                <span>View verified companies</span>
                <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
              </button>
              <button
                type="button"
                className="dash-shortcut-btn"
                onClick={() => onNavigateTab('saved')}
              >
                <Bookmark size={15} />
                <span>Open saved shortlist ({savedIds.length})</span>
                <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
