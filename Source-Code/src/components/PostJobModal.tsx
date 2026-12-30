import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_EMPLOYMENT_TYPES,
  ALL_EXPERIENCE_LEVELS,
  ALL_WORK_MODES,
} from '../data/jobs';
import type {
  Company,
  EmploymentType,
  ExperienceLevel,
  Job,
  JobCategory,
  WorkMode,
} from '../types/job';

interface PostJobModalProps {
  companies: Company[];
  onClose: () => void;
  onCreate: (job: Job) => void;
}

export function PostJobModal({ companies, onClose, onCreate }: PostJobModalProps) {
  const [title, setTitle] = useState('');
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? '');
  const [category, setCategory] = useState<JobCategory>('Engineering');
  const [location, setLocation] = useState('Remote (US)');
  const [workMode, setWorkMode] = useState<WorkMode>('Remote');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Senior');
  const [salaryMin, setSalaryMin] = useState(120);
  const [salaryMax, setSalaryMax] = useState(155);
  const [skillsText, setSkillsText] = useState('React, TypeScript, API Design');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      setError('Please provide both a job title and a brief role overview.');
      return;
    }
    if (salaryMax < salaryMin) {
      setError('Maximum salary must be greater than or equal to minimum salary.');
      return;
    }
    const parsedSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newJob: Job = {
      id: `job-custom-${Date.now()}`,
      title: title.trim(),
      companyId,
      category,
      location: location.trim() || 'Remote',
      workMode,
      employmentType,
      experienceLevel,
      salaryMin,
      salaryMax,
      postedDaysAgo: 0,
      featured: true,
      applicantsCount: 0,
      skills: parsedSkills.length > 0 ? parsedSkills : ['Communication', 'Collaboration'],
      summary: summary.trim(),
      responsibilities: [
        'Collaborate across product, engineering, and business stakeholders to ship key initiatives.',
        'Maintain high quality standards across planning, execution, and measurable outcomes.',
        'Mentor peers and help refine team workflows and documentation.',
      ],
      requirements: [
        `Demonstrated experience operating at the ${experienceLevel.toLowerCase()} level in ${category.toLowerCase()}.`,
        'Strong problem-solving skills and clear written communication.',
        `Hands-on proficiency with ${parsedSkills.slice(0, 3).join(', ') || 'core role tooling'}.`,
      ],
      benefits: [
        'Competitive base salary and performance bonus',
        'Comprehensive health, dental, and vision insurance',
        'Flexible work schedule and annual learning stipend',
      ],
    };

    onCreate(newJob);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-job-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal wide">
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <div>
              <h3 id="post-job-title">Post a New Role on JOBORA</h3>
              <p className="modal-subtitle">
                Publish immediately to the verified talent board with transparent compensation.
              </p>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close post job dialog"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="post-title">Job title *</label>
                <input
                  id="post-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Principal Cloud Architect"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="post-company">Employer</label>
                <select
                  id="post-company"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="post-category">Department</label>
                <select
                  id="post-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as JobCategory)}
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="post-location">Location</label>
                <input
                  id="post-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA or Remote"
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="post-mode">Work mode</label>
                <select
                  id="post-mode"
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                >
                  {ALL_WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="post-type">Employment type</label>
                <select
                  id="post-type"
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                >
                  {ALL_EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="post-level">Experience level</label>
                <select
                  id="post-level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                >
                  {ALL_EXPERIENCE_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="post-skills">Key skills (comma-separated)</label>
                <input
                  id="post-skills"
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="TypeScript, AWS, System Design"
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="post-sal-min">Min salary ($k / yr)</label>
                <input
                  id="post-sal-min"
                  type="number"
                  min={20}
                  max={500}
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(Number(e.target.value))}
                />
              </div>
              <div className="form-field">
                <label htmlFor="post-sal-max">Max salary ($k / yr)</label>
                <input
                  id="post-sal-max"
                  type="number"
                  min={20}
                  max={600}
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="post-summary">Role overview *</label>
              <textarea
                id="post-summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe the mission of this role, core impact, and team context..."
                required
              />
            </div>

            {error && <p className="form-error">{error}</p>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Publish Listing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
