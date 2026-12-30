import { useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Save,
  Sparkles,
  User,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { formatSalaryRange } from '../data/jobs';
import type {
  Application,
  ApplicationStatus,
  Company,
  InterviewSchedule,
  Job,
  SeekerProfile,
  StoredResume,
} from '../types/job';
import {
  getStatusBadgeClass,
  getStatusDescription,
} from '../utils/applicationStatus';
import { formatInterviewDate, formatInterviewTime, getInterviewStatusClass } from '../utils/interview';
import { downloadResume, getFileExtension } from '../utils/resume';

interface CandidateDetailModalProps {
  application: Application;
  job: Job | undefined;
  company: Company | undefined;
  seekerProfile: SeekerProfile;
  savedResume: StoredResume | null;
  scheduledInterview?: InterviewSchedule | null;
  initialTab?: 'profile' | 'resume' | 'application';
  onClose: () => void;
  onUpdateStatus: (applicationId: string, status: ApplicationStatus) => void;
  onSaveRecruiterNote: (applicationId: string, note: string) => void;
  onOpenSchedule: () => void;
  onMessageCandidate: () => void;
  onToast: (msg: string) => void;
}

type ModalTab = 'profile' | 'resume' | 'application';

export function CandidateDetailModal({
  application,
  job,
  company,
  seekerProfile,
  savedResume,
  scheduledInterview,
  initialTab = 'profile',
  onClose,
  onUpdateStatus,
  onSaveRecruiterNote,
  onOpenSchedule,
  onMessageCandidate,
  onToast,
}: CandidateDetailModalProps) {
  const [tab, setTab] = useState<ModalTab>(initialTab);
  const [noteDraft, setNoteDraft] = useState(application.recruiterNote ?? '');
  const [noteSaved, setNoteSaved] = useState(false);

  const initials = application.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const matchesLocalProfile =
    application.email.toLowerCase() === seekerProfile.email.toLowerCase() ||
    application.fullName.toLowerCase() === seekerProfile.fullName.toLowerCase();

  // Build candidate profile view from local seekerProfile when matched, or sensible fallback from application
  const candidateHeadline = matchesLocalProfile
    ? seekerProfile.headline
    : `${job?.title ?? 'Experienced Professional'} Candidate`;
  const candidateLocation = matchesLocalProfile
    ? seekerProfile.location
    : job?.location ?? 'Remote';
  const candidateBio = matchesLocalProfile
    ? seekerProfile.bio
    : application.coverNote ||
      `Qualified applicant for the ${job?.title ?? 'open'} position at ${company?.name ?? 'your organization'}. Review the attached resume and application details to evaluate role fit.`;
  const candidateSkills = matchesLocalProfile
    ? seekerProfile.skills
    : job?.skills ?? ['Communication', 'Problem Solving', 'Teamwork'];
  const candidateExperience = matchesLocalProfile ? seekerProfile.experience : [];
  const candidateEducation = matchesLocalProfile ? seekerProfile.education : [];
  const candidatePhoto = matchesLocalProfile ? seekerProfile.photoDataUrl : null;
  const candidateLinkedin = matchesLocalProfile ? seekerProfile.linkedinUrl : '';
  const candidatePortfolio =
    application.portfolioUrl || (matchesLocalProfile ? seekerProfile.portfolioUrl : '');

  const resumeExt = getFileExtension(application.resumeName).toUpperCase() || 'PDF';
  const matchingStoredResume =
    savedResume && savedResume.name === application.resumeName ? savedResume : null;
  const hasPreviewablePdf =
    resumeExt === 'PDF' && Boolean(matchingStoredResume?.dataUrl);

  const stepIndex =
    application.status === 'Applied'
      ? 0
      : application.status === 'Shortlisted'
        ? 1
        : application.status === 'Selected'
          ? 2
          : -1;

  const handleDownloadResume = () => {
    if (matchingStoredResume && downloadResume(matchingStoredResume)) {
      onToast(`Downloading "${matchingStoredResume.name}"`);
    } else {
      onToast('Resume file bytes are only downloadable when stored locally (≤ 1.5 MB PDF/DOCX).');
    }
  };

  const handleSaveNote = () => {
    onSaveRecruiterNote(application.id, noteDraft.trim());
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1800);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal candidate-detail-modal">
        {/* Sapphire gradient header */}
        <div className="cdm-header">
          <div className="cdm-header-top">
            <div className="cdm-identity">
              <div className="cdm-avatar">
                {candidatePhoto ? (
                  <img src={candidatePhoto} alt={application.fullName} />
                ) : (
                  <span>{initials || 'C'}</span>
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <h3 id="candidate-modal-title">{application.fullName}</h3>
                  <span className={getStatusBadgeClass(application.status)}>
                    {application.status}
                  </span>
                </div>
                <p className="cdm-headline">{candidateHeadline}</p>
                <div className="cdm-header-meta">
                  <span>
                    <MapPin size={13} /> {candidateLocation}
                  </span>
                  <span>
                    <Briefcase size={13} /> {job?.title ?? 'Open Role'}
                  </span>
                  <span>
                    <Calendar size={13} /> Applied {application.appliedAt}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="cdm-close-btn"
              aria-label="Close candidate details"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>

          <div className="cdm-decision-bar">
            <span className="cdm-decision-label">Hiring decision:</span>
            <div className="emp-decision-actions">
              <button
                type="button"
                className="btn btn-sm cdm-ghost-btn"
                onClick={onMessageCandidate}
              >
                <MessageSquare size={14} /> Message
              </button>
              <button
                type="button"
                className="btn btn-sm cdm-ghost-btn"
                onClick={onOpenSchedule}
              >
                <Calendar size={14} />{' '}
                {scheduledInterview?.status === 'Scheduled' ? 'Reschedule' : 'Schedule Interview'}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${application.status === 'Shortlisted' ? 'btn-soft' : 'cdm-ghost-btn'}`}
                onClick={() => onUpdateStatus(application.id, 'Shortlisted')}
              >
                <UserCheck size={14} /> Shortlist
              </button>
              <button
                type="button"
                className="btn btn-sm cdm-select-btn"
                onClick={() => onUpdateStatus(application.id, 'Selected')}
              >
                <CheckCircle2 size={14} /> Select Candidate
              </button>
              <button
                type="button"
                className="btn btn-sm cdm-reject-btn"
                onClick={() => onUpdateStatus(application.id, 'Rejected')}
              >
                <XCircle size={14} /> Reject
              </button>
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div className="cdm-tabs" role="tablist" aria-label="Candidate detail sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            className={`cdm-tab ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <User size={15} /> Candidate Profile
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'resume'}
            className={`cdm-tab ${tab === 'resume' ? 'active' : ''}`}
            onClick={() => setTab('resume')}
          >
            <FileText size={15} /> Resume Preview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'application'}
            className={`cdm-tab ${tab === 'application' ? 'active' : ''}`}
            onClick={() => setTab('application')}
          >
            <Briefcase size={15} /> Application Details
          </button>
        </div>

        {/* Body */}
        <div className="modal-body cdm-body">
          {tab === 'profile' && (
            <>
              {/* Contact & Links */}
              <div className="cdm-contact-grid">
                <a href={`mailto:${application.email}`} className="cdm-contact-tile">
                  <Mail size={15} />
                  <div>
                    <span>Email</span>
                    <strong>{application.email}</strong>
                  </div>
                </a>
                <div className="cdm-contact-tile">
                  <Phone size={15} />
                  <div>
                    <span>Phone</span>
                    <strong>{application.phone || 'Not provided'}</strong>
                  </div>
                </div>
                {candidateLinkedin && (
                  <a
                    href={candidateLinkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="cdm-contact-tile"
                  >
                    <Linkedin size={15} />
                    <div>
                      <span>LinkedIn</span>
                      <strong>
                        View Profile <ExternalLink size={11} />
                      </strong>
                    </div>
                  </a>
                )}
                {candidatePortfolio && (
                  <a
                    href={candidatePortfolio}
                    target="_blank"
                    rel="noreferrer"
                    className="cdm-contact-tile"
                  >
                    <ExternalLink size={15} />
                    <div>
                      <span>Portfolio / Link</span>
                      <strong>Open Link</strong>
                    </div>
                  </a>
                )}
              </div>

              <div className="cdm-section">
                <h4>Candidate Summary</h4>
                <p>{candidateBio}</p>
              </div>

              <div className="cdm-section">
                <h4>
                  <Sparkles size={15} style={{ color: 'var(--blue-700)' }} /> Skills
                </h4>
                <div className="job-tags-row" style={{ marginTop: 0 }}>
                  {candidateSkills.map((skill) => (
                    <span key={skill} className="badge badge-blue">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {candidateExperience.length > 0 && (
                <div className="cdm-section">
                  <h4>
                    <Briefcase size={15} style={{ color: 'var(--blue-700)' }} /> Work Experience
                  </h4>
                  <div className="cdm-timeline">
                    {candidateExperience.map((exp) => (
                      <div key={exp.id} className="cdm-timeline-item">
                        <div className="timeline-top">
                          <div>
                            <strong>{exp.role}</strong>
                            <span className="timeline-sub">
                              {exp.company} · {exp.location}
                            </span>
                          </div>
                          <span className="badge badge-blue tabular">{exp.period}</span>
                        </div>
                        {exp.summary && <p className="timeline-desc">{exp.summary}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {candidateEducation.length > 0 && (
                <div className="cdm-section">
                  <h4>
                    <GraduationCap size={16} style={{ color: 'var(--blue-700)' }} /> Education
                  </h4>
                  <div className="cdm-timeline">
                    {candidateEducation.map((edu) => (
                      <div key={edu.id} className="cdm-timeline-item">
                        <div className="timeline-top">
                          <div>
                            <strong>{edu.degree}</strong>
                            <span className="timeline-sub">
                              {edu.institution}
                              {edu.field ? ` · ${edu.field}` : ''}
                            </span>
                          </div>
                          <span className="badge badge-blue tabular">{edu.period}</span>
                        </div>
                        {edu.highlights && <p className="timeline-desc">{edu.highlights}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'resume' && (
            <>
              <div className="resume-attached-card" style={{ marginBottom: 4 }}>
                <div className="resume-file-badge">{resumeExt}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong className="resume-file-name">{application.resumeName}</strong>
                  <span className="resume-file-meta">
                    {application.resumeSizeLabel || 'Size not recorded'} · Attached with application
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleDownloadResume}
                >
                  <Download size={14} /> Download
                </button>
              </div>

              {hasPreviewablePdf ? (
                <div className="resume-pdf-frame-wrap">
                  <iframe
                    src={matchingStoredResume!.dataUrl}
                    title={`Resume preview for ${application.fullName}`}
                    className="resume-pdf-frame"
                  />
                </div>
              ) : (
                <div className="resume-doc-fallback">
                  <div className="resume-doc-icon">
                    <FileText size={32} />
                  </div>
                  <h4>Resume attached ({resumeExt})</h4>
                  <p>
                    {matchingStoredResume?.dataUrl
                      ? 'Inline preview is supported for PDF files. Click Download to view this document directly.'
                      : 'In local demo mode, sample resume attachments display metadata only. Upload a real PDF (≤ 1.5 MB) when applying to preview it live here.'}
                  </p>
                  <div className="resume-doc-meta-grid">
                    <div>
                      <span>Candidate</span>
                      <strong>{application.fullName}</strong>
                    </div>
                    <div>
                      <span>File Name</span>
                      <strong>{application.resumeName}</strong>
                    </div>
                    <div>
                      <span>Format</span>
                      <strong>{resumeExt}</strong>
                    </div>
                    <div>
                      <span>File Size</span>
                      <strong className="tabular">{application.resumeSizeLabel || '—'}</strong>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'application' && (
            <>
              <div className="cdm-app-summary">
                <div>
                  <span>Role Applied</span>
                  <strong>{job?.title ?? 'Open Role'}</strong>
                </div>
                <div>
                  <span>Company</span>
                  <strong>{company?.name ?? '—'}</strong>
                </div>
                <div>
                  <span>Salary Band</span>
                  <strong className="tabular">
                    {job ? formatSalaryRange(job.salaryMin, job.salaryMax) : '—'}
                  </strong>
                </div>
                <div>
                  <span>Applied Date</span>
                  <strong>{application.appliedAt}</strong>
                </div>
              </div>

              {application.status === 'Rejected' ? (
                <div className="status-rejected-banner" style={{ marginTop: 0 }}>
                  <XCircle size={16} />
                  <span>{getStatusDescription('Rejected')}</span>
                </div>
              ) : (
                <div className="status-stepper" style={{ marginTop: 0 }}>
                  {(['Applied', 'Shortlisted', 'Selected'] as const).map((stage, idx) => {
                    const completed = stepIndex > idx;
                    const current = stepIndex === idx;
                    return (
                      <div
                        key={stage}
                        className={`status-step ${completed ? 'completed' : ''} ${current ? 'current' : ''} ${stage === 'Selected' && current ? 'selected-final' : ''}`}
                      >
                        <div className="status-step-node">
                          {completed || (stage === 'Selected' && current) ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            <span>{idx + 1}</span>
                          )}
                        </div>
                        <span className="status-step-label">{stage}</span>
                        {idx < 2 && <div className="status-step-line" aria-hidden="true" />}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="cdm-section">
                <h4>Candidate Cover Note</h4>
                <p className="cdm-cover-quote">
                  {application.coverNote || 'No cover note was included with this submission.'}
                </p>
              </div>

              {scheduledInterview && (
                <div className="interview-inline-callout">
                  <div className="interview-callout-head">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={15} />
                      <strong>Interview {scheduledInterview.status}</strong>
                    </span>
                    <span className={getInterviewStatusClass(scheduledInterview.status)}>
                      {scheduledInterview.format}
                    </span>
                  </div>
                  <p className="tabular">
                    <strong>{formatInterviewDate(scheduledInterview.date)}</strong> at{' '}
                    <strong>{formatInterviewTime(scheduledInterview.time)}</strong> (
                    {scheduledInterview.duration}) · Host: {scheduledInterview.interviewerName}
                  </p>
                  <p className="interview-meeting-text" style={{ marginTop: 4 }}>
                    {scheduledInterview.meetingDetails}
                  </p>
                </div>
              )}

              <div className="cdm-section">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <h4 style={{ marginBottom: 0 }}>Private Recruiter Evaluation Note</h4>
                  {noteSaved && (
                    <span className="badge badge-emerald">
                      <CheckCircle2 size={12} /> Saved
                    </span>
                  )}
                </div>
                <textarea
                  className="cdm-note-textarea"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record interview feedback, culture fit highlights, or next steps for your hiring team…"
                  rows={3}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleSaveNote}
                  >
                    <Save size={14} /> Save Note
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Synced live with Candidate Applications Tracker
          </span>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
