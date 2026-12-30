import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  User,
  Video,
  X,
} from 'lucide-react';
import type {
  Application,
  Company,
  InterviewFormat,
  InterviewSchedule,
  Job,
} from '../types/job';
import { generateMeetingLink } from '../utils/interview';

interface ScheduleInterviewModalProps {
  application: Application;
  job: Job | undefined;
  company: Company | undefined;
  existingInterview?: InterviewSchedule | null;
  defaultInterviewerName?: string;
  onClose: () => void;
  onSave: (interview: InterviewSchedule, markShortlisted: boolean) => void;
}

const FORMATS: Array<{ id: InterviewFormat; icon: typeof Video; label: string; desc: string }> = [
  { id: 'Video Call', icon: Video, label: 'Video Call', desc: 'Online meeting link' },
  { id: 'Phone Call', icon: Phone, label: 'Phone Call', desc: 'Direct call number' },
  { id: 'In-person', icon: MapPin, label: 'In-person', desc: 'Office address / room' },
];

const DURATIONS = ['30 min', '45 min', '60 min', '90 min'];

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function ScheduleInterviewModal({
  application,
  job,
  company,
  existingInterview,
  defaultInterviewerName = '',
  onClose,
  onSave,
}: ScheduleInterviewModalProps) {
  const [date, setDate] = useState(existingInterview?.date ?? getTomorrowIso());
  const [time, setTime] = useState(existingInterview?.time ?? '10:30');
  const [duration, setDuration] = useState(existingInterview?.duration ?? '45 min');
  const [format, setFormat] = useState<InterviewFormat>(existingInterview?.format ?? 'Video Call');
  const [meetingDetails, setMeetingDetails] = useState(
    existingInterview?.meetingDetails ?? generateMeetingLink()
  );
  const [interviewerName, setInterviewerName] = useState(
    existingInterview?.interviewerName ?? (defaultInterviewerName || 'Hiring Panel')
  );
  const [agenda, setAgenda] = useState(
    existingInterview?.agenda ??
      'Introduction, role overview, technical / experience discussion, and Q&A.'
  );
  const [markShortlisted, setMarkShortlisted] = useState(
    application.status === 'Applied'
  );
  const [error, setError] = useState('');

  const handleFormatChange = (nextFormat: InterviewFormat) => {
    setFormat(nextFormat);
    setError('');
    if (nextFormat === 'Video Call' && !meetingDetails.startsWith('http')) {
      setMeetingDetails(generateMeetingLink());
    } else if (nextFormat === 'Phone Call' && meetingDetails.startsWith('http')) {
      setMeetingDetails(application.phone || '+1 (555) 204-8890');
    } else if (nextFormat === 'In-person' && meetingDetails.startsWith('http')) {
      setMeetingDetails(`${company?.headquarters ?? 'Headquarters'} · Conference Room B`);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!date) {
      setError('Please select an interview date.');
      return;
    }
    if (!time) {
      setError('Please select an interview time.');
      return;
    }
    if (!meetingDetails.trim()) {
      setError(
        format === 'Video Call'
          ? 'Please provide a meeting link.'
          : format === 'Phone Call'
            ? 'Please enter the call phone number.'
            : 'Please enter the office address or room.'
      );
      return;
    }

    setError('');
    const schedule: InterviewSchedule = {
      id: existingInterview?.id ?? `int-${Date.now()}`,
      applicationId: application.id,
      jobId: application.jobId,
      candidateName: application.fullName,
      candidateEmail: application.email,
      date,
      time,
      duration,
      format,
      meetingDetails: meetingDetails.trim(),
      interviewerName: interviewerName.trim() || 'Hiring Team',
      agenda: agenda.trim(),
      status: 'Scheduled',
    };

    onSave(schedule, markShortlisted);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-interview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal wide">
        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-header">
            <div>
              <h3 id="schedule-interview-title">
                {existingInterview ? 'Reschedule Interview' : 'Schedule Interview'}
              </h3>
              <p className="modal-subtitle">
                {application.fullName} · {job?.title ?? 'Open Role'}
                {company ? ` (${company.name})` : ''}
              </p>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close interview scheduler"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            {/* Date, Time & Duration */}
            <div className="form-section-label">1. Date &amp; Time</div>
            <div className="interview-datetime-grid">
              <div className="form-field">
                <label htmlFor="int-date">Interview date *</label>
                <div className="input-with-icon">
                  <Calendar size={16} className="field-icon" />
                  <input
                    id="int-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="int-time">Start time *</label>
                <div className="input-with-icon">
                  <Clock size={16} className="field-icon" />
                  <input
                    id="int-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="int-duration">Duration</label>
                <select
                  id="int-duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Meeting Format */}
            <div className="form-section-label">2. Meeting Format &amp; Details</div>
            <div className="interview-format-grid" role="radiogroup" aria-label="Interview format">
              {FORMATS.map((item) => {
                const Icon = item.icon;
                const active = format === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`interview-format-card ${active ? 'active' : ''}`}
                    onClick={() => handleFormatChange(item.id)}
                  >
                    <Icon size={18} />
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="form-field">
              <div className="login-label-row">
                <label htmlFor="int-details">
                  {format === 'Video Call'
                    ? 'Video meeting link *'
                    : format === 'Phone Call'
                      ? 'Phone number / bridge *'
                      : 'Office address & room *'}
                </label>
                {format === 'Video Call' && (
                  <button
                    type="button"
                    className="forgot-link-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => setMeetingDetails(generateMeetingLink())}
                  >
                    <Sparkles size={12} /> Generate new link
                  </button>
                )}
              </div>
              <input
                id="int-details"
                type="text"
                value={meetingDetails}
                onChange={(e) => setMeetingDetails(e.target.value)}
                placeholder={
                  format === 'Video Call'
                    ? 'https://meet.jobora.example/...'
                    : format === 'Phone Call'
                      ? '+1 (555) 204-8890'
                      : '100 Market St, Suite 400 · Room B'
                }
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="int-interviewer">Interviewer / Host name</label>
              <div className="input-with-icon">
                <User size={16} className="field-icon" />
                <input
                  id="int-interviewer"
                  type="text"
                  value={interviewerName}
                  onChange={(e) => setInterviewerName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins, Engineering Manager"
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="int-agenda">Meeting agenda &amp; preparation notes</label>
              <textarea
                id="int-agenda"
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                placeholder="Share topics to cover, portfolio items to walk through, or check-in instructions..."
              />
            </div>

            {application.status === 'Applied' && (
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={markShortlisted}
                  onChange={(e) => setMarkShortlisted(e.target.checked)}
                />
                <span>Automatically move candidate status to <strong>Shortlisted</strong></span>
              </label>
            )}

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
              <Calendar size={16} />
              {existingInterview ? 'Update Interview' : 'Send Interview Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
