import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { formatPostedTime, formatSalaryRange } from '../data/jobs';
import type { Company, Job } from '../types/job';

interface JobCardProps {
  job: Job;
  company: Company;
  selected: boolean;
  saved: boolean;
  applied: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
}

export function JobCard({
  job,
  company,
  selected,
  saved,
  applied,
  onSelect,
  onToggleSave,
}: JobCardProps) {
  return (
    <article
      className={`job-card ${selected ? 'selected' : ''}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      role="button"
      aria-pressed={selected}
    >
      <div className="job-card-top">
        <div className="job-card-identity">
          <div
            className="company-avatar"
            style={{
              background: company.accentBg,
              color: company.accentColor,
            }}
            aria-hidden="true"
          >
            {company.initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 className="job-title">{job.title}</h3>
            <div className="job-company-row">
              <span>{company.name}</span>
              {company.verified && (
                <BadgeCheck size={15} className="verified-icon" aria-label="Verified employer" />
              )}
              <span aria-hidden="true">·</span>
              <span>{job.category}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`icon-btn ${saved ? 'saved' : ''}`}
          aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="job-meta-row">
        <span className="meta-item">
          <MapPin size={14} style={{ color: 'var(--blue-600)' }} />
          {job.location}
        </span>
        <span className="meta-item">
          <Briefcase size={14} style={{ color: 'var(--text-muted)' }} />
          {job.employmentType} · {job.experienceLevel}
        </span>
        <span className="meta-item">
          <Clock size={14} style={{ color: 'var(--text-muted)' }} />
          {formatPostedTime(job.postedDaysAgo)}
        </span>
      </div>

      <div className="job-tags-row">
        <span className="badge badge-blue">{job.workMode}</span>
        {job.featured && (
          <span className="badge badge-navy">
            <Sparkles size={11} /> Featured
          </span>
        )}
        {job.urgent && <span className="badge badge-amber">Urgent Hire</span>}
        {applied && (
          <span className="badge badge-emerald">
            <CheckCircle2 size={12} /> Applied
          </span>
        )}
        {job.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
        {job.skills.length > 3 && (
          <span className="skill-tag">+{job.skills.length - 3}</span>
        )}
      </div>

      <div className="job-card-footer">
        <span className="salary-text tabular">
          {formatSalaryRange(job.salaryMin, job.salaryMax)}
          <span style={{ fontWeight: 500, fontSize: 12.5, color: 'var(--text-muted)' }}>
            {' '}
            / yr
          </span>
        </span>
        <span className="posted-text tabular">{job.applicantsCount} applicants</span>
      </div>
    </article>
  );
}
