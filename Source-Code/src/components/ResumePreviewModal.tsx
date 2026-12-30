import { useState, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  FileUp,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { StoredResume } from '../types/job';
import {
  createStoredResumeAsync,
  downloadResume,
  validateResumeFile,
} from '../utils/resume';

interface ResumePreviewModalProps {
  resume: StoredResume;
  onClose: () => void;
  onReplace: (resume: StoredResume) => void;
  onRemove: () => void;
  onToast: (msg: string) => void;
}

export function ResumePreviewModal({
  resume,
  onClose,
  onReplace,
  onRemove,
  onToast,
}: ResumePreviewModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [replacing, setReplacing] = useState(false);

  const isPdf = resume.extension === 'PDF';
  const hasPreviewablePdf = isPdf && Boolean(resume.dataUrl);

  const handleDownload = () => {
    const ok = downloadResume(resume);
    if (ok) {
      onToast(`Downloading "${resume.name}"`);
    } else {
      setError(
        'File bytes are unavailable for download (files over 1.5 MB are not stored permanently in local demo mode). Replace with a smaller PDF/DOCX to download anytime.'
      );
    }
  };

  const handleReplaceFile = async (file: File | undefined) => {
    if (!file) return;
    const validationErr = validateResumeFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError('');
    setReplacing(true);
    try {
      const { resume: nextResume, persistedBytes } = await createStoredResumeAsync(file);
      onReplace(nextResume);
      onToast(
        persistedBytes
          ? `Replaced resume with "${nextResume.name}"`
          : `Replaced metadata with "${nextResume.name}" (over 1.5 MB — preview/download limited)`
      );
    } catch {
      setError('Could not read the selected file. Please try again.');
    } finally {
      setReplacing(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleReplaceFile(file);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal resume-preview-modal">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <div className="resume-file-badge" style={{ height: 42, minWidth: 46 }}>
              {resume.extension}
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 id="resume-preview-title" className="resume-preview-title">
                {resume.name}
              </h3>
              <p className="modal-subtitle tabular">
                {resume.sizeLabel} · Uploaded {resume.uploadedAt}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            aria-label="Close resume preview"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="resume-preview-toolbar">
          <div className="resume-preview-status">
            <CheckCircle2 size={15} style={{ color: 'var(--emerald-700)' }} />
            <span>Active default resume for Quick Apply</span>
          </div>

          <div className="resume-preview-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownload}>
              <Download size={14} /> Download
            </button>

            <label htmlFor="modal-replace-resume" className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
              <RefreshCw size={14} /> {replacing ? 'Updating…' : 'Replace'}
              <input
                id="modal-replace-resume"
                type="file"
                accept=".pdf,.doc,.docx"
                style={{ display: 'none' }}
                onChange={(e) => {
                  void handleReplaceFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>

            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => {
                onRemove();
                onClose();
              }}
            >
              <Trash2 size={14} /> Remove
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ paddingTop: 14 }}>
          {error && (
            <div className="login-error-box" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {hasPreviewablePdf ? (
            <div className="resume-pdf-frame-wrap">
              <iframe
                src={resume.dataUrl}
                title={`Preview of ${resume.name}`}
                className="resume-pdf-frame"
              />
            </div>
          ) : (
            <div className="resume-doc-fallback">
              <div className="resume-doc-icon">
                <FileText size={34} />
              </div>
              <h4>
                {isPdf
                  ? 'Preview unavailable for this file'
                  : `${resume.extension} document ready`}
              </h4>
              <p>
                {isPdf
                  ? 'Files larger than 1.5 MB do not store raw bytes in local browser storage after reload. Click Replace to load a smaller PDF for inline preview.'
                  : 'Browsers do not render DOC/DOCX files directly inside an inline preview frame. You can download your resume file or replace it with a PDF for instant inline viewing.'}
              </p>

              <div className="resume-doc-meta-grid">
                <div>
                  <span>File name</span>
                  <strong>{resume.name}</strong>
                </div>
                <div>
                  <span>Format</span>
                  <strong>{resume.extension}</strong>
                </div>
                <div>
                  <span>Size</span>
                  <strong className="tabular">{resume.sizeLabel}</strong>
                </div>
                <div>
                  <span>Uploaded</span>
                  <strong>{resume.uploadedAt}</strong>
                </div>
              </div>

              {resume.dataUrl && (
                <button type="button" className="btn btn-primary" onClick={handleDownload}>
                  <Download size={15} /> Download {resume.name}
                </button>
              )}
            </div>
          )}

          {/* Drag-and-drop replace strip */}
          <label
            htmlFor="modal-drop-replace"
            className={`file-drop resume-replace-strip ${isDragging ? 'dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FileUp size={18} style={{ color: 'var(--blue-700)' }} />
              <div style={{ textAlign: 'left' }}>
                <strong style={{ display: 'block', fontSize: 13, color: 'var(--navy-900)' }}>
                  Want to replace this resume?
                </strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Drag &amp; drop a new PDF, DOC, or DOCX here (up to 5 MB; ≤ 1.5 MB persisted for preview/download)
                </span>
              </div>
            </div>
            <span className="btn btn-soft btn-sm">Choose File</span>
            <input
              id="modal-drop-replace"
              type="file"
              accept=".pdf,.doc,.docx"
              style={{ display: 'none' }}
              onChange={(e) => {
                void handleReplaceFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
