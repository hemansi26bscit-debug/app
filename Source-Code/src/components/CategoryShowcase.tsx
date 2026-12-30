import {
  BrainCircuit,
  Cog,
  HeartPulse,
  Landmark,
  Layers,
  Megaphone,
  Monitor,
  Palette,
} from 'lucide-react';
import { ALL_CATEGORIES } from '../data/jobs';
import type { Job, JobCategory } from '../types/job';

interface CategoryShowcaseProps {
  jobs: Job[];
  activeCategories: JobCategory[];
  onSelectCategory: (category: JobCategory) => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

const CATEGORY_META: Record<
  JobCategory,
  { icon: typeof Monitor; desc: string }
> = {
  IT: {
    icon: Monitor,
    desc: 'Cloud, DevOps, Web & Security',
  },
  Banking: {
    icon: Landmark,
    desc: 'Finance, Risk & Treasury',
  },
  Marketing: {
    icon: Megaphone,
    desc: 'Growth, Brand & Digital',
  },
  Engineering: {
    icon: Cog,
    desc: 'Systems, Solutions & Hardware',
  },
  Healthcare: {
    icon: HeartPulse,
    desc: 'Clinical Ops & Health AI',
  },
  Product: {
    icon: Layers,
    desc: 'Strategy, Roadmaps & APIs',
  },
  Design: {
    icon: Palette,
    desc: 'UX, UI & Design Systems',
  },
  'Data & AI': {
    icon: BrainCircuit,
    desc: 'Analytics, dbt & Warehousing',
  },
};

export function CategoryShowcase({
  jobs,
  activeCategories,
  onSelectCategory,
  title = 'Explore by Category',
  subtitle = 'Jump directly into verified openings across high-demand industries.',
  compact = false,
}: CategoryShowcaseProps) {
  return (
    <section className={`category-section ${compact ? 'compact' : ''}`}>
      <div className="category-section-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="category-grid">
        {ALL_CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          const Icon = meta.icon;
          const count = jobs.filter((j) => j.category === category).length;
          const isActive = activeCategories.includes(category);

          return (
            <button
              key={category}
              type="button"
              className={`category-card ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onSelectCategory(category)}
            >
              <div className="category-icon-well">
                <Icon size={20} />
              </div>
              <div className="category-card-body">
                <strong>{category}</strong>
                {!compact && <span className="category-desc">{meta.desc}</span>}
                <span className="category-count tabular">
                  {count} open {count === 1 ? 'role' : 'roles'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
