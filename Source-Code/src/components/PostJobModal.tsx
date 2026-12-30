import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  DollarSign,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_EMPLOYMENT_TYPES,
  ALL_EXPERIENCE_LEVELS,
  ALL_WORK_MODES,
  formatSalaryRange,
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

const LOCATION_SUGGESTIONS = [
  'Remote',
  'San Francisco, CA',
  'New York, NY',
  'Austin, TX',
  'Boston, MA',
  'Seattle, WA',
  'Chicago, IL',
  'Denver, CO',
  'Los Angeles, CA',
  'Charlotte, NC',
];

const QUICK_SKILLS = [
  'React',
  'TypeScript',
  'Python',
  'AWS',
  'SQL',
  'Financial Modeling',
  'Digital Marketing',
  'Healthcare Ops',
];

export function PostJobModal({ companies, onClose, onCreate }: PostJobModalProps) {
  const [title, setTitle] = useState('');
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? '');
  const [category, setCategory] = useState<JobCategory>('IT');
  const [location, setLocation] = useState('Remote (US)');
  const [workMode, setWorkMode] = useState<WorkMode>('Remote');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Senior');
  const [salaryMin, setSalaryMin] = useState(120);
  const [salaryMax, setSalaryMax] = useState(155);
  const [featured, setFeatured] = useState(true);
  const [urgent, setUrgent] = useState(false);

  // Interactive Skills builder
  const [skills, setSkills] = useState<string[]>(['React', 'TypeScript', 'API Design']);
  const [skillInput, setSkillInput] = useState('');

  // Interactive Requirements builder
  const [requirements, setRequirements] = useState<string[]>([
    '4+ years of relevant industry experience.',
    'Strong problem-solving and cross-team communication skills.',
  ]);
  const [reqInput, setReqInput] = useState('');

  // Optional Responsibilities & Benefits
  const [summary, setSummary] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [error, setError] = useState('');

  const addSkill = (raw: string) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setSkills((prev) => {
      const next = [...prev];
      items.forEach((item) => {
        if (!next.some((existing) => existing.toLowerCase() === item.toLowerCase())) {
          next.push(item);
        }
      });
      return next;
    });
    setSkillInput('');
    if (error) setError('');
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const addRequirement = () => {
    const clean = reqInput.trim();
    if (!clean) return;
    setRequirements((prev) => [...prev, clean]);
    setReqInput('');
    if (error) setError('');
  };

  const removeRequirement = (index: number) => {
    setRequirements((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a job title.');
      return;
    }
    if (!location.trim()) {
      setError('Please specify a job location (city/state or Remote).');
      return;
    }
    if (salaryMin <= 0 || salaryMax <= 0) {
      setError('Please enter valid annual salary amounts.');
      return;
    }
    if (salaryMax < salaryMin) {
      setError('Maximum salary must be greater than or equal to minimum salary.');
      return;
    }
    const finalSkills = skillInput.trim()
      ? Array.from(new Set([...skills, ...skillInput.split(',').map((s) => s.trim()).filter(Boolean)]))
      : skills;

    if (finalSkills.length === 0) {
      setError('Please add at least one required skill.');
      return;
    }

    const finalRequirements = reqInput.trim()
      ? [...requirements, reqInput.trim()]
      : requirements;

    if (finalRequirements.length === 0) {
      setError('Please add at least one job requirement.');
      return;
    }

    if (!summary.trim()) {
      setError('Please provide a brief role overview.');
      return;
    }

    const parsedResponsibilities = responsibilitiesText
      .split('\n')
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);

    const parsedBenefits = benefitsText
      .split('\n')
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);

    const newJob: Job = {
      id: `job-custom-${Date.now()}`,
      title: title.trim(),
      companyId,
      category,
      location: location.trim(),
      workMode,
      employmentType,
      experienceLevel,
      salaryMin,
      salaryMax,
      postedDaysAgo: 0,
      featured,
      urgent,
      applicantsCount: 0,
      skills: finalSkills,
      summary: summary.trim(),
      responsibilities:
        parsedResponsibilities.length > 0
          ? parsedResponsibilities
          : [
              'Collaborate across product, engineering, and business stakeholders to ship key initiatives.',
              'Maintain high quality standards across planning, execution, and measurable outcomes.',
              'Mentor peers and help refine team workflows and documentation.',
            ],
      requirements: finalRequirements,
      benefits:
        parsedBenefits.length > 0
          ? parsedBenefits
          : [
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
      <div className="modal post-job-modal">
        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-header">
            <div>
              <h3 id="post-job-title">Post a New Job on JOBORA</h3>
              <p className="modal-subtitle">
                Publish immediately with transparent salary, required skills, location, and clear requirements.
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
            {/* Section 1: Role Basics */}
            <div className="form-section-label">1. Role Basics</div>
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
                <label htmlFor="post-category">Category</label>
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
                <label htmlFor="post-type">Job type</label>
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

            {/* Section 2: Salary & Location */}
            <div className="form-section-label">2. Location &amp; Salary Range</div>
            <div className="form-field">
              <label htmlFor="post-location">Location *</label>
              <div className="input-with-icon">
                <MapPin size={16} className="field-icon" />
                <input
                  id="post-location"
                  type="text"
                  list="post-location-suggestions"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA or Remote"
                  required
                />
                <datalist id="post-location-suggestions">
                  {LOCATION_SUGGESTIONS.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="post-salary-card">
              <div className="form-grid" style={{ flex: 1 }}>
                <div className="form-field">
                  <label htmlFor="post-sal-min">Min salary ($k / yr) *</label>
                  <div className="input-with-icon">
                    <DollarSign size={15} className="field-icon" />
                    <input
                      id="post-sal-min"
                      type="number"
                      min={10}
                      max={600}
                      value={salaryMin}
                      onChange={(e) => setSalaryMin(Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="post-sal-max">Max salary ($k / yr) *</label>
                  <div className="input-with-icon">
                    <DollarSign size={15} className="field-icon" />
                    <input
                      id="post-sal-max"
                      type="number"
                      min={10}
                      max={800}
                      value={salaryMax}
                      onChange={(e) => setSalaryMax(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
              <div className="post-salary-preview">
                <span>Published band</span>
                <strong className="tabular">
                  {salaryMax >= salaryMin && salaryMin > 0
                    ? `${formatSalaryRange(salaryMin, salaryMax)} / yr`
                    : 'Invalid range'}
                </strong>
              </div>
            </div>

            {/* Section 3: Skills Builder */}
            <div className="form-section-label">3. Required Skills *</div>
            <div className="form-field">
              <div className="skill-add-row" style={{ marginBottom: 4 }}>
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      addSkill(skillInput);
                    }
                  }}
                  placeholder="Type a skill and press Enter (comma-separated supported)"
                  aria-label="Add required skill"
                />
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => addSkill(skillInput)}
                >
                  <Plus size={14} /> Add Skill
                </button>
              </div>

              <div className="profile-skills-wrap">
                {skills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    className="profile-skill-chip"
                    onClick={() => removeSkill(skill)}
                    title={`Remove ${skill}`}
                  >
                    <span>{skill}</span>
                    <X size={12} />
                  </button>
                ))}
              </div>

              <div className="chip-grid" style={{ marginTop: 4 }}>
                {QUICK_SKILLS.filter(
                  (qs) => !skills.some((s) => s.toLowerCase() === qs.toLowerCase())
                )
                  .slice(0, 6)
                  .map((qs) => (
                    <button
                      key={qs}
                      type="button"
                      className="filter-chip"
                      onClick={() => addSkill(qs)}
                    >
                      + {qs}
                    </button>
                  ))}
              </div>
            </div>

            {/* Section 4: Requirements Builder */}
            <div className="form-section-label">4. Requirements *</div>
            <div className="form-field">
              <div className="skill-add-row" style={{ marginBottom: 6 }}>
                <input
                  type="text"
                  value={reqInput}
                  onChange={(e) => setReqInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addRequirement();
                    }
                  }}
                  placeholder="e.g. Bachelor's degree in CS or equivalent experience"
                  aria-label="Add job requirement"
                />
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={addRequirement}
                >
                  <Plus size={14} /> Add
                </button>
              </div>

              <div className="post-req-list">
                {requirements.map((req, idx) => (
                  <div key={`${req}-${idx}`} className="post-req-item">
                    <CheckCircle2 size={15} style={{ color: 'var(--blue-700)', flexShrink: 0 }} />
                    <span>{req}</span>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 28, height: 28 }}
                      aria-label="Remove requirement"
                      onClick={() => removeRequirement(idx)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 5: Overview & Optional Details */}
            <div className="form-section-label">5. Role Overview &amp; Highlights</div>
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

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="post-resp">Responsibilities (optional, one per line)</label>
                <textarea
                  id="post-resp"
                  value={responsibilitiesText}
                  onChange={(e) => setResponsibilitiesText(e.target.value)}
                  placeholder="Lead quarterly roadmap planning&#10;Mentor junior engineers"
                  style={{ minHeight: 74 }}
                />
              </div>
              <div className="form-field">
                <label htmlFor="post-benefits">Benefits (optional, one per line)</label>
                <textarea
                  id="post-benefits"
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  placeholder="Full health & dental insurance&#10;Annual learning stipend"
                  style={{ minHeight: 74 }}
                />
              </div>
            </div>

            <div className="post-toggles-row">
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Sparkles size={14} style={{ color: 'var(--blue-700)' }} /> Mark as Featured Role
                </span>
              </label>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={urgent}
                  onChange={(e) => setUrgent(e.target.checked)}
                />
                <span>Flag as Urgent Hire</span>
              </label>
            </div>

            {error && (
              <div className="login-error-box" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg">
              <Plus size={16} /> Publish Job Listing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
