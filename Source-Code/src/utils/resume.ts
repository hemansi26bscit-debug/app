import type { StoredResume } from '../types/job';

export const ALLOWED_RESUME_EXTENSIONS = ['pdf', 'doc', 'docx'] as const;
export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PERSISTED_DATA_URL_BYTES = 1.5 * 1024 * 1024; // 1.5 MB safe for localStorage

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

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export function createStoredResume(file: File, dataUrl?: string): StoredResume {
  return {
    name: file.name,
    sizeBytes: file.size,
    sizeLabel: formatFileSize(file.size),
    extension: getFileExtension(file.name).toUpperCase() || 'DOC',
    mimeType: file.type || undefined,
    uploadedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    dataUrl,
  };
}

export function createStoredResumeAsync(file: File): Promise<{
  resume: StoredResume;
  persistedBytes: boolean;
}> {
  if (file.size <= MAX_PERSISTED_DATA_URL_BYTES) {
    return readFileAsDataUrl(file).then((dataUrl) => ({
      resume: createStoredResume(file, dataUrl),
      persistedBytes: true,
    }));
  }
  return Promise.resolve({
    resume: createStoredResume(file),
    persistedBytes: false,
  });
}

export function downloadResume(resume: StoredResume): boolean {
  if (!resume.dataUrl) {
    return false;
  }
  const link = document.createElement('a');
  link.href = resume.dataUrl;
  link.download = resume.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function stripDataUrlForStorage(resume: StoredResume): StoredResume {
  if (resume.sizeBytes <= MAX_PERSISTED_DATA_URL_BYTES) {
    return resume;
  }
  const { dataUrl: _omitted, ...metadataOnly } = resume;
  void _omitted;
  return metadataOnly;
}
