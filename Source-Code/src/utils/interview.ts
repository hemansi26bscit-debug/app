import type { InterviewStatus } from '../types/job';

export function formatInterviewDate(isoDate: string): string {
  if (!isoDate) return 'TBD';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatInterviewTime(hhmm: string): string {
  if (!hhmm) return 'TBD';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function getInterviewStatusClass(status: InterviewStatus): string {
  switch (status) {
    case 'Scheduled':
      return 'badge badge-blue';
    case 'Completed':
      return 'badge badge-emerald';
    case 'Cancelled':
      return 'badge badge-rose';
  }
}

export function generateMeetingLink(): string {
  const seg = () =>
    Math.random()
      .toString(36)
      .replace(/[^a-z]+/g, '')
      .slice(0, 4)
      .padEnd(4, 'x');
  return `https://meet.jobora.example/${seg()}-${seg()}-${seg()}`;
}
