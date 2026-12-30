export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export type EmploymentType = 'Full-time' | 'Contract' | 'Internship' | 'Part-time';

export type ExperienceLevel = 'Entry' | 'Mid-level' | 'Senior' | 'Lead';

export type JobCategory =
  | 'IT'
  | 'Banking'
  | 'Marketing'
  | 'Engineering'
  | 'Healthcare'
  | 'Design'
  | 'Product'
  | 'Data & AI';

export interface Company {
  id: string;
  name: string;
  initials: string;
  accentColor: string;
  accentBg: string;
  industry: string;
  tagline?: string;
  founded?: number;
  size: string;
  headquarters: string;
  offices?: string[];
  website: string;
  description: string;
  mission?: string;
  cultureHighlights?: string[];
  verified: boolean;
  rating: number;
}

export interface Job {
  id: string;
  title: string;
  companyId: string;
  category: JobCategory;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  salaryMin: number; // Annual USD thousands
  salaryMax: number; // Annual USD thousands
  postedDaysAgo: number;
  featured?: boolean;
  urgent?: boolean;
  applicantsCount: number;
  skills: string[];
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

export type ApplicationStatus = 'Applied' | 'Shortlisted' | 'Rejected' | 'Selected';

export interface StoredResume {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  extension: string;
  mimeType?: string;
  uploadedAt: string;
  /** Base64 Data URL stored locally for files up to 1.5 MB so preview & download persist across reloads. */
  dataUrl?: string;
}

export interface Application {
  id: string;
  jobId: string;
  fullName: string;
  email: string;
  phone: string;
  portfolioUrl: string;
  resumeName: string;
  resumeSizeLabel?: string;
  coverNote: string;
  recruiterNote?: string;
  appliedAt: string;
  status: ApplicationStatus;
}

export interface FilterState {
  search: string;
  companyQuery: string;
  location: string;
  categories: JobCategory[];
  workModes: WorkMode[];
  experienceLevels: ExperienceLevel[];
  employmentTypes: EmploymentType[];
  minSalary: number;
  maxSalary: number;
  verifiedOnly: boolean;
  companyId: string | null;
  sortBy: 'recommended' | 'newest' | 'salary-high';
}

export type ActiveTab =
  | 'dashboard'
  | 'jobs'
  | 'saved'
  | 'applications'
  | 'messages'
  | 'companies'
  | 'profile'
  | 'admin';

export type UserMode = 'candidate' | 'recruiter';

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  field: string;
  period: string;
  highlights?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  current?: boolean;
  summary: string;
}

export interface SeekerProfile {
  photoDataUrl: string | null;
  fullName: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  availability: 'Open to Work' | 'Actively Interviewing' | 'Casual Exploring';
  bio: string;
  linkedinUrl: string;
  portfolioUrl: string;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
}

export type InterviewFormat = 'Video Call' | 'Phone Call' | 'In-person';

export type InterviewStatus = 'Scheduled' | 'Completed' | 'Cancelled';

export interface InterviewSchedule {
  id: string;
  applicationId: string;
  jobId: string;
  candidateName: string;
  candidateEmail: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  duration: string;
  format: InterviewFormat;
  meetingDetails: string;
  interviewerName: string;
  agenda: string;
  status: InterviewStatus;
}

export interface ChatMessage {
  id: string;
  senderRole: UserMode;
  senderName: string;
  text: string;
  timestamp: string;
  readByCandidate: boolean;
  readByRecruiter: boolean;
}

export interface Conversation {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  companyInitials: string;
  candidateName: string;
  candidateEmail: string;
  recruiterName: string;
  messages: ChatMessage[];
  updatedAt: number;
}

export type NotificationType = 'new_job' | 'application' | 'interview' | 'status';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetTab?: ActiveTab;
  targetJobId?: string;
}

export type ModerationStatus = 'Active' | 'Suspended';
export type JobModerationStatus = 'Approved' | 'Flagged' | 'Removed';
export type ReportStatus = 'Open' | 'Investigating' | 'Resolved' | 'Dismissed';
export type ReportPriority = 'High' | 'Medium' | 'Low';

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserMode;
  headline: string;
  joinedAt: string;
  verified: boolean;
  status: ModerationStatus;
  applicationsCount: number;
}

export interface AdminReport {
  id: string;
  type: 'Spam Posting' | 'Salary Mismatch' | 'Unresponsive Employer' | 'Suspicious Link';
  targetType: 'Job' | 'Employer' | 'User';
  targetName: string;
  reportedBy: string;
  reason: string;
  createdAt: string;
  priority: ReportPriority;
  status: ReportStatus;
}
