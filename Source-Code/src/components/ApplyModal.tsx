import { useState, type DragEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FileUp,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type { Application, Company, Job, StoredResume } from '../types/job';
import type { AuthUser } from './AuthModal';
import { createStoredResumeAsync, validateResumeFile } from '../utils/resume';

interface ApplyModalProps {
  job: Job;
  company: Company;
  user: AuthUser | null;
  savedResume: StoredResume | null;
  onSaveDefaultResume: (resume: StoredResume) => void;
  onClose: () => void;
  onSubmit: (application: Omit<Application, 'id' | 'appliedAt' | 'status'>) => void;
}

export function ApplyModal({
  job,
  company,
  user,
  savedResume,
  onSaveDefaultResume,
  onClose,
  onSubmit,
}: ApplyModalProps) {
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [resumeChoice, setResumeChoice] = useState<'saved' | 'upload'>(
    savedResume ? 'saved' : 'upload'
  );
  const [uploadedResume, setUploadedResume] = useState<StoredResume | null>(null);
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submittedResumeName, setSubmittedResumeName] = useState('');

  const activeResume = resumeChoice === 'saved' ? savedResume : uploadedResume;

  const processFile = async (file: File) => {
    const validationError = validateResumeFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      const { resume: stored } = await createStoredResumeAsync(file);
      setUploadedResume(stored);
      setResumeChoice('upload');
      setError('');
    } catch {
      setError('Could not read the selected file. Please try again.');
    }
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setError('Please enter your full name and email address.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!activeResume) {
      setError('Please attach or select a resume (PDF, DOC, or DOCX) to apply.');
      return;
    }

    if (resumeChoice === 'upload' && uploadedResume && saveAsDefault) {
      onSaveDefaultResume(uploadedResume);
    }

    setError('');
    setSubmittedResumeName(activeResume.name);
    onSubmit({
      jobId: job.id,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      portfolioUrl: portfolioUrl.trim(),
      resumeName: activeResume.name,
      resumeSizeLabel: activeResume.sizeLabel,
      coverNote: coverNote.trim(),
    });
    setSubmitted(true);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        {submitted ? (
          <div className="success-state">
            <div className="success-circle">
              <CheckCircle2 size={30} />
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
              Application submitted
            </h3>
            <p
              style={{
                fontSize: 14.5,
                color: 'var(--text-secondary)',
                maxWidth: 420,
                margin: '0 auto 16px',
              }}
            >
              Your application for <strong>{job.title}</strong> at{' '}
              <strong>{company.name}</strong> has been saved to your Applications tracker.
            </p>
            <div className="resume-sent-chip">
              <FileText size={15} />
              <span>Attached: {submittedResumeName}</span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ marginTop: 22 }}
              onClick={onClose}
            >
              Back to Jobs
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-header">
              <div>
                <h3 id="apply-modal-title">Apply for {job.title}</h3>
                <p className="modal-subtitle">
                  {company.name} · {job.workMode} · {job.location}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close application dialog"
                onClick={onClose}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="apply-name">Full name *</label>
                  <input
                    id="apply-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="apply-email">Email address *</label>
                  <input
                    id="apply-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    required
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="apply-phone">Phone number</label>
                  <input
                    id="apply-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="apply-portfolio">LinkedIn or Portfolio URL</label>
                  <input
                    id="apply-portfolio"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
              </div>

              {/* Resume Upload & Selection */}
              <div className="form-field">
                <label>Resume / CV *</label>

                {savedResume && (
                  <div className="resume-choice-group">
                    <label
                      className={`resume-choice-card ${resumeChoice === 'saved' ? 'active' : ''}`}
                    >
                      <input
                        type="radio"
                        name="resume-source"
                        checked={resumeChoice === 'saved'}
                        onChange={() => {
                          setResumeChoice('saved');
                          setError('');
                        }}
                      />
                      <div className="resume-file-badge">{savedResume.extension}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong className="resume-file-name">{savedResume.name}</strong>
                        <span className="resume-file-meta">
                          Saved default · {savedResume.sizeLabel} · Uploaded {savedResume.uploadedAt}
                        </span>
                      </div>
                    </label>

                    <label
                      className={`resume-choice-card ${resumeChoice === 'upload' ? 'active' : ''}`}
                    >
                      <input
                        type="radio"
                        name="resume-source"
                        checked={resumeChoice === 'upload'}
                        onChange={() => {
                          setResumeChoice('upload');
                          setError('');
                        }}
                      />
                      <FileUp size={18} style={{ color: 'var(--blue-700)', flexShrink: 0 }} />
                      <div>
                        <strong className="resume-file-name">Upload a different resume</strong>
                        <span className="resume-file-meta">Attach a tailored PDF, DOC, or DOCX</span>
                      </div>
                    </label>
                  </div>
                )}

                {(resumeChoice === 'upload' || !savedResume) && (
                  <>
                    {uploadedResume ? (
                      <div className="resume-attached-card">
                        <div className="resume-file-badge">{uploadedResume.extension}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong className="resume-file-name">{uploadedResume.name}</strong>
                          <span className="resume-file-meta">
                            Ready to attach · {uploadedResume.sizeLabel}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Remove uploaded resume"
                          onClick={() => setUploadedResume(null)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ) : (
                      <label
                        htmlFor="apply-resume"
                        className={`file-drop resume-dropzone ${isDragging ? 'dragging' : ''}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                      >
                        <div className="resume-drop-icon">
                          <FileUp size={22} />
                        </div>
                        <div className="resume-drop-text">
                          <strong>Drag &amp; drop your resume here</strong>
                          <span>or click to browse · PDF, DOC, DOCX (max 5 MB)</span>
                        </div>
                        <span className="btn btn-soft btn-sm">Browse File</span>
                        <input
                          id="apply-resume"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) processFile(file);
                          }}
                        />
                      </label>
                    )}

                    {uploadedResume && (
                      <label className="filter-checkbox" style={{ marginTop: 4 }}>
                        <input
                          type="checkbox"
                          checked={saveAsDefault}
                          onChange={(e) => setSaveAsDefault(e.target.checked)}
                        />
                        <span>Save as my default resume for future quick applications</span>
                      </label>
                    )}
                  </>
                )}

                <span className="resume-demo-hint">
                  Local demo: resume metadata is validated and saved in your browser; files are not uploaded to an external server.
                </span>
              </div>

              <div className="form-field">
                <label htmlFor="apply-note">Why are you a strong fit?</label>
                <textarea
                  id="apply-note"
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share a concise highlight of your relevant experience or a recent project..."
                />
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
              <button type="submit" className="btn btn-primary">
                <Send size={15} /> Submit Application
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
