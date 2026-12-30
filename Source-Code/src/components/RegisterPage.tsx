import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileUp,
  Globe,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import type { ExperienceLevel, UserMode, WorkMode } from '../types/job';
import type { AuthUser } from './AuthModal';
import { BrandLogo } from './Navbar';

interface RegisterPageProps {
  initialType?: UserMode;
  onBack: () => void;
  onSwitchToLogin: () => void;
  onSuccess: (user: AuthUser) => void;
}

const INDUSTRIES = [
  'Cloud Infrastructure',
  'Fintech & Payments',
  'Healthcare Technology',
  'Software & Design',
  'Data & AI',
  'Supply Chain & Logistics',
  'E-Commerce & Retail',
  'Education Technology',
  'Other',
];

const COMPANY_SIZES = ['1–50 employees', '51–250 employees', '251–1,000 employees', '1,000+ employees'];

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  tone: 'weak' | 'fair' | 'good' | 'strong';
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: Math.max(score, password ? 1 : 0), label: 'Weak', tone: 'weak' };
  if (score === 2) return { score, label: 'Fair', tone: 'fair' };
  if (score === 3) return { score, label: 'Good', tone: 'good' };
  return { score, label: 'Strong', tone: 'strong' };
}

export function RegisterPage({
  initialType = 'candidate',
  onBack,
  onSwitchToLogin,
  onSuccess,
}: RegisterPageProps) {
  const [accountType, setAccountType] = useState<UserMode>(initialType);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Job Seeker form state
  const [seekerName, setSeekerName] = useState('');
  const [seekerEmail, setSeekerEmail] = useState('');
  const [seekerPhone, setSeekerPhone] = useState('');
  const [seekerLocation, setSeekerLocation] = useState('');
  const [headline, setHeadline] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Mid-level');
  const [workMode, setWorkMode] = useState<WorkMode>('Remote');
  const [skillsText, setSkillsText] = useState('');
  const [resumeName, setResumeName] = useState('');
  const [seekerPassword, setSeekerPassword] = useState('');
  const [seekerConfirm, setSeekerConfirm] = useState('');

  // Job Employer form state
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [companySize, setCompanySize] = useState(COMPANY_SIZES[1]);
  const [headquarters, setHeadquarters] = useState('');
  const [website, setWebsite] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [employerEmail, setEmployerEmail] = useState('');
  const [employerPhone, setEmployerPhone] = useState('');
  const [employerPassword, setEmployerPassword] = useState('');
  const [employerConfirm, setEmployerConfirm] = useState('');
  const [authorizedHire, setAuthorizedHire] = useState(false);

  const parsedSkills = useMemo(
    () =>
      skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8),
    [skillsText]
  );

  const activePassword = accountType === 'candidate' ? seekerPassword : employerPassword;
  const strength = useMemo(() => getPasswordStrength(activePassword), [activePassword]);

  const handleSwitchType = (nextType: UserMode) => {
    setAccountType(nextType);
    setError('');
  };

  const handleSeekerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (seekerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(seekerEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!headline.trim()) {
      setError('Please add your professional headline or target role.');
      return;
    }
    if (seekerPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (seekerPassword !== seekerConfirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setError('Please agree to the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setError('');
    onSuccess({
      name: seekerName.trim(),
      email: seekerEmail.trim(),
      role: 'candidate',
      phone: seekerPhone.trim() || undefined,
      location: seekerLocation.trim() || undefined,
      headline: headline.trim(),
      experienceLevel,
      workMode,
      skills: parsedSkills.length > 0 ? parsedSkills : undefined,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  };

  const handleEmployerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (companyName.trim().length < 2) {
      setError('Please enter your company name.');
      return;
    }
    if (recruiterName.trim().length < 2) {
      setError('Please enter the primary recruiter’s full name.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(employerEmail.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (employerPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (employerPassword !== employerConfirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!authorizedHire) {
      setError('Please confirm that you are authorized to post roles for this organization.');
      return;
    }
    if (!termsAccepted) {
      setError('Please agree to the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setError('');
    onSuccess({
      name: recruiterName.trim(),
      email: employerEmail.trim(),
      role: 'recruiter',
      companyName: companyName.trim(),
      industry,
      companySize,
      location: headquarters.trim() || undefined,
      website: website.trim() || undefined,
      jobTitle: jobTitle.trim() || 'Hiring Manager',
      phone: employerPhone.trim() || undefined,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  };

  return (
    <div className="login-page register-page">
      {/* Left deep sapphire contextual panel */}
      <aside className="login-brand-panel" aria-label="JOBORA registration benefits">
        <div className="login-panel-grid" aria-hidden="true" />
        <div className="login-panel-orb" aria-hidden="true" />

        <div className="login-panel-top">
          <button type="button" className="login-back-link" onClick={onBack}>
            <ArrowLeft size={16} /> Back to Welcome
          </button>

          <div className="brand" style={{ marginTop: 32 }}>
            <BrandLogo />
            <span className="brand-text">
              <span className="brand-name" style={{ color: '#FFFFFF' }}>
                JOB<span style={{ color: '#60A5FA' }}>ORA</span>
              </span>
              <span className="brand-tag" style={{ color: '#93C5FD' }}>
                Talent Network
              </span>
            </span>
          </div>

          <h1 className="login-panel-title">
            {accountType === 'candidate'
              ? 'Build a profile that opens doors.'
              : 'Hire vetted talent with confidence.'}
          </h1>
          <p className="login-panel-subtitle">
            {accountType === 'candidate'
              ? 'Join thousands of professionals discovering verified roles with transparent compensation bands.'
              : 'Create your employer profile to publish roles immediately and connect with qualified candidates.'}
          </p>
        </div>

        <div className="login-security-list">
          {accountType === 'candidate' ? (
            <>
              <div className="login-security-item">
                <div className="login-security-icon">
                  <Sparkles size={18} />
                </div>
                <div>
                  <strong>Curated role matching</strong>
                  <span>Highlight your skills and preferred work mode once.</span>
                </div>
              </div>
              <div className="login-security-item">
                <div className="login-security-icon">
                  <UserCheck size={18} />
                </div>
                <div>
                  <strong>Direct employer visibility</strong>
                  <span>Apply straight to verified teams with clear pay ranges.</span>
                </div>
              </div>
              <div className="login-security-item">
                <div className="login-security-icon">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <strong>Private & local demo session</strong>
                  <span>Passwords are never saved to browser storage.</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="login-security-item">
                <div className="login-security-icon">
                  <Building2 size={18} />
                </div>
                <div>
                  <strong>Instant job publishing</strong>
                  <span>Launch live listings with transparent salary bands in minutes.</span>
                </div>
              </div>
              <div className="login-security-item">
                <div className="login-security-icon">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <strong>Verified employer badge</strong>
                  <span>Stand out with clear company details and role ownership.</span>
                </div>
              </div>
              <div className="login-security-item">
                <div className="login-security-icon">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <strong>Dedicated recruiter console</strong>
                  <span>Switch seamlessly into employer mode once registered.</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="login-panel-footer">
          © 2026 JOBORA · Verified Global Talent Network
        </div>
      </aside>

      {/* Right crisp white dual registration workspace */}
      <main className="register-form-side">
        <div className="login-mobile-bar" style={{ maxWidth: 660 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowLeft size={15} /> Back
          </button>
          <span className="brand-name" style={{ fontSize: 18 }}>
            JOB<span>ORA</span>
          </span>
        </div>

        <div className="register-card">
          <div className="register-card-top">
            <div className="login-card-badge">
              {accountType === 'candidate' ? <Briefcase size={14} /> : <Building2 size={14} />}
              <span>
                {accountType === 'candidate'
                  ? 'Job Seeker Registration'
                  : 'Employer Registration'}
              </span>
            </div>
            <h2 className="login-card-title">Create your JOBORA account</h2>
            <p className="login-card-subtitle" style={{ marginBottom: 18 }}>
              Choose your account type to open the tailored registration form.
            </p>

            {/* Clear separate role switcher cards */}
            <div
              className="account-type-grid"
              role="tablist"
              aria-label="Choose registration type"
            >
              <button
                type="button"
                role="tab"
                aria-selected={accountType === 'candidate'}
                className={`account-type-card ${accountType === 'candidate' ? 'active' : ''}`}
                onClick={() => handleSwitchType('candidate')}
              >
                <div className="account-type-icon">
                  <User size={20} />
                </div>
                <div>
                  <strong>Job Seeker</strong>
                  <span>Find roles & track applications</span>
                </div>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={accountType === 'recruiter'}
                className={`account-type-card ${accountType === 'recruiter' ? 'active' : ''}`}
                onClick={() => handleSwitchType('recruiter')}
              >
                <div className="account-type-icon">
                  <Building2 size={20} />
                </div>
                <div>
                  <strong>Job Employer</strong>
                  <span>Post jobs & hire vetted talent</span>
                </div>
              </button>
            </div>
          </div>

          {accountType === 'candidate' ? (
            <form className="register-form" onSubmit={handleSeekerSubmit} noValidate>
              <div className="form-section-label">Personal Information</div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="seeker-name">Full name *</label>
                  <div className="input-with-icon">
                    <User size={16} className="field-icon" />
                    <input
                      id="seeker-name"
                      type="text"
                      value={seekerName}
                      onChange={(e) => setSeekerName(e.target.value)}
                      placeholder="Alex Morgan"
                      required
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="seeker-email">Email address *</label>
                  <div className="input-with-icon">
                    <Mail size={16} className="field-icon" />
                    <input
                      id="seeker-email"
                      type="email"
                      value={seekerEmail}
                      onChange={(e) => setSeekerEmail(e.target.value)}
                      placeholder="alex@example.com"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="seeker-phone">Phone number</label>
                  <div className="input-with-icon">
                    <Phone size={16} className="field-icon" />
                    <input
                      id="seeker-phone"
                      type="tel"
                      value={seekerPhone}
                      onChange={(e) => setSeekerPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="seeker-location">Current location</label>
                  <div className="input-with-icon">
                    <MapPin size={16} className="field-icon" />
                    <input
                      id="seeker-location"
                      type="text"
                      value={seekerLocation}
                      onChange={(e) => setSeekerLocation(e.target.value)}
                      placeholder="Austin, TX or Remote"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section-label">Career Profile</div>
              <div className="form-field">
                <label htmlFor="seeker-headline">Target role / Professional headline *</label>
                <div className="input-with-icon">
                  <Briefcase size={16} className="field-icon" />
                  <input
                    id="seeker-headline"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer · React & TypeScript"
                    required
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="seeker-level">Experience level</label>
                  <select
                    id="seeker-level"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                  >
                    <option value="Entry">Entry (0–2 yrs)</option>
                    <option value="Mid-level">Mid-level (2–5 yrs)</option>
                    <option value="Senior">Senior (5–8 yrs)</option>
                    <option value="Lead">Lead / Staff (8+ yrs)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="seeker-mode">Preferred work mode</label>
                  <select
                    id="seeker-mode"
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="seeker-skills">Top skills (comma-separated)</label>
                <input
                  id="seeker-skills"
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="React, TypeScript, Figma, Node.js"
                />
                {parsedSkills.length > 0 && (
                  <div className="job-tags-row" style={{ marginTop: 6 }}>
                    {parsedSkills.map((skill) => (
                      <span key={skill} className="badge badge-blue">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="seeker-resume">Resume / CV (optional)</label>
                <label htmlFor="seeker-resume" className="file-drop">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FileUp size={18} style={{ color: 'var(--blue-700)' }} />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--navy-900)' }}>
                        {resumeName || 'Attach your resume (PDF, DOCX)'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Captured locally as a filename preview in this demo
                      </div>
                    </div>
                  </div>
                  <span className="btn btn-soft btn-sm">Browse</span>
                  <input
                    id="seeker-resume"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setResumeName(file.name);
                    }}
                  />
                </label>
              </div>

              <div className="form-section-label">Account Security</div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="seeker-password">Password *</label>
                  <div className="input-with-icon">
                    <Lock size={16} className="field-icon" />
                    <input
                      id="seeker-password"
                      type={showPassword ? 'text' : 'password'}
                      value={seekerPassword}
                      onChange={(e) => setSeekerPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="seeker-confirm">Confirm password *</label>
                  <div className="input-with-icon">
                    <Lock size={16} className="field-icon" />
                    <input
                      id="seeker-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={seekerConfirm}
                      onChange={(e) => setSeekerConfirm(e.target.value)}
                      placeholder="Re-enter password"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>

              {seekerPassword && (
                <div className="strength-meter">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        className={`strength-bar ${strength.score >= level ? strength.tone : ''}`}
                      />
                    ))}
                  </div>
                  <span className={`strength-label ${strength.tone}`}>
                    {strength.label}
                  </span>
                </div>
              )}

              <label className="filter-checkbox" style={{ marginTop: 2 }}>
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <span>I agree to JOBORA’s Terms of Service and Privacy Policy.</span>
              </label>

              {error && (
                <div className="login-error-box" role="alert">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg login-submit-btn">
                Create Job Seeker Account
              </button>
            </form>
          ) : (
            <form className="register-form" onSubmit={handleEmployerSubmit} noValidate>
              <div className="form-section-label">Company Details</div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="emp-company">Company name *</label>
                  <div className="input-with-icon">
                    <Building2 size={16} className="field-icon" />
                    <input
                      id="emp-company"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Horizon Cloud Inc."
                      required
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="emp-industry">Industry</label>
                  <select
                    id="emp-industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  >
                    {INDUSTRIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="emp-size">Company size</label>
                  <select
                    id="emp-size"
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                  >
                    {COMPANY_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="emp-hq">Headquarters</label>
                  <div className="input-with-icon">
                    <MapPin size={16} className="field-icon" />
                    <input
                      id="emp-hq"
                      type="text"
                      value={headquarters}
                      onChange={(e) => setHeadquarters(e.target.value)}
                      placeholder="San Francisco, CA"
                    />
                  </div>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="emp-website">Company website</label>
                <div className="input-with-icon">
                  <Globe size={16} className="field-icon" />
                  <input
                    id="emp-website"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://yourcompany.com"
                  />
                </div>
              </div>

              <div className="form-section-label">Primary Recruiter Contact</div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="emp-name">Recruiter full name *</label>
                  <div className="input-with-icon">
                    <User size={16} className="field-icon" />
                    <input
                      id="emp-name"
                      type="text"
                      value={recruiterName}
                      onChange={(e) => setRecruiterName(e.target.value)}
                      placeholder="Taylor Reed"
                      required
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="emp-title">Role / Title</label>
                  <div className="input-with-icon">
                    <Briefcase size={16} className="field-icon" />
                    <input
                      id="emp-title"
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Head of Talent Acquisition"
                    />
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="emp-email">Work email address *</label>
                  <div className="input-with-icon">
                    <Mail size={16} className="field-icon" />
                    <input
                      id="emp-email"
                      type="email"
                      value={employerEmail}
                      onChange={(e) => setEmployerEmail(e.target.value)}
                      placeholder="talent@company.com"
                      required
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="emp-phone">Business phone</label>
                  <div className="input-with-icon">
                    <Phone size={16} className="field-icon" />
                    <input
                      id="emp-phone"
                      type="tel"
                      value={employerPhone}
                      onChange={(e) => setEmployerPhone(e.target.value)}
                      placeholder="+1 (555) 987-6543"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section-label">Account Security</div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="emp-password">Password *</label>
                  <div className="input-with-icon">
                    <Lock size={16} className="field-icon" />
                    <input
                      id="emp-password"
                      type={showPassword ? 'text' : 'password'}
                      value={employerPassword}
                      onChange={(e) => setEmployerPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="emp-confirm">Confirm password *</label>
                  <div className="input-with-icon">
                    <Lock size={16} className="field-icon" />
                    <input
                      id="emp-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={employerConfirm}
                      onChange={(e) => setEmployerConfirm(e.target.value)}
                      placeholder="Re-enter password"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>

              {employerPassword && (
                <div className="strength-meter">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        className={`strength-bar ${strength.score >= level ? strength.tone : ''}`}
                      />
                    ))}
                  </div>
                  <span className={`strength-label ${strength.tone}`}>
                    {strength.label}
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={authorizedHire}
                    onChange={(e) => setAuthorizedHire(e.target.checked)}
                  />
                  <span>I am authorized to post jobs and hire on behalf of this organization.</span>
                </label>
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                  />
                  <span>I agree to JOBORA’s Terms of Service and Privacy Policy.</span>
                </label>
              </div>

              {error && (
                <div className="login-error-box" role="alert">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg login-submit-btn">
                Create Employer Account
              </button>
            </form>
          )}

          <div className="login-card-footer">
            <span>Already have a JOBORA account?</span>
            <button type="button" className="login-inline-link" onClick={onSwitchToLogin}>
              Log In
            </button>
          </div>

          <p className="auth-demo-note" style={{ marginTop: 16 }}>
            Local demo mode: profile details are saved in your browser so you can test both
            workspaces. Passwords are never stored or transmitted.
          </p>
        </div>
      </main>
    </div>
  );
}
