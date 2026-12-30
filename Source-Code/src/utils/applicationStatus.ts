import type { ApplicationStatus } from '../types/job';

export const ALL_APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Shortlisted',
  'Selected',
  'Rejected',
];

export function normalizeApplicationStatus(raw: string): ApplicationStatus {
  if (raw === 'Shortlisted' || raw === 'Interviewing') return 'Shortlisted';
  if (raw === 'Selected') return 'Selected';
  if (raw === 'Rejected') return 'Rejected';
  return 'Applied';
}

export function getStatusBadgeClass(status: ApplicationStatus): string {
  switch (status) {
    case 'Applied':
      return 'badge badge-blue';
    case 'Shortlisted':
      return 'badge badge-amber';
    case 'Selected':
      return 'badge badge-emerald';
    case 'Rejected':
      return 'badge badge-rose';
  }
}

export function getStatusDescription(status: ApplicationStatus): string {
  switch (status) {
    case 'Applied':
      return 'Application received and awaiting employer screening.';
    case 'Shortlisted':
      return 'Your profile stood out — shortlisted for the next hiring stage.';
    case 'Selected':
      return 'Congratulations! You have been selected for this role.';
    case 'Rejected':
      return 'Employer moved forward with other candidates for this opening.';
  }
}
