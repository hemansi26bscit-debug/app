import { MapPin, Search, X } from 'lucide-react';
import type { FormEvent } from 'react';

interface HeroSearchProps {
  search: string;
  location: string;
  totalJobs: number;
  verifiedCompaniesCount: number;
  remoteCount: number;
  onSearchChange: (val: string) => void;
  onLocationChange: (val: string) => void;
  onQuickSearch: (term: string) => void;
}

const POPULAR_SEARCHES = ['React', 'Remote', 'AI', 'Product Manager', 'Design', 'Fintech'];

export function HeroSearch({
  search,
  location,
  totalJobs,
  verifiedCompaniesCount,
  remoteCount,
  onSearchChange,
  onLocationChange,
  onQuickSearch,
}: HeroSearchProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const board = document.getElementById('job-board');
    if (board) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="hero">
      <div className="container hero-content">
        <div className="hero-eyebrow">
          <span className="hero-dot" aria-hidden="true" />
          <span>Trusted recruitment for high-impact careers</span>
        </div>

        <h1 className="hero-title">
          Where top talent meets{' '}
          <span className="hero-title-accent">verified opportunity.</span>
        </h1>
        <p className="hero-subtitle">
          Discover curated roles across engineering, product, design, data, and finance.
          Apply directly to vetted hiring teams with transparent compensation.
        </p>

        <form className="search-bar" onSubmit={handleSubmit} role="search">
          <div className="search-field">
            <Search size={18} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Job title, skill, or company (e.g. React, ML, Product)"
              aria-label="Search jobs by title, skill, or company"
            />
            {search && (
              <button
                type="button"
                className="clear-input-btn"
                aria-label="Clear search query"
                onClick={() => onSearchChange('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="search-field divider">
            <MapPin size={18} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder="City, state, or Remote"
              aria-label="Filter by location"
            />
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
            Find Jobs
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
