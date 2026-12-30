import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Heart,
  MapPin,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { Company, Job } from '../types/job';
import { CompanyLogoMark } from './CompanyLogoMark';

interface CompaniesViewProps {
  companies: Company[];
  jobs: Job[];
  followedCompanyIds: string[];
  onToggleFollow: (companyId: string) => void;
  onViewCompanyProfile: (companyId: string) => void;
  onViewCompanyJobs: (companyId: string) => void;
}

export function CompaniesView({
  companies,
  jobs,
  followedCompanyIds,
  onToggleFollow,
  onViewCompanyProfile,
  onViewCompanyJobs,
}: CompaniesViewProps) {
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');

  const industries = useMemo(
    () => Array.from(new Set(companies.map((c) => c.industry))),
    [companies]
  );

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies.filter((c) => {
      if (industryFilter === 'following' && !followedCompanyIds.includes(c.id)) return false;
      if (
        industryFilter !== 'all' &&
        industryFilter !== 'following' &&
        c.industry !== industryFilter
      ) {
        return false;
      }
      if (q) {
        const hay = [
          c.name,
          c.industry,
          c.headquarters,
          c.description,
          ...(c.offices ?? []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companies, search, industryFilter, followedCompanyIds]);

  return (
    <section aria-label="Company profiles directory">
      <div className="section-header">
        <div>
          <h2>Company Profiles</h2>
          <p>
            Explore verified employers, company logos, missions, office locations, and available open roles.
          </p>
        </div>
      </div>

      <div className="saved-toolbar" style={{ marginBottom: 14 }}>
        <div className="saved-search-box">
          <Search size={16} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company name, industry, or location…"
            aria-label="Search companies"
          />
          {search && (
            <button
              type="button"
              className="clear-input-btn"
              aria-label="Clear company search"
              onClick={() => setSearch('')}
            >
              <X size={12} />
            </button>
          )}
        </div>

        <span className="results-summary tabular">
          Showing <strong>{filteredCompanies.length}</strong> employers
        </span>
      </div>

      <div className="dash-filter-pills" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={`filter-chip ${industryFilter === 'all' ? 'active' : ''}`}
          onClick={() => setIndustryFilter('all')}
        >
          All ({companies.length})
        </button>
        <button
          type="button"
          className={`filter-chip ${industryFilter === 'following' ? 'active' : ''}`}
          onClick={() => setIndustryFilter('following')}
        >
          Following ({followedCompanyIds.length})
        </button>
        {industries.map((ind) => (
          <button
            key={ind}
            type="button"
            className={`filter-chip ${industryFilter === ind ? 'active' : ''}`}
            onClick={() => setIndustryFilter(ind)}
          >
            {ind}
          </button>
        ))}
      </div>

      {filteredCompanies.length === 0 ? (
        <div className="empty-state">
          <h3>No companies match your filter</h3>
          <p>Clear your search query or choose another industry filter.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearch('');
              setIndustryFilter('all');
            }}
          >
            Show All Companies
          </button>
        </div>
      ) : (
        <div className="companies-grid">
          {filteredCompanies.map((company) => {
            const openRoles = jobs.filter((j) => j.companyId === company.id).length;
            const isFollowing = followedCompanyIds.includes(company.id);

            return (
              <article key={company.id} className="company-directory-card">
                <div className="company-directory-top">
                  <div className="job-card-identity">
                    <CompanyLogoMark company={company} size="lg" />
                    <div>
                      <button
                        type="button"
                        className="saved-job-title-btn"
                        style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 17 }}
                        onClick={() => onViewCompanyProfile(company.id)}
                      >
                        {company.name}
                        {company.verified && (
                          <BadgeCheck size={16} className="verified-icon" aria-label="Verified" />
                        )}
                      </button>
                      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {company.industry}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="company-rating tabular">
                      <Star size={14} fill="#2563EB" color="#2563EB" />
                      {company.rating.toFixed(1)}
                    </span>
                    <button
                      type="button"
                      className={`icon-btn ${isFollowing ? 'saved' : ''}`}
                      aria-label={
                        isFollowing ? `Unfollow ${company.name}` : `Follow ${company.name}`
                      }
                      onClick={() => onToggleFollow(company.id)}
                    >
                      <Heart size={15} fill={isFollowing ? 'currentColor' : 'none'} />
                    </button>
                  </div>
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
                  <button
                    type="button"
                    className="badge badge-blue tabular"
                    style={{ border: '1px solid var(--blue-200)', cursor: 'pointer' }}
                    onClick={() => onViewCompanyJobs(company.id)}
                  >
                    {openRoles} open {openRoles === 1 ? 'role' : 'roles'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => onViewCompanyProfile(company.id)}
                  >
                    View Profile <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
