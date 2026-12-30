import { useEffect, useRef, type FormEvent } from 'react';
import { Building2, MapPin, Search, X } from 'lucide-react';
import type { Company } from '../types/job';

interface HeroSearchProps {
  keyword: string;
  companyQuery: string;
  location: string;
  companies: Company[];
  locations: string[];
  totalJobs: number;
  verifiedCompaniesCount: number;
  remoteCount: number;
  onKeywordChange: (val: string) => void;
  onCompanyQueryChange: (val: string) => void;
  onLocationChange: (val: string) => void;
  onQuickSearch: (term: string) => void;
}

const POPULAR_SEARCHES = ['IT', 'Banking', 'Marketing', 'Engineering', 'Healthcare', 'Remote'];

export function HeroSearch({
  keyword,
  companyQuery,
  location,
  companies,
  locations,
  totalJobs,
  verifiedCompaniesCount,
  remoteCount,
  onKeywordChange,
  onCompanyQueryChange,
  onLocationChange,
  onQuickSearch,
}: HeroSearchProps) {
  const keywordRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        keywordRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === keywordRef.current) {
        onKeywordChange('');
        keywordRef.current?.blur();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onKeywordChange]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const board = document.getElementById('job-results');
    if (board) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="hero">
      <div className="container hero-content hero-content-wide">
        <div className="hero-eyebrow">
          <span className="hero-dot" aria-hidden="true" />
          <span>Precision Job Search · Press / to focus keyword</span>
        </div>

        <h1 className="hero-title">
          Search by keyword, company &amp;{' '}
          <span className="hero-title-accent">location.</span>
        </h1>
        <p className="hero-subtitle">
          Pinpoint verified opportunities across engineering, product, design, data, and
          finance with instant multi-field filtering and transparent compensation.
        </p>

        <form className="search-bar search-bar-triple" onSubmit={handleSubmit} role="search">
          {/* Keyword input */}
          <div className="search-field">
            <Search size={18} className="search-icon" aria-hidden="true" />
            <input
              ref={keywordRef}
              type="text"
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              placeholder="Keyword, job title, or skill"
              aria-label="Search by keyword, job title, or skill"
            />
            {keyword ? (
              <button
                type="button"
                className="clear-input-btn"
                aria-label="Clear keyword query"
                onClick={() => onKeywordChange('')}
              >
                <X size={13} />
              </button>
            ) : (
              <kbd className="search-kbd" aria-hidden="true">/</kbd>
            )}
          </div>

          {/* Company input */}
          <div className="search-field divider">
            <Building2 size={18} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              list="jobora-companies-list"
              value={companyQuery}
              onChange={(e) => onCompanyQueryChange(e.target.value)}
              placeholder="Company name"
              aria-label="Search by company name"
            />
            <datalist id="jobora-companies-list">
              {companies.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
            {companyQuery && (
              <button
                type="button"
                className="clear-input-btn"
                aria-label="Clear company filter"
                onClick={() => onCompanyQueryChange('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Location input */}
          <div className="search-field divider">
            <MapPin size={18} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              list="jobora-locations-list"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder="City, state, or Remote"
              aria-label="Search by location"
            />
            <datalist id="jobora-locations-list">
              <option value="Remote" />
              {locations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
            {location && (
              <button
                type="button"
                className="clear-input-btn"
                aria-label="Clear location"
                onClick={() => onLocationChange('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-lg">
            Search Jobs
          </button>
        </form>

        <div className="hero-quick-tags">
          <span className="quick-label">Popular:</span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              className="quick-pill"
              onClick={() => onQuickSearch(term)}
            >
              {term}
            </button>
          ))}
        </div>

        <div className="hero-stats">
          <div className="stat-item">
            <span className="stat-value tabular">{totalJobs}</span>
            <span className="stat-label">Open roles</span>
          </div>
          <div className="stat-item">
            <span className="stat-value tabular">{verifiedCompaniesCount}</span>
            <span className="stat-label">Verified employers</span>
          </div>
          <div className="stat-item">
            <span className="stat-value tabular">{remoteCount}</span>
            <span className="stat-label">Remote positions</span>
          </div>
          <div className="stat-item">
            <span className="stat-value tabular">100%</span>
            <span className="stat-label">Salary transparency</span>
          </div>
        </div>
      </div>
    </section>
  );
}
