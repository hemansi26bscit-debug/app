import type { StoredResume } from '../types/job';

export const ALLOWED_RESUME_EXTENSIONS = ['pdf', 'doc', 'docx'] as const;
export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function getFileExtension(name: string): string {
  const parts = name.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

export function validateResumeFile(file: File): string | null {
  const ext = getFileExtension(file.name);
  if (!ALLOWED_RESUME_EXTENSIONS.includes(ext as (typeof ALLOWED_RESUME_EXTENSIONS)[number])) {
    return 'Unsupported format. Please upload a PDF, DOC, or DOCX file.';
  }
  if (file.size === 0) {
    return 'The selected file appears to be empty.';
  }
  if (file.size > MAX_RESUME_BYTES) {
    return 'File is too large. Maximum allowed resume size is 5 MB.';
  }
  return null;
}

export function createStoredResume(file: File): StoredResume {
  return {
    name: file.name,
    sizeBytes: file.size,
    sizeLabel: formatFileSize(file.size),
    extension: getFileExtension(file.name).toUpperCase() || 'DOC',
    uploadedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
}
