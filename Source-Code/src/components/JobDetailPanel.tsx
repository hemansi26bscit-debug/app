import {
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  CheckCircle2,
  MapPin,
  Send,
  Star,
  Users,
  X,
} from 'lucide-react';
import { formatPostedTime, formatSalaryRange } from '../data/jobs';
import type { Company, Job } from '../types/job';

interface JobDetailPanelProps {
  job: Job | null;
  company: Company | null;
  saved: boolean;
  applied: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleSave: () => void;
  onApply: () => void;
  onOpenFullPage: () => void;
  onFilterByCompany: (companyId: string) => void;
}

export function JobDetailPanel({
  job,
  company,
  saved,
  applied,
  mobileOpen,
  onCloseMobile,
  onToggleSave,
  onApply,
  onOpenFullPage,
  onFilterByCompany,
}: JobDetailPanelProps) {
  if (!job || !company) {
    return (
      <section className="detail-panel mobile-hidden" aria-label="Job details">
        <div className="empty-state" style={{ border: 'none', padding: '64px 28px' }}>
          <h3>Select a role to view details</h3>
          <p>Click any job listing to inspect requirements, compensation, and company overview.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`detail-panel ${mobileOpen ? '' : 'mobile-hidden'}`}
      aria-label={`Details for ${job.title}`}
    >
      <div className="detail-header">
        <div className="detail-header-top">
          <div
            className="company-avatar lg"
            style={{ background: company.accentBg, color: company.accentColor }}
            aria-hidden="true"
          >
            {company.initials}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`icon-btn ${saved ? 'saved' : ''}`}
              aria-label={saved ? 'Remove from saved' : 'Save job'}
              onClick={onToggleSave}
            >
              <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className="icon-btn detail-close-mobile"
              aria-label="Close job details"
              onClick={onCloseMobile}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <h2 className="detail-title">{job.title}</h2>
        <button
          type="button"
          className="detail-company"
          onClick={() => onFilterByCompany(company.id)}
        >
          <span>{company.name}</span>
          {company.verified && <BadgeCheck size={16} className="verified-icon" />}
        </button>

        <div className="detail-highlights">
          <div className="highlight-box">
            <div className="highlight-label">Compensation</div>
            <div className="highlight-value tabular">
              {formatSalaryRange(job.salaryMin, job.salaryMax)}
            </div>
          </div>
          <div className="highlight-box">
            <div className="highlight-label">Location & Mode</div>
            <div className="highlight-value">{job.workMode} · {job.location.split(',')[0]}</div>
          </div>
          <div className="highlight-box">
            <div className="highlight-label">Experience</div>
            <div className="highlight-value">{job.experienceLevel}</div>
          </div>
          <div className="highlight-box">
            <div className="highlight-label">Posted</div>
            <div className="highlight-value tabular">
              {formatPostedTime(job.postedDaysAgo)} · {job.applicantsCount} applied
            </div>
          </div>
        </div>

        <div className="detail-actions">
          {applied ? (
            <button type="button" className="btn btn-soft btn-lg" style={{ flex: 1 }} disabled>
              <CheckCircle2 size={17} /> Application Submitted
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-lg" onClick={onApply}>
              <Send size={16} /> Apply Now
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-lg" onClick={onToggleSave}>
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', marginTop: 10, color: 'var(--blue-700)' }}
          onClick={onOpenFullPage}
        >
          Open Full Job Information Page <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="detail-body">
        <div className="detail-section">
          <h4>Role Overview</h4>
          <p>{job.summary}</p>
        </div>

        <div className="detail-section">
          <h4>Core Skills</h4>
          <div className="job-tags-row" style={{ marginTop: 0 }}>
            {job.skills.map((skill) => (
              <span key={skill} className="badge badge-blue">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="detail-section">
          <h4>Responsibilities</h4>
          <ul className="detail-list">
            {job.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="detail-section">
          <h4>Requirements</h4>
          <ul className="detail-list">
            {job.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="detail-section">
          <h4>Benefits & Perks</h4>
          <ul className="detail-list">
            {job.benefits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="company-card-inline">
          <div className="company-card-inline-top">
            <strong style={{ fontSize: 14.5, color: 'var(--navy-900)' }}>{company.name}</strong>
            <span className="company-rating tabular">
              <Star size={14} fill="#2563EB" color="#2563EB" />
              {company.rating.toFixed(1)}
            </span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {company.description}
          </p>
          <div className="company-directory-meta" style={{ marginTop: 10 }}>
            <span className="meta-item">
              <MapPin size={13} /> {company.headquarters}
            </span>
            <span className="meta-item">
              <Users size={13} /> {company.size}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
