import { useMemo, useState, type FormEvent } from 'react';
import {
  Briefcase,
  Camera,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileText,
  FileUp,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  SeekerProfile,
  StoredResume,
} from '../types/job';
import { createStoredResumeAsync, downloadResume, validateResumeFile } from '../utils/resume';

interface ProfilePageProps {
  profile: SeekerProfile;
  verified?: boolean;
  savedResume: StoredResume | null;
  onUpdateProfile: (next: SeekerProfile) => void;
  onUploadResume: (resume: StoredResume) => void;
  onPreviewResume: () => void;
  onRemoveResume: () => void;
  onOpenOtp: () => void;
  onToast: (message: string) => void;
}

const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Python',
  'SQL',
  'AWS',
  'Product Strategy',
  'Financial Modeling',
  'Digital Marketing',
  'Figma',
  'Healthcare Ops',
];

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB

export function ProfilePage({
  profile,
  verified = false,
  savedResume,
  onUpdateProfile,
  onUploadResume,
  onPreviewResume,
  onRemoveResume,
  onOpenOtp,
  onToast,
}: ProfilePageProps) {
  const [editingInfo, setEditingInfo] = useState(false);
  const [infoDraft, setInfoDraft] = useState(profile);
  const [skillInput, setSkillInput] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [resumeError, setResumeError] = useState('');

  // Experience form state
  const [showExpForm, setShowExpForm] = useState(false);
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expLocation, setExpLocation] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expCurrent, setExpCurrent] = useState(false);
  const [expSummary, setExpSummary] = useState('');

  // Education form state
  const [showEduForm, setShowEduForm] = useState(false);
  const [eduDegree, setEduDegree] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');
  const [eduHighlights, setEduHighlights] = useState('');

  const initials = useMemo(() => {
    const parts = (profile.fullName || 'JOBORA User').split(' ').filter(Boolean);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }, [profile.fullName]);

  const completion = useMemo(() => {
    const checks = [
      Boolean(profile.photoDataUrl),
      Boolean(profile.fullName.trim() && profile.headline.trim()),
      Boolean(profile.bio.trim()),
      profile.skills.length >= 3,
      profile.experience.length >= 1,
      profile.education.length >= 1,
      Boolean(savedResume),
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [profile, savedResume]);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError('Profile photo must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoError('');
        onUpdateProfile({ ...profile, photoDataUrl: reader.result });
        onToast('Profile photo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStartEditInfo = () => {
    setInfoDraft(profile);
    setEditingInfo(true);
  };

  const handleSaveInfo = (e: FormEvent) => {
    e.preventDefault();
    if (!infoDraft.fullName.trim() || !infoDraft.headline.trim()) {
      onToast('Full name and headline are required');
      return;
    }
    onUpdateProfile({
      ...profile,
      fullName: infoDraft.fullName.trim(),
      headline: infoDraft.headline.trim(),
      location: infoDraft.location.trim(),
      email: infoDraft.email.trim(),
      phone: infoDraft.phone.trim(),
      availability: infoDraft.availability,
      bio: infoDraft.bio.trim(),
      linkedinUrl: infoDraft.linkedinUrl.trim(),
      portfolioUrl: infoDraft.portfolioUrl.trim(),
    });
    setEditingInfo(false);
    onToast('Profile information saved');
  };

  const handleAddSkill = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (profile.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkillInput('');
      return;
    }
    onUpdateProfile({ ...profile, skills: [...profile.skills, clean] });
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    onUpdateProfile({
      ...profile,
      skills: profile.skills.filter((s) => s !== skill),
    });
  };

  const handleAddExperience = (e: FormEvent) => {
    e.preventDefault();
    if (!expRole.trim() || !expCompany.trim()) return;

    const item: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: expRole.trim(),
      company: expCompany.trim(),
      location: expLocation.trim() || 'Remote',
      period: expPeriod.trim() || (expCurrent ? 'Present' : '2024'),
      current: expCurrent,
      summary: expSummary.trim(),
    };

    onUpdateProfile({ ...profile, experience: [item, ...profile.experience] });
    setExpRole('');
    setExpCompany('');
    setExpLocation('');
    setExpPeriod('');
    setExpCurrent(false);
    setExpSummary('');
    setShowExpForm(false);
    onToast('Work experience added');
  };

  const handleDeleteExperience = (id: string) => {
    onUpdateProfile({
      ...profile,
      experience: profile.experience.filter((item) => item.id !== id),
    });
    onToast('Work experience removed');
  };

  const handleAddEducation = (e: FormEvent) => {
    e.preventDefault();
    if (!eduDegree.trim() || !eduInstitution.trim()) return;

    const item: EducationItem = {
      id: `edu-${Date.now()}`,
      degree: eduDegree.trim(),
      institution: eduInstitution.trim(),
      field: eduField.trim(),
      period: eduPeriod.trim() || '2020 – 2024',
      highlights: eduHighlights.trim() || undefined,
    };

    onUpdateProfile({ ...profile, education: [item, ...profile.education] });
    setEduDegree('');
    setEduInstitution('');
    setEduField('');
    setEduPeriod('');
    setEduHighlights('');
    setShowEduForm(false);
    onToast('Education entry added');
  };

  const handleDeleteEducation = (id: string) => {
    onUpdateProfile({
      ...profile,
      education: profile.education.filter((item) => item.id !== id),
    });
    onToast('Education entry removed');
  };

  const availableSuggestions = SUGGESTED_SKILLS.filter(
    (sug) => !profile.skills.some((s) => s.toLowerCase() === sug.toLowerCase())
  );

  return (
    <section className="profile-page" aria-label="Job Seeker Profile">
      {/* Sapphire blue cover banner & avatar */}
      <div className="profile-hero-card">
        <div className="profile-cover">
          <div className="dash-hero-grid" aria-hidden="true" />
          <div className="dash-hero-orb" aria-hidden="true" />
          <span className="profile-availability-pill">
            <span className="hero-dot" style={{ background: '#34d399', boxShadow: '0 0 0 3px rgba(52,211,153,0.28)' }} />
            {profile.availability}
          </span>
        </div>

        <div className="profile-hero-body">
          <div className="profile-avatar-block">
            <div className="profile-avatar-frame">
              {profile.photoDataUrl ? (
                <img
                  src={profile.photoDataUrl}
                  alt={`${profile.fullName} profile photo`}
                  className="profile-avatar-img"
                />
              ) : (
                <span className="profile-avatar-fallback">{initials}</span>
              )}
              <label
                htmlFor="profile-photo-input"
                className="profile-photo-btn"
                title="Upload profile photo"
              >
                <Camera size={15} />
                <input
                  id="profile-photo-input"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    handlePhotoUpload(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            {profile.photoDataUrl && (
              <button
                type="button"
                className="forgot-link-btn"
                style={{ fontSize: 11.5, marginTop: 6 }}
                onClick={() => {
                  onUpdateProfile({ ...profile, photoDataUrl: null });
                  onToast('Profile photo removed');
                }}
              >
                Remove photo
              </button>
            )}
            {photoError && <span className="form-error" style={{ fontSize: 11.5 }}>{photoError}</span>}
          </div>

          <div className="profile-identity">
            <div className="profile-name-row">
              <h1>{profile.fullName}</h1>
              {verified && (
                <span className="badge badge-blue">
                  <ShieldCheck size={13} /> Verified
                </span>
              )}
            </div>
            <p className="profile-headline">{profile.headline}</p>

            <div className="profile-meta-row">
              {profile.location && (
                <span>
                  <MapPin size={14} /> {profile.location}
                </span>
              )}
              {profile.email && (
                <span>
                  <Mail size={14} /> {profile.email}
                </span>
              )}
              {profile.phone && (
                <span>
                  <Phone size={14} /> {profile.phone}
                </span>
              )}
            </div>

            <div className="profile-links-row">
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="profile-social-pill"
                >
                  <Linkedin size={13} /> LinkedIn
                </a>
              )}
              {profile.portfolioUrl && (
                <a
                  href={profile.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="profile-social-pill"
                >
                  <Globe size={13} /> Portfolio
                </a>
              )}
            </div>
          </div>

          <div className="profile-hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleStartEditInfo}
            >
              <Edit3 size={15} /> Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-column content */}
      <div className="profile-content-grid">
        <div className="profile-main-col">
          {/* Editable basic details form */}
          {editingInfo && (
            <form className="jdp-card profile-edit-card" onSubmit={handleSaveInfo}>
              <div className="profile-section-head">
                <h2>Edit Personal Details</h2>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Cancel editing"
                  onClick={() => setEditingInfo(false)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="form-grid" style={{ marginTop: 14 }}>
                <div className="form-field">
                  <label htmlFor="prof-name">Full name *</label>
                  <input
                    id="prof-name"
                    type="text"
                    value={infoDraft.fullName}
                    onChange={(e) => setInfoDraft({ ...infoDraft, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="prof-avail">Availability</label>
                  <select
                    id="prof-avail"
                    value={infoDraft.availability}
                    onChange={(e) =>
                      setInfoDraft({
                        ...infoDraft,
                        availability: e.target.value as SeekerProfile['availability'],
                      })
                    }
                  >
                    <option value="Open to Work">Open to Work</option>
                    <option value="Actively Interviewing">Actively Interviewing</option>
                    <option value="Casual Exploring">Casual Exploring</option>
                  </select>
                </div>
              </div>

              <div className="form-field" style={{ marginTop: 12 }}>
                <label htmlFor="prof-headline">Professional headline *</label>
                <input
                  id="prof-headline"
                  type="text"
                  value={infoDraft.headline}
                  onChange={(e) => setInfoDraft({ ...infoDraft, headline: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid" style={{ marginTop: 12 }}>
                <div className="form-field">
                  <label htmlFor="prof-location">Location</label>
                  <input
                    id="prof-location"
                    type="text"
                    value={infoDraft.location}
                    onChange={(e) => setInfoDraft({ ...infoDraft, location: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="prof-phone">Phone</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={infoDraft.phone}
                    onChange={(e) => setInfoDraft({ ...infoDraft, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid" style={{ marginTop: 12 }}>
                <div className="form-field">
                  <label htmlFor="prof-email">Email</label>
                  <input
                    id="prof-email"
                    type="email"
                    value={infoDraft.email}
                    onChange={(e) => setInfoDraft({ ...infoDraft, email: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="prof-linkedin">LinkedIn URL</label>
                  <input
                    id="prof-linkedin"
                    type="url"
                    value={infoDraft.linkedinUrl}
                    onChange={(e) => setInfoDraft({ ...infoDraft, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginTop: 12 }}>
                <label htmlFor="prof-portfolio">Portfolio / GitHub URL</label>
                <input
                  id="prof-portfolio"
                  type="url"
                  value={infoDraft.portfolioUrl}
                  onChange={(e) => setInfoDraft({ ...infoDraft, portfolioUrl: e.target.value })}
                  placeholder="https://yourportfolio.com"
                />
              </div>

              <div className="form-field" style={{ marginTop: 12 }}>
                <label htmlFor="prof-bio">About / Professional Summary</label>
                <textarea
                  id="prof-bio"
                  value={infoDraft.bio}
                  onChange={(e) => setInfoDraft({ ...infoDraft, bio: e.target.value })}
                  placeholder="Summarize your impact, strengths, and ideal next role..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingInfo(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Save size={14} /> Save Changes
                </button>
              </div>
            </form>
          )}

          {/* About section */}
          <section className="jdp-card">
            <div className="profile-section-head">
              <h2>About</h2>
              <button type="button" className="forgot-link-btn" onClick={handleStartEditInfo}>
                Edit
              </button>
            </div>
            <p className="jdp-prose">
              {profile.bio || 'Add a concise professional summary to help recruiters understand your strengths and goals.'}
            </p>
          </section>

          {/* Work Experience */}
          <section className="jdp-card">
            <div className="profile-section-head">
              <div className="profile-head-title">
                <Briefcase size={18} style={{ color: 'var(--blue-700)' }} />
                <h2>Work Experience</h2>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setShowExpForm((prev) => !prev)}
              >
                <Plus size={14} /> Add Role
              </button>
            </div>

            {showExpForm && (
              <form className="profile-inline-form" onSubmit={handleAddExperience}>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="exp-role">Job title *</label>
                    <input
                      id="exp-role"
                      type="text"
                      value={expRole}
                      onChange={(e) => setExpRole(e.target.value)}
                      placeholder="e.g. Software Engineer"
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="exp-company">Company *</label>
                    <input
                      id="exp-company"
                      type="text"
                      value={expCompany}
                      onChange={(e) => setExpCompany(e.target.value)}
                      placeholder="e.g. Meridian Cloud"
                      required
                    />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="exp-location">Location</label>
                    <input
                      id="exp-location"
                      type="text"
                      value={expLocation}
                      onChange={(e) => setExpLocation(e.target.value)}
                      placeholder="Remote or City, State"
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="exp-period">Date range</label>
                    <input
                      id="exp-period"
                      type="text"
                      value={expPeriod}
                      onChange={(e) => setExpPeriod(e.target.value)}
                      placeholder="e.g. Jan 2023 – Present"
                    />
                  </div>
                </div>
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={expCurrent}
                    onChange={(e) => setExpCurrent(e.target.checked)}
                  />
                  <span>I currently work here</span>
                </label>
                <div className="form-field">
                  <label htmlFor="exp-summary">Key achievements &amp; responsibilities</label>
                  <textarea
                    id="exp-summary"
                    value={expSummary}
                    onChange={(e) => setExpSummary(e.target.value)}
                    placeholder="Highlight measurable results, technologies, or leadership impact..."
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowExpForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save Experience
                  </button>
                </div>
              </form>
            )}

            {profile.experience.length === 0 ? (
              <p className="profile-empty-hint">
                No work experience added yet. Click <strong>Add Role</strong> to showcase your career history.
              </p>
            ) : (
              <div className="profile-timeline">
                {profile.experience.map((item) => (
                  <div key={item.id} className="timeline-item">
                    <div className="timeline-dot" aria-hidden="true" />
                    <div className="timeline-content">
                      <div className="timeline-top">
                        <div>
                          <h3>{item.role}</h3>
                          <span className="timeline-sub">
                            {item.company} · {item.location}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="badge badge-blue tabular">{item.period}</span>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Delete ${item.role}`}
                            onClick={() => handleDeleteExperience(item.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      {item.summary && <p className="timeline-desc">{item.summary}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Education */}
          <section className="jdp-card">
            <div className="profile-section-head">
              <div className="profile-head-title">
                <GraduationCap size={19} style={{ color: 'var(--blue-700)' }} />
                <h2>Education</h2>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setShowEduForm((prev) => !prev)}
              >
                <Plus size={14} /> Add Education
              </button>
            </div>

            {showEduForm && (
              <form className="profile-inline-form" onSubmit={handleAddEducation}>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="edu-degree">Degree / Certification *</label>
                    <input
                      id="edu-degree"
                      type="text"
                      value={eduDegree}
                      onChange={(e) => setEduDegree(e.target.value)}
                      placeholder="e.g. B.Sc. Computer Science"
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="edu-inst">University / Institution *</label>
                    <input
                      id="edu-inst"
                      type="text"
                      value={eduInstitution}
                      onChange={(e) => setEduInstitution(e.target.value)}
                      placeholder="e.g. State University"
                      required
                    />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="edu-field">Major / Specialization</label>
                    <input
                      id="edu-field"
                      type="text"
                      value={eduField}
                      onChange={(e) => setEduField(e.target.value)}
                      placeholder="e.g. Information Technology"
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="edu-period">Years attended</label>
                    <input
                      id="edu-period"
                      type="text"
                      value={eduPeriod}
                      onChange={(e) => setEduPeriod(e.target.value)}
                      placeholder="e.g. 2021 – 2024"
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="edu-highlights">GPA, honors, or activities</label>
                  <input
                    id="edu-highlights"
                    type="text"
                    value={eduHighlights}
                    onChange={(e) => setEduHighlights(e.target.value)}
                    placeholder="e.g. First Class with Distinction · Coding Club Lead"
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowEduForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save Education
                  </button>
                </div>
              </form>
            )}

            {profile.education.length === 0 ? (
              <p className="profile-empty-hint">
                No education added yet. Click <strong>Add Education</strong> to include degrees and certifications.
              </p>
            ) : (
              <div className="profile-timeline">
                {profile.education.map((edu) => (
                  <div key={edu.id} className="timeline-item">
                    <div className="timeline-dot edu" aria-hidden="true" />
                    <div className="timeline-content">
                      <div className="timeline-top">
                        <div>
                          <h3>{edu.degree}</h3>
                          <span className="timeline-sub">
                            {edu.institution}
                            {edu.field ? ` · ${edu.field}` : ''}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="badge badge-blue tabular">{edu.period}</span>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Delete ${edu.degree}`}
                            onClick={() => handleDeleteEducation(edu.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      {edu.highlights && <p className="timeline-desc">{edu.highlights}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right sticky sidebar: Completion, Skills, Resume */}
        <aside className="jdp-sidebar">
          <div className="jdp-side-card">
            <div className="dash-side-head">
              <h3 style={{ marginBottom: 0 }}>Profile Strength</h3>
              <span className="badge badge-blue tabular">{completion}%</span>
            </div>
            <div className="dash-mini-progress" style={{ marginTop: 10 }}>
              <div
                className="dash-mini-progress-fill"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 10 }}>
              Profiles with photo, skills, resume, and experience receive stronger JOBORA match rankings.
            </p>
            {!verified && (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ width: '100%', marginTop: 12 }}
                onClick={onOpenOtp}
              >
                <ShieldCheck size={14} /> Verify Account with OTP
              </button>
            )}
          </div>

          {/* Skills editor card */}
          <div className="jdp-side-card">
            <div className="profile-head-title" style={{ marginBottom: 12 }}>
              <Sparkles size={17} style={{ color: 'var(--blue-700)' }} />
              <h3 style={{ marginBottom: 0 }}>Skills</h3>
            </div>

            <form
              className="skill-add-row"
              onSubmit={(e) => {
                e.preventDefault();
                handleAddSkill(skillInput);
              }}
            >
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add a skill…"
                aria-label="Add a skill"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Add
              </button>
            </form>

            <div className="profile-skills-wrap">
              {profile.skills.length === 0 ? (
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  No skills added yet.
                </span>
              ) : (
                profile.skills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    className="profile-skill-chip"
                    onClick={() => handleRemoveSkill(skill)}
                    title={`Remove ${skill}`}
                  >
                    <span>{skill}</span>
                    <X size={12} />
                  </button>
                ))
              )}
            </div>

            {availableSuggestions.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                  Suggested
                </span>
                <div className="chip-grid" style={{ marginTop: 7 }}>
                  {availableSuggestions.slice(0, 6).map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      className="filter-chip"
                      onClick={() => handleAddSkill(sug)}
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Resume shortcut card */}
          <div className="jdp-side-card">
            <div className="profile-head-title" style={{ marginBottom: 10 }}>
              <FileText size={17} style={{ color: 'var(--blue-700)' }} />
              <h3 style={{ marginBottom: 0 }}>Resume / CV</h3>
            </div>
            {savedResume ? (
              <>
                <div className="resume-attached-card" style={{ marginBottom: 10 }}>
                  <div className="resume-file-badge">{savedResume.extension}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong className="resume-file-name">{savedResume.name}</strong>
                    <span className="resume-file-meta">{savedResume.sizeLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove resume"
                    onClick={onRemoveResume}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="resume-action-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={onPreviewResume}
                  >
                    <Eye size={14} /> Preview
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const ok = downloadResume(savedResume);
                      if (!ok) {
                        setResumeError(
                          'File bytes exceed 1.5 MB local cache — replace with a smaller file to download.'
                        );
                      } else {
                        setResumeError('');
                      }
                    }}
                  >
                    <Download size={14} /> Download
                  </button>
                </div>
              </>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                Attach your default resume for one-click applications.
              </p>
            )}
            <label
              htmlFor="profile-resume-upload"
              className="btn btn-soft btn-sm"
              style={{ width: '100%', cursor: 'pointer', marginTop: savedResume ? 8 : 0 }}
            >
              <FileUp size={14} /> {savedResume ? 'Replace Resume' : 'Upload Resume'}
              <input
                id="profile-resume-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const err = validateResumeFile(file);
                  if (err) {
                    setResumeError(err);
                    return;
                  }
                  setResumeError('');
                  void createStoredResumeAsync(file)
                    .then(({ resume }) => onUploadResume(resume))
                    .catch(() => setResumeError('Could not read the selected file.'));
                  e.target.value = '';
                }}
              />
            </label>
            {resumeError && <p className="form-error" style={{ marginTop: 6 }}>{resumeError}</p>}
            {savedResume && (
              <span className="meta-item" style={{ fontSize: 12, color: 'var(--emerald-700)', marginTop: 8 }}>
                <CheckCircle2 size={13} /> Ready for quick apply
              </span>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
