import { Briefcase, DollarSign, Laptop, MapPin, ShieldCheck, SlidersHorizontal, TrendingUp } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_EMPLOYMENT_TYPES,
  ALL_EXPERIENCE_LEVELS,
  ALL_WORK_MODES,
} from '../data/jobs';
import type {
  EmploymentType,
  ExperienceLevel,
  FilterState,
  Job,
  JobCategory,
  WorkMode,
} from '../types/job';

interface FilterSidebarProps {
  filters: FilterState;
  allJobs: Job[];
  locations: string[];
  mobileOpen: boolean;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  activeFilterCount: number;
}

const SALARY_PRESETS = [
  { label: 'Any', min: 0, max: 0 },
  { label: '$60k–$120k', min: 60, max: 120 },
  { label: '$120k–$160k', min: 120, max: 160 },
  { label: '$160k+', min: 160, max: 0 },
] as const;

function toggleInArray<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export function FilterSidebar({
  filters,
  allJobs,
  locations,
  mobileOpen,
  onChange,
  onReset,
  activeFilterCount,
}: FilterSidebarProps) {
  const countWorkMode = (mode: WorkMode) =>
    allJobs.filter((j) => j.workMode === mode).length;
  const countExperience = (level: ExperienceLevel) =>
    allJobs.filter((j) => j.experienceLevel === level).length;
  const countJobType = (type: EmploymentType) =>
    allJobs.filter((j) => j.employmentType === type).length;
  const countLocation = (loc: string) =>
    allJobs.filter((j) => `${j.location} ${j.workMode}`.toLowerCase().includes(loc.toLowerCase()))
      .length;

  const salaryLabel = (() => {
    if (filters.minSalary === 0 && filters.maxSalary === 0) return 'Any';
    if (filters.minSalary > 0 && filters.maxSalary === 0) return `$${filters.minSalary}k+`;
    if (filters.minSalary === 0 && filters.maxSalary > 0) return `Up to $${filters.maxSalary}k`;
    return `$${filters.minSalary}k – $${filters.maxSalary}k`;
  })();

  const isPresetActive = (min: number, max: number) =>
    filters.minSalary === min && filters.maxSalary === max;

  return (
    <aside
      className={`filter-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
      aria-label="Job filters"
    >
      <div className="filter-header">
        <div className="filter-title">
          <SlidersHorizontal size={16} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="nav-badge subtle tabular">{activeFilterCount}</span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button type="button" className="reset-btn" onClick={onReset}>
            Reset all
          </button>
        )}
      </div>

      {/* Verified toggle */}
      <div className="filter-group">
        <label className="toggle-row">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <ShieldCheck size={16} style={{ color: 'var(--blue-700)' }} />
            Verified employers only
          </span>
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) => onChange({ ...filters, verifiedOnly: e.target.checked })}
          />
        </label>
      </div>

      {/* 1. Salary Filter */}
      <div className="filter-group">
        <div className="filter-group-label">
          <span className="filter-label-icon">
            <DollarSign size={13} /> Salary Range
          </span>
          <span className="salary-value tabular">{salaryLabel}</span>
        </div>

        <div className="chip-grid" style={{ marginBottom: 10 }}>
          {SALARY_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`filter-chip ${isPresetActive(preset.min, preset.max) ? 'active' : ''}`}
              onClick={() =>
                onChange({ ...filters, minSalary: preset.min, maxSalary: preset.max })
              }
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="salary-slider-stack">
          <div className="salary-slider-row">
            <span>Min</span>
            <strong className="tabular">
              {filters.minSalary === 0 ? 'Any' : `$${filters.minSalary}k`}
            </strong>
          </div>
          <input
            type="range"
            min={0}
            max={200}
            step={10}
            value={filters.minSalary}
            onChange={(e) => {
              const nextMin = Number(e.target.value);
              onChange({
                ...filters,
                minSalary: nextMin,
                maxSalary:
                  filters.maxSalary > 0 && nextMin > filters.maxSalary
                    ? nextMin
                    : filters.maxSalary,
              });
            }}
            className="salary-slider"
            aria-label="Minimum annual salary"
          />

          <div className="salary-slider-row" style={{ marginTop: 8 }}>
            <span>Max</span>
            <strong className="tabular">
              {filters.maxSalary === 0 ? 'No limit' : `$${filters.maxSalary}k`}
            </strong>
          </div>
          <input
            type="range"
            min={0}
            max={250}
            step={10}
            value={filters.maxSalary}
            onChange={(e) => {
              const nextMax = Number(e.target.value);
              onChange({
                ...filters,
                maxSalary: nextMax,
                minSalary:
                  nextMax > 0 && filters.minSalary > nextMax
                    ? nextMax
                    : filters.minSalary,
              });
            }}
            className="salary-slider"
            aria-label="Maximum annual salary"
          />
        </div>
      </div>

      {/* 2. Location Filter */}
      <div className="filter-group">
        <div className="filter-group-label">
          <span className="filter-label-icon">
            <MapPin size={13} /> Location
          </span>
          {filters.location && (
            <button
              type="button"
              className="filter-mini-clear"
              onClick={() => onChange({ ...filters, location: '' })}
            >
              Clear
            </button>
          )}
        </div>
        <select
          className="filter-select"
          value={filters.location}
          aria-label="Filter by location"
          onChange={(e) => onChange({ ...filters, location: e.target.value })}
        >
          <option value="">All locations ({allJobs.length})</option>
          <option value="Remote">Remote ({countLocation('Remote')})</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc} ({countLocation(loc)})
            </option>
          ))}
        </select>
      </div>

      {/* 3. Work Mode Filter */}
      <div className="filter-group">
        <div className="filter-group-label">
          <span className="filter-label-icon">
            <Laptop size={13} /> Work Mode
          </span>
        </div>
        <div className="filter-options">
          {ALL_WORK_MODES.map((mode: WorkMode) => (
            <label key={mode} className="filter-checkbox filter-checkbox-between">
              <span className="filter-checkbox-left">
                <input
                  type="checkbox"
                  checked={filters.workModes.includes(mode)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      workModes: toggleInArray(filters.workModes, mode),
                    })
                  }
                />
                <span>{mode}</span>
              </span>
              <span className="filter-count tabular">{countWorkMode(mode)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 4. Experience Filter */}
      <div className="filter-group">
        <div className="filter-group-label">
          <span className="filter-label-icon">
            <TrendingUp size={13} /> Experience
          </span>
        </div>
        <div className="filter-options">
          {ALL_EXPERIENCE_LEVELS.map((level: ExperienceLevel) => (
            <label key={level} className="filter-checkbox filter-checkbox-between">
              <span className="filter-checkbox-left">
                <input
                  type="checkbox"
                  checked={filters.experienceLevels.includes(level)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      experienceLevels: toggleInArray(filters.experienceLevels, level),
                    })
                  }
                />
                <span>{level}</span>
              </span>
              <span className="filter-count tabular">{countExperience(level)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 5. Job Type Filter */}
      <div className="filter-group">
        <div className="filter-group-label">
          <span className="filter-label-icon">
            <Briefcase size={13} /> Job Type
          </span>
        </div>
        <div className="filter-options">
          {ALL_EMPLOYMENT_TYPES.map((type: EmploymentType) => (
            <label key={type} className="filter-checkbox filter-checkbox-between">
              <span className="filter-checkbox-left">
                <input
                  type="checkbox"
                  checked={filters.employmentTypes.includes(type)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      employmentTypes: toggleInArray(filters.employmentTypes, type),
                    })
                  }
                />
                <span>{type}</span>
              </span>
              <span className="filter-count tabular">{countJobType(type)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Category chips */}
      <div className="filter-group">
        <div className="filter-group-label">
          <span>Category</span>
        </div>
        <div className="chip-grid">
          {ALL_CATEGORIES.map((category: JobCategory) => {
            const active = filters.categories.includes(category);
            return (
              <button
                key={category}
                type="button"
                className={`filter-chip ${active ? 'active' : ''}`}
                onClick={() =>
                  onChange({
                    ...filters,
                    categories: toggleInArray(filters.categories, category),
                  })
                }
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
