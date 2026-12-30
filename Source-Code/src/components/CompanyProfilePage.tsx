import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  MapPin,
  Send,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { formatPostedTime, formatSalaryRange } from '../data/jobs';
import type { Company, Job } from '../types/job';
import { CompanyLogoMark } from './CompanyLogoMark';

interface CompanyProfilePageProps {
  company: Company;
  jobs: Job[];
  savedIds: string[];
  appliedJobIds: Set<string>;
  following: boolean;
  onToggleFollow: () => void;
  onBack: () => void;
  onToggleSave: (jobId: string) => void;
  onApplyJob: (job: Job) => void;
  onOpenJobDetails: (jobId: string) => void;
}

export function CompanyProfilePage({
  company,
  jobs,
  savedIds,
  appliedJobIds,
  following,
  onToggleFollow,
  onBack,
  onToggleSave,
  onApplyJob,
  onOpenJobDetails,
}: CompanyProfilePageProps) {
  const offices = company.offices?.length ? company.offices : [company.headquarters];

  return (
    <article className="company-profile-page" aria-label={`${company.name} company profile`}>
      <div className="jdp-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Companies
        </button>

        <button
          type="button"
          className={`btn btn-sm ${following ? 'btn-soft' : 'btn-primary'}`}
          onClick={onToggleFollow}
        >
          <Heart size={15} fill={following ? 'currentColor' : 'none'} />
          {following ? 'Following' : 'Follow Company'}
        </button>
      </div>

      {/* Sapphire gradient company banner */}
      <header className="cp-hero">
        <div className="jdp-hero-grid" aria-hidden="true" />
        <div className="jdp-hero-orb" aria-hidden="true" />

        <div className="cp-hero-inner">
          <div className="cp-identity">
            <div className="cp-logo-frame">
              <CompanyLogoMark company={company} size="xl" />
            </div>

            <div style={{ minWidth: 0 }}>
              <div className="jdp-badges">
                <span className="jdp-badge-light">{company.industry}</span>
                {company.verified && (
                  <span className="jdp-badge-accent">
                    <BadgeCheck size={13} /> Verified Employer
                  </span>
                )}
                <span className="jdp-badge-light tabular">
                  <Star size={12} fill="#FCD34D" color="#FCD34D" /> {company.rating.toFixed(1)}
                </span>
              </div>

              <h1 className="jdp-title">{company.name}</h1>
              {company.tagline && <p className="cp-tagline">{company.tagline}</p>}

              <div className="jdp-meta-strip" style={{ marginTop: 16, paddingTop: 14 }}>
                <span>
                  <MapPin size={14} /> {company.headquarters}
                </span>
                <span>
                  <Users size={14} /> {company.size}
                </span>
                {company.founded && (
                  <span className="tabular">
                    <Calendar size={14} /> Founded {company.founded}
                  </span>
                )}
                <span>
                  <Globe size={14} /> {company.website}
                </span>
              </div>
            </div>
          </div>

          <div className="cp-stat-box">
            <strong className="tabular">{jobs.length}</strong>
            <span>Available {jobs.length === 1 ? 'Role' : 'Roles'}</span>
          </div>
        </div>
      </header>

      {/* Main 2-column content */}
      <div className="jdp-content-grid">
        <div className="jdp-main-column">
          <section className="jdp-card">
            <h2>About {company.name}</h2>
            <p className="jdp-prose">{company.description}</p>
            {company.mission && (
              <div className="cp-mission-box">
                <span>Our Mission</span>
                <p>“{company.mission}”</p>
              </div>
            )}
          </section>

          {company.cultureHighlights && company.cultureHighlights.length > 0 && (
            <section className="jdp-card">
              <h2>Culture &amp; Benefits</h2>
              <div className="jdp-benefits-grid">
                {company.cultureHighlights.map((item) => (
                  <div key={item} className="jdp-benefit-tile">
                    <Sparkles size={16} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Available Jobs at this Company */}
          <section className="jdp-card">
            <div className="profile-section-head">
              <div>
                <h2 style={{ marginBottom: 2 }}>Available Jobs</h2>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  Open opportunities currently hiring at {company.name}.
                </p>
              </div>
              <span className="badge badge-blue tabular">
                {jobs.length} open
              </span>
            </div>

            {jobs.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 20px' }}>
                <Briefcase size={24} style={{ color: 'var(--blue-700)', margin: '0 auto 8px' }} />
                <h3>No open roles right now</h3>
                <p>Follow {company.name} to stay updated when new openings go live.</p>
              </div>
            ) : (
              <div className="cp-jobs-list">
                {jobs.map((job) => {
                  const isSaved = savedIds.includes(job.id);
                  const isApplied = appliedJobIds.has(job.id);
                  return (
                    <div key={job.id} className="cp-job-row">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <button
                            type="button"
                            className="saved-job-title-btn"
                            onClick={() => onOpenJobDetails(job.id)}
                          >
                            {job.title}
                          </button>
                          <span className="badge badge-blue">{job.workMode}</span>
                          {job.urgent && <span className="badge badge-amber">Urgent</span>}
                        </div>

                        <div className="job-meta-row" style={{ marginTop: 8 }}>
                          <span className="meta-item">
                            <MapPin size={13} style={{ color: 'var(--blue-600)' }} />
                            {job.location}
                          </span>
                          <span className="meta-item">
                            <Briefcase size={13} />
                            {job.employmentType} · {job.experienceLevel}
                          </span>
                          <span className="meta-item">
                            <Clock size={13} />
                            {formatPostedTime(job.postedDaysAgo)}
                          </span>
                          <span className="salary-text tabular" style={{ fontSize: 13.5 }}>
                            {formatSalaryRange(job.salaryMin, job.salaryMax)}
                          </span>
                        </div>
                      </div>

                      <div className="cp-job-actions">
                        <button
                          type="button"
                          className={`icon-btn ${isSaved ? 'saved' : ''}`}
                          aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
                          onClick={() => onToggleSave(job.id)}
                        >
                          <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onOpenJobDetails(job.id)}
                        >
                          Details
                        </button>
                        {isApplied ? (
                          <span className="badge badge-emerald" style={{ padding: '6px 10px' }}>
                            <CheckCircle2 size={13} /> Applied
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onApplyJob(job)}
                          >
                            <Send size={13} /> Apply Now
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Sticky Sidebar */}
        <aside className="jdp-sidebar">
          <div className="jdp-side-card">
            <h3>Office Locations</h3>
            <div className="cp-offices-list">
              {offices.map((office, idx) => (
                <div key={office} className="cp-office-item">
                  <MapPin size={15} style={{ color: 'var(--blue-700)', flexShrink: 0 }} />
                  <div>
                    <strong>{office}</strong>
                    {idx === 0 && <span>Global Headquarters</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="jdp-side-card">
            <h3>Company Snapshot</h3>
            <dl className="jdp-facts-list">
              <div>
                <dt>
                  <Building2 size={15} /> Industry
                </dt>
                <dd>{company.industry}</dd>
              </div>
              <div>
                <dt>
                  <Users size={15} /> Company Size
                </dt>
                <dd>{company.size}</dd>
              </div>
              {company.founded && (
                <div>
                  <dt>
                    <Calendar size={15} /> Founded
                  </dt>
                  <dd className="tabular">{company.founded}</dd>
                </div>
              )}
              <div>
                <dt>
                  <Star size={15} /> Rating
                </dt>
                <dd className="tabular">{company.rating.toFixed(1)} / 5.0</dd>
              </div>
              <div>
                <dt>
                  <Globe size={15} /> Website
                </dt>
                <dd style={{ fontSize: 12.5 }}>{company.website}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </article>
  );
}
