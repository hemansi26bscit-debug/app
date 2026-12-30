import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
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
  JobCategory,
  WorkMode,
} from '../types/job';

interface FilterSidebarProps {
  filters: FilterState;
  mobileOpen: boolean;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  activeFilterCount: number;
}

function toggleInArray<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export function FilterSidebar({
  filters,
  mobileOpen,
  onChange,
  onReset,
  activeFilterCount,
}: FilterSidebarProps) {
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

      <div className="filter-group">
        <div className="filter-group-label">
          <span>Department</span>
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

      <div className="filter-group">
        <div className="filter-group-label">
          <span>Work Mode</span>
        </div>
        <div className="filter-options">
          {ALL_WORK_MODES.map((mode: WorkMode) => (
            <label key={mode} className="filter-checkbox">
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
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-group-label">
          <span>Experience Level</span>
        </div>
        <div className="filter-options">
          {ALL_EXPERIENCE_LEVELS.map((level: ExperienceLevel) => (
            <label key={level} className="filter-checkbox">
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
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-group-label">
          <span>Employment Type</span>
        </div>
        <div className="filter-options">
          {ALL_EMPLOYMENT_TYPES.map((type: EmploymentType) => (
            <label key={type} className="filter-checkbox">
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
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-group-label">
          <span>Minimum Salary</span>
          <span className="salary-value tabular">
            {filters.minSalary === 0 ? 'Any' : `$${filters.minSalary}k+`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={180}
          step={15}
          value={filters.minSalary}
          onChange={(e) => onChange({ ...filters, minSalary: Number(e.target.value) })}
          className="salary-slider"
          aria-label="Minimum annual salary"
        />
      </div>
    </aside>
  );
}
