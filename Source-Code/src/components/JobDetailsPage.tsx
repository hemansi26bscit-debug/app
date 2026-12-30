import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Globe,
  Laptop,
  MapPin,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { formatPostedTime, formatSalaryRange } from '../data/jobs';
import type { Company, Job } from '../types/job';

interface JobDetailsPageProps {
  job: Job;
  company: Company;
  relatedJobs: Job[];
  companies: Company[];
  saved: boolean;
  applied: boolean;
  appliedAt?: string;
  onBack: () => void;
  onToggleSave: () => void;
  onApply: () => void;
  onSelectRelatedJob: (jobId: string) => void;
  onFilterByCompany: (companyId: string) => void;
}

export function JobDetailsPage({
  job,
  company,
  relatedJobs,
  companies,
  saved,
  applied,
  appliedAt,
  onBack,
  onToggleSave,
  onApply,
  onSelectRelatedJob,
  onFilterByCompany,
}: JobDetailsPageProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareText = `${job.title} at ${company.name} — ${formatSalaryRange(job.salaryMin, job.salaryMax)} (${job.workMode}, ${job.location})`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId) ?? companies[0];

  return (
    <article className="job-details-page" aria-label={`${job.title} full details`}>
      {/* Back breadcrumb & utilities */}
      <div className="jdp-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Jobs
        </button>

        <div className="jdp-topbar-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleShare}>
            {copied ? <Check size={15} /> : <Share2 size={15} />}
            {copied ? 'Copied Summary' : 'Share Role'}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${saved ? 'btn-soft' : 'btn-secondary'}`}
            onClick={onToggleSave}
          >
            <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save Role'}
          </button>
        </div>
      </div>

      {/* Sapphire blue hero header */}
      <header className="jdp-hero">
        <div className="jdp-hero-grid" aria-hidden="true" />
        <div className="jdp-hero-orb" aria-hidden="true" />

        <div className="jdp-hero-inner">
          <div className="jdp-hero-left">
            <div className="jdp-hero-identity">
              <div
                className="jdp-avatar"
                style={{ background: company.accentBg, color: company.accentColor }}
                aria-hidden="true"
              >
                {company.initials}
              </div>
              <div>
                <div className="jdp-badges">
                  <span className="jdp-badge-light">{job.category}</span>
                  <span className="jdp-badge-light">{job.workMode}</span>
                  {job.featured && (
                    <span className="jdp-badge-accent">
                      <Sparkles size={12} /> Featured Role
                    </span>
                  )}
                  {job.urgent && <span className="jdp-badge-urgent">Urgent Hire</span>}
                </div>
                <h1 className="jdp-title">{job.title}</h1>
                <button
                  type="button"
                  className="jdp-company-link"
                  onClick={() => onFilterByCompany(company.id)}
                >
                  <span>{company.name}</span>
                  {company.verified && <BadgeCheck size={17} />}
                  <span style={{ opacity: 0.75 }}>·</span>
                  <span>{company.industry}</span>
                </button>
              </div>
            </div>

            <div className="jdp-meta-strip">
              <span>
                <MapPin size={15} /> {job.location}
              </span>
              <span>
                <Briefcase size={15} /> {job.employmentType}
              </span>
              <span>
                <TrendingUp size={15} /> {job.experienceLevel}
              </span>
              <span className="tabular">
                <Clock size={15} /> Posted {formatPostedTime(job.postedDaysAgo)}
              </span>
              <span className="tabular">
                <Users size={15} /> {job.applicantsCount} applicants
              </span>
            </div>
          </div>

          <div className="jdp-hero-cta">
            <div className="jdp-salary-box">
              <span className="jdp-salary-label">Annual Compensation</span>
              <strong className="jdp-salary-value tabular">
                {formatSalaryRange(job.salaryMin, job.salaryMax)}
              </strong>
              <span className="jdp-salary-sub">Base salary · Full transparency</span>
            </div>

            {applied ? (
              <button type="button" className="btn btn-lg jdp-apply-done" disabled>
                <CheckCircle2 size={18} />
                Application Submitted{appliedAt ? ` · ${appliedAt}` : ''}
              </button>
            ) : (
              <button type="button" className="btn btn-lg jdp-apply-btn" onClick={onApply}>
                <Send size={17} /> Apply Now
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main 2-column detailed content */}
      <div className="jdp-content-grid">
        <div className="jdp-main-column">
          {/* Role Overview */}
          <section className="jdp-card">
            <h2>About This Role</h2>
            <p className="jdp-prose">{job.summary}</p>
          </section>

          {/* Key Responsibilities */}
          <section className="jdp-card">
            <h2>Key Responsibilities</h2>
            <ul className="jdp-check-list">
              {job.responsibilities.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={18} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Requirements */}
          <section className="jdp-card">
            <h2>Qualifications &amp; Requirements</h2>
            <ul className="jdp-bullet-list">
              {job.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {/* Core Skills */}
          <section className="jdp-card">
            <h2>Required &amp; Preferred Skills</h2>
            <div className="jdp-skills-grid">
              {job.skills.map((skill) => (
                <span key={skill} className="jdp-skill-pill">
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Benefits */}
          <section className="jdp-card">
            <h2>Benefits &amp; Total Rewards</h2>
            <div className="jdp-benefits-grid">
              {job.benefits.map((benefit) => (
                <div key={benefit} className="jdp-benefit-tile">
                  <Sparkles size={16} />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Apply CTA card */}
          <section className="jdp-bottom-cta">
            <div>
              <h3>Ready to take the next step?</h3>
              <p>
                Join {company.name} as a <strong>{job.title}</strong>. Applications are
                reviewed directly by the verified hiring team.
              </p>
            </div>
            {applied ? (
              <button type="button" className="btn btn-soft btn-lg" disabled>
                <CheckCircle2 size={17} /> Already Applied
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-lg" onClick={onApply}>
                <Send size={16} /> Apply Now
              </button>
            )}
          </section>
        </div>

        {/* Sticky Right Summary & Company Sidebar */}
        <aside className="jdp-sidebar">
          <div className="jdp-side-card">
            <h3>Role Summary</h3>
            <dl className="jdp-facts-list">
              <div>
                <dt>
                  <DollarSign size={15} /> Salary
                </dt>
                <dd className="tabular">
                  {formatSalaryRange(job.salaryMin, job.salaryMax)} / yr
                </dd>
              </div>
              <div>
                <dt>
                  <Laptop size={15} /> Work Mode
                </dt>
                <dd>{job.workMode}</dd>
              </div>
              <div>
                <dt>
                  <MapPin size={15} /> Location
                </dt>
                <dd>{job.location}</dd>
              </div>
              <div>
                <dt>
                  <Briefcase size={15} /> Job Type
                </dt>
                <dd>{job.employmentType}</dd>
              </div>
              <div>
                <dt>
                  <TrendingUp size={15} /> Experience
                </dt>
                <dd>{job.experienceLevel}</dd>
              </div>
              <div>
                <dt>
                  <Users size={15} /> Applicants
                </dt>
                <dd className="tabular">{job.applicantsCount} applied</dd>
              </div>
            </dl>

            <div className="jdp-side-actions">
              {applied ? (
                <button type="button" className="btn btn-soft btn-lg" style={{ width: '100%' }} disabled>
                  <CheckCircle2 size={17} /> Application Submitted
                </button>
              ) : (
                <button type="button" className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={onApply}>
                  <Send size={16} /> Apply Now
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={onToggleSave}
              >
                <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved to Shortlist' : 'Save for Later'}
              </button>
            </div>
          </div>

          <div className="jdp-side-card">
            <div className="jdp-company-head">
              <div
                className="company-avatar"
                style={{ background: company.accentBg, color: company.accentColor }}
                aria-hidden="true"
              >
                {company.initials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15 }}>
                  {company.name}
                  {company.verified && <BadgeCheck size={15} className="verified-icon" />}
                </strong>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  {company.industry}
                </span>
              </div>
              <span className="company-rating tabular">
                <Star size={14} fill="#2563EB" color="#2563EB" />
                {company.rating.toFixed(1)}
              </span>
            </div>

            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55, marginTop: 12 }}>
              {company.description}
            </p>

            <div className="jdp-company-meta">
              <span>
                <Building2 size={14} /> {company.size}
              </span>
              <span>
                <MapPin size={14} /> {company.headquarters}
              </span>
              <span>
                <Globe size={14} /> {company.website}
              </span>
              {company.verified && (
                <span style={{ color: 'var(--blue-700)', fontWeight: 600 }}>
                  <ShieldCheck size={14} /> Verified Employer on JOBORA
                </span>
              )}
            </div>

            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => onFilterByCompany(company.id)}
            >
              View all roles at {company.name} <ArrowRight size={14} />
            </button>
          </div>
        </aside>
      </div>

      {/* Related Jobs */}
      {relatedJobs.length > 0 && (
        <section className="jdp-related-section">
          <div className="dash-section-head">
            <div>
              <h2>Similar Opportunities</h2>
              <p>More verified roles aligned with this category and skill set.</p>
            </div>
          </div>

          <div className="jdp-related-grid">
            {relatedJobs.map((rel) => {
              const relCompany = getCompany(rel.companyId);
              return (
                <button
                  key={rel.id}
                  type="button"
                  className="jdp-related-card"
                  onClick={() => onSelectRelatedJob(rel.id)}
                >
                  <div className="job-card-identity">
                    <div
                      className="company-avatar"
                      style={{ background: relCompany.accentBg, color: relCompany.accentColor }}
                      aria-hidden="true"
                    >
                      {relCompany.initials}
                    </div>
                    <div style={{ textAlign: 'left', minWidth: 0 }}>
                      <strong className="jdp-rel-title">{rel.title}</strong>
                      <span className="jdp-rel-company">
                        {relCompany.name} · {rel.workMode}
                      </span>
                    </div>
                  </div>
                  <div className="jdp-rel-footer">
                    <span className="salary-text tabular">
                      {formatSalaryRange(rel.salaryMin, rel.salaryMax)}
                    </span>
                    <span className="jdp-rel-link">
                      View Details <ArrowRight size={13} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
