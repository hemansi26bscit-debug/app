import { ArrowRight, BadgeCheck, MapPin, Star, Users } from 'lucide-react';
import type { Company, Job } from '../types/job';

interface CompaniesViewProps {
  companies: Company[];
  jobs: Job[];
  onViewCompanyJobs: (companyId: string) => void;
}

export function CompaniesView({
  companies,
  jobs,
  onViewCompanyJobs,
}: CompaniesViewProps) {
  return (
    <section>
      <div className="section-header">
        <div>
          <h2>Featured Hiring Companies</h2>
          <p>Explore vetted employers actively recruiting across product, engineering, and business teams.</p>
        </div>
      </div>

      <div className="companies-grid">
        {companies.map((company) => {
          const openRoles = jobs.filter((j) => j.companyId === company.id).length;

          return (
            <article key={company.id} className="company-directory-card">
              <div className="company-directory-top">
                <div className="job-card-identity">
                  <div
                    className="company-avatar lg"
                    style={{ background: company.accentBg, color: company.accentColor }}
                    aria-hidden="true"
                  >
                    {company.initials}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                      {company.name}
                      {company.verified && (
                        <BadgeCheck size={16} className="verified-icon" aria-label="Verified" />
                      )}
                    </h3>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {company.industry}
                    </span>
                  </div>
                </div>
                <span className="company-rating tabular">
                  <Star size={14} fill="#2563EB" color="#2563EB" />
                  {company.rating.toFixed(1)}
                </span>
              </div>

              <p className="company-directory-desc">{company.description}</p>

              <div className="company-directory-meta">
                <span className="meta-item">
                  <MapPin size={13} /> {company.headquarters}
                </span>
                <span className="meta-item">
                  <Users size={13} /> {company.size}
                </span>
              </div>

              <div className="company-directory-footer">
                <span className="badge badge-blue tabular">
                  {openRoles} open {openRoles === 1 ? 'role' : 'roles'}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onViewCompanyJobs(company.id)}
                >
                  View Roles <ArrowRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
