import { useState, type FormEvent } from 'react';
import { CheckCircle2, FileUp, Send, X } from 'lucide-react';
import type { Application, Company, Job } from '../types/job';

interface ApplyModalProps {
  job: Job;
  company: Company;
  onClose: () => void;
  onSubmit: (application: Omit<Application, 'id' | 'appliedAt' | 'status'>) => void;
}

export function ApplyModal({ job, company, onClose, onSubmit }: ApplyModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [resumeName, setResumeName] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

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
    setError('');
    onSubmit({
      jobId: job.id,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      portfolioUrl: portfolioUrl.trim(),
      resumeName: resumeName || 'No resume attached',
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
            <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', maxWidth: 400, margin: '0 auto 24px' }}>
              Your application for <strong>{job.title}</strong> at{' '}
              <strong>{company.name}</strong> has been saved to your Applications tracker.
            </p>
            <button type="button" className="btn btn-primary btn-lg" onClick={onClose}>
              Back to Jobs
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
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

              <div className="form-field">
                <label htmlFor="apply-resume">Resume / CV (PDF, DOCX)</label>
                <label htmlFor="apply-resume" className="file-drop">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FileUp size={18} style={{ color: 'var(--blue-700)' }} />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--navy-900)' }}>
                        {resumeName || 'Choose a resume file'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Stored locally as a filename preview in this demo
                      </div>
                    </div>
                  </div>
                  <span className="btn btn-soft btn-sm">Browse</span>
                  <input
                    id="apply-resume"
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

              <div className="form-field">
                <label htmlFor="apply-note">Why are you a strong fit?</label>
                <textarea
                  id="apply-note"
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share a concise highlight of your relevant experience or a recent project..."
                />
              </div>

              {error && <p className="form-error">{error}</p>}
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
