import type { AuthUser } from '../components/AuthModal';
import type {
  AdminReport,
  AdminUserRecord,
  AppNotification,
  Application,
  Conversation,
  InterviewSchedule,
  Job,
  JobModerationStatus,
  ModerationStatus,
  SeekerProfile,
  StoredResume,
} from '../types/job';

export const DB_KEY = 'jobora_unified_db_v1';
export const DB_VERSION = 1;

export interface JoboraDatabaseSnapshot {
  version: number;
  updatedAt: string;
  customJobs: Job[];
  savedIds: string[];
  favoriteIds: string[];
  savedNotes: Record<string, string>;
  applications: Application[];
  interviews: InterviewSchedule[];
  conversations: Conversation[];
  notifications: AppNotification[];
  followedCompanyIds: string[];
  adminUsers: AdminUserRecord[];
  adminReports: AdminReport[];
  jobModeration: Record<string, JobModerationStatus>;
  employerStatuses: Record<string, ModerationStatus>;
  employerVerifiedOverrides: Record<string, boolean>;
  user: AuthUser | null;
  savedResume: StoredResume | null;
  seekerProfile: SeekerProfile;
}

export const dbService = {
  readSnapshot(): Partial<JoboraDatabaseSnapshot> | null {
    try {
      const raw = localStorage.getItem(DB_KEY);
      return raw ? (JSON.parse(raw) as Partial<JoboraDatabaseSnapshot>) : null;
    } catch {
      return null;
    }
  },

  saveSnapshot(snapshot: Omit<JoboraDatabaseSnapshot, 'version' | 'updatedAt'>): void {
    try {
      const payload: JoboraDatabaseSnapshot = {
        ...snapshot,
        version: DB_VERSION,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(DB_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota issues (e.g., large base64 resumes)
    }
  },

  exportJson(snapshot: Omit<JoboraDatabaseSnapshot, 'version' | 'updatedAt'>): void {
    const payload: JoboraDatabaseSnapshot = {
      ...snapshot,
      version: DB_VERSION,
      updatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jobora-database-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  clearAll(): void {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('jobora_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  },

  getStorageStats(): { keysCount: number; approxKb: number } {
    let keysCount = 0;
    let totalChars = 0;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('jobora_')) {
        keysCount += 1;
        totalChars += (localStorage.getItem(key) ?? '').length;
      }
    }
    return {
      keysCount,
      approxKb: Math.max(1, Math.round((totalChars * 2) / 1024)),
    };
  },
};
