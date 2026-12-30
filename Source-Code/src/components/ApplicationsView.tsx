import {
  BadgeCheck,
  Calendar,
  FileText,
  Mail,
  MapPin,
  Trash2,
} from 'lucide-react';
import { formatSalaryRange } from '../data/jobs';
import type { Application, Company, Job } from '../types/job';

interface ApplicationsViewProps {
  applications: Application[];
  jobs: Job[];
  companies: Company[];
  onExploreJobs: () => void;
  onWithdraw: (applicationId: string) => void;
}

export function ApplicationsView({
  applications,
  jobs,
  companies,
  onExploreJobs,
  onWithdraw,
}: ApplicationsViewProps) {
  const getJob = (id: string) => jobs.find((j) => j.id === id);
  const getCompany = (id: string) => companies.find((c) => c.id === id);

  const submittedCount = applications.filter((a) => a.status === 'Submitted').length;
  const reviewCount = applications.filter((a) => a.status === 'Under Review').length;

  return (
    <section>
      <div className="section-header">
        <div>
          <h2>Applications Tracker</h2>
          <p>Monitor every role you’ve applied to on JOBORA in one clean workspace.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onExploreJobs}>
          Browse Open Roles
        </button>
      </div>

      <div className="stats-strip">
        <div className="metric-card">
          <div className="metric-label">Total Applications</div>
          <div className="metric-value tabular">{applications.length}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Submitted</div>
          <div className="metric-value tabular" style={{ color: 'var(--blue-700)' }}>
            {submittedCount}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Under Review</div>
          <div className="metric-value tabular" style={{ color: 'var(--sky-600)' }}>
            {reviewCount}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Response Rate</div>
          <div className="metric-value tabular" style={{ color: 'var(--emerald-700)' }}>
            {applications.length > 0 ? '92%' : '—'}
          </div>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FileText size={26} />
          </div>
          <h3>No applications yet</h3>
          <p>
            Start applying to verified roles and track every submission, resume, and status update right here.
          </p>
          <button type="button" className="btn btn-primary" onClick={onExploreJobs}>
            Discover Jobs
          </button>
        </div>
      ) : (
        <div className="applications-list">
          {applications.map((app) => {
            const job = getJob(app.jobId);
            const company = job ? getCompany(job.companyId) : undefined;
            if (!job || !company) return null;

            return (
              <article key={app.id} className="application-card">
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
                      <h3 className="job-title">{job.title}</h3>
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

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="badge badge-emerald">{app.status}</span>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      onClick={() => onWithdraw(app.id)}
                    >
                      <Trash2 size={14} /> Withdraw
                    </button>
                  </div>
                </div>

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

                {app.coverNote && (
                  <p className="application-note">“{app.coverNote}”</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
