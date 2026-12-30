import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { ApplyModal } from './components/ApplyModal';
import { ApplicationsView } from './components/ApplicationsView';
import { AuthModal, type AuthMode, type AuthUser } from './components/AuthModal';
import { CategoryShowcase } from './components/CategoryShowcase';
import { CompaniesView } from './components/CompaniesView';
import { CompanyProfilePage } from './components/CompanyProfilePage';
import { EmployerDashboard } from './components/EmployerDashboard';
import { FilterSidebar } from './components/FilterSidebar';
import { Footer } from './components/Footer';
import { HeroSearch } from './components/HeroSearch';
import { JobCard } from './components/JobCard';
import { JobDetailPanel } from './components/JobDetailPanel';
import { JobDetailsPage } from './components/JobDetailsPage';
import { LoginPage } from './components/LoginPage';
import { MessagingView } from './components/MessagingView';
import { Navbar } from './components/Navbar';
import { OtpVerificationPage } from './components/OtpVerificationPage';
import { PostJobModal } from './components/PostJobModal';
import { ProfilePage } from './components/ProfilePage';
import { RegisterPage } from './components/RegisterPage';
import { ResumePreviewModal } from './components/ResumePreviewModal';
import { SavedJobsView } from './components/SavedJobsView';
import { SeekerDashboard } from './components/SeekerDashboard';
import { SplashScreen } from './components/SplashScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { COMPANIES, INITIAL_JOBS } from './data/jobs';
import { authService } from './services/auth';
import { dbService } from './services/db';
import { stripDataUrlForStorage } from './utils/resume';
import { normalizeApplicationStatus } from './utils/applicationStatus';
import type {
  ActiveTab,
  AdminReport,
  AdminUserRecord,
  AppNotification,
  Application,
  ApplicationStatus,
  ChatMessage,
  Conversation,
  FilterState,
  InterviewSchedule,
  InterviewStatus,
  Job,
  JobCategory,
  JobModerationStatus,
  ModerationStatus,
  NotificationType,
  SeekerProfile,
  StoredResume,
  UserMode,
} from './types/job';

const STORAGE_KEYS = {
  jobs: 'jobora_custom_jobs_v1',
  saved: 'jobora_saved_jobs_v1',
  favorites: 'jobora_favorite_jobs_v1',
  notes: 'jobora_saved_notes_v1',
  applications: 'jobora_applications_v1',
  interviews: 'jobora_interviews_v1',
  conversations: 'jobora_conversations_v1',
  notifications: 'jobora_notifications_v1',
  followedCompanies: 'jobora_followed_companies_v1',
  adminUsers: 'jobora_admin_users_v1',
  adminReports: 'jobora_admin_reports_v1',
  adminJobMod: 'jobora_admin_job_mod_v1',
  adminEmpStatus: 'jobora_admin_emp_status_v1',
  adminEmpVerified: 'jobora_admin_emp_verified_v1',
  user: 'jobora_user_v1',
  resume: 'jobora_default_resume_v1',
  profile: 'jobora_seeker_profile_v1',
};

const INITIAL_ADMIN_USERS: AdminUserRecord[] = [
  {
    id: 'usr-1',
    name: 'Alex Morgan',
    email: 'alex.morgan@jobora.example',
    role: 'candidate',
    headline: 'Full-Stack Software Engineer',
    joinedAt: 'Nov 14, 2026',
    verified: true,
    status: 'Active',
    applicationsCount: 3,
  },
  {
    id: 'usr-2',
    name: 'Priya Nair',
    email: 'priya.nair@meridian.example',
    role: 'recruiter',
    headline: 'Senior Technical Recruiter · Meridian Cloud',
    joinedAt: 'Nov 02, 2026',
    verified: true,
    status: 'Active',
    applicationsCount: 0,
  },
  {
    id: 'usr-3',
    name: 'Daniel Brooks',
    email: 'daniel.brooks@example.com',
    role: 'candidate',
    headline: 'Commercial Banking Analyst',
    joinedAt: 'Dec 08, 2026',
    verified: false,
    status: 'Active',
    applicationsCount: 2,
  },
  {
    id: 'usr-4',
    name: 'Sofia Alvarez',
    email: 'sofia.a@example.com',
    role: 'candidate',
    headline: 'Brand & Digital Marketing Lead',
    joinedAt: 'Dec 19, 2026',
    verified: true,
    status: 'Suspended',
    applicationsCount: 1,
  },
];

const INITIAL_ADMIN_REPORTS: AdminReport[] = [
  {
    id: 'rep-1',
    type: 'Salary Mismatch',
    targetType: 'Job',
    targetName: 'Solutions Architect, Enterprise',
    reportedBy: 'Alex Morgan',
    reason: 'Listed contract rate differs slightly from the recruiter intro email range.',
    createdAt: 'Dec 28, 2026',
    priority: 'Medium',
    status: 'Open',
  },
  {
    id: 'rep-2',
    type: 'Unresponsive Employer',
    targetType: 'Employer',
    targetName: 'BlueBridge Logistics',
    reportedBy: 'Daniel Brooks',
    reason: 'No status update after completing initial assessment over 3 weeks ago.',
    createdAt: 'Dec 24, 2026',
    priority: 'Low',
    status: 'Investigating',
  },
  {
    id: 'rep-3',
    type: 'Suspicious Link',
    targetType: 'Job',
    targetName: 'Remote Growth Lead (External Form)',
    reportedBy: 'Sofia Alvarez',
    reason: 'External portfolio link redirected to an unverified shortener domain.',
    createdAt: 'Dec 29, 2026',
    priority: 'High',
    status: 'Open',
  },
];

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-init-job',
    type: 'new_job',
    title: 'New IT role matches your profile',
    message: 'Senior Frontend Engineer at Meridian Cloud ($155k – $195k) was just posted.',
    timestamp: 'Just now',
    read: false,
    targetTab: 'jobs',
    targetJobId: 'job-01',
  },
  {
    id: 'notif-init-job-2',
    type: 'new_job',
    title: 'Featured Healthcare opening',
    message: 'Clinical Operations Specialist at Cobalt Health AI is now accepting resumes.',
    timestamp: '2h ago',
    read: false,
    targetTab: 'jobs',
    targetJobId: 'job-12',
  },
];

const REALTIME_CHANNEL_NAME = 'jobora_messages_channel_v1';

const DEFAULT_PROFILE: SeekerProfile = {
  photoDataUrl: null,
  fullName: 'Alex Morgan',
  headline: 'Full-Stack Software Engineer · React, TypeScript & Cloud',
  location: 'San Francisco, CA',
  email: 'alex.morgan@jobora.example',
  phone: '+1 (555) 234-5678',
  availability: 'Open to Work',
  bio: 'Detail-oriented engineer passionate about building crisp, accessible web platforms and scalable cloud APIs. Focused on delivering reliable products that elevate user trust and team velocity.',
  linkedinUrl: '',
  portfolioUrl: '',
  skills: ['React', 'TypeScript', 'Node.js', 'SQL', 'Cloud Architecture'],
  education: [
    {
      id: 'edu-default-1',
      degree: 'B.Sc. in Computer Science',
      institution: 'State University of Technology',
      field: 'Software Engineering',
      period: '2019 – 2023',
      highlights: 'Graduated with Honors · Lead of Web Engineering Society',
    },
  ],
  experience: [
    {
      id: 'exp-default-1',
      role: 'Software Engineer',
      company: 'Horizon Digital Labs',
      location: 'Remote',
      period: '2023 – Present',
      current: true,
      summary:
        'Built and maintained responsive React + TypeScript dashboards serving 80k+ monthly users, improving page load speed by 38% and mentoring junior developers.',
    },
  ],
};

const DEFAULT_FILTERS: FilterState = {
  search: '',
  companyQuery: '',
  location: '',
  categories: [],
  workModes: [],
  experienceLevels: [],
  employmentTypes: [],
  minSalary: 0,
  maxSalary: 0,
  verifiedOnly: false,
  companyId: null,
  sortBy: 'recommended',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [customJobs, setCustomJobs] = useState<Job[]>(() =>
    readStorage<Job[]>(STORAGE_KEYS.jobs, [])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.saved, ['job-01'])
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, ['job-01'])
  );
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(STORAGE_KEYS.notes, {})
  );
  const [applications, setApplications] = useState<Application[]>(() =>
    readStorage<Application[]>(STORAGE_KEYS.applications, []).map((app) => ({
      ...app,
      status: normalizeApplicationStatus(app.status),
    }))
  );
  const [interviews, setInterviews] = useState<InterviewSchedule[]>(() =>
    readStorage<InterviewSchedule[]>(STORAGE_KEYS.interviews, [])
  );
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    readStorage<Conversation[]>(STORAGE_KEYS.conversations, [])
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    readStorage<AppNotification[]>(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [typingInfo, setTypingInfo] = useState<{
    conversationId: string;
    senderRole: UserMode;
    senderName: string;
  } | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const [user, setUser] = useState<AuthUser | null>(() =>
    readStorage<AuthUser | null>(STORAGE_KEYS.user, null)
  );
  const [savedResume, setSavedResume] = useState<StoredResume | null>(() =>
    readStorage<StoredResume | null>(STORAGE_KEYS.resume, null)
  );
  const [seekerProfile, setSeekerProfile] = useState<SeekerProfile>(() =>
    readStorage<SeekerProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [userMode, setUserMode] = useState<UserMode>('candidate');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(INITIAL_JOBS[0].id);
  const [fullDetailJobId, setFullDetailJobId] = useState<string | null>(null);
  const [selectedCompanyProfileId, setSelectedCompanyProfileId] = useState<string | null>(null);
  const [followedCompanyIds, setFollowedCompanyIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.followedCompanies, ['meridian-cloud'])
  );
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>(() =>
    readStorage<AdminUserRecord[]>(STORAGE_KEYS.adminUsers, INITIAL_ADMIN_USERS)
  );
  const [adminReports, setAdminReports] = useState<AdminReport[]>(() =>
    readStorage<AdminReport[]>(STORAGE_KEYS.adminReports, INITIAL_ADMIN_REPORTS)
  );
  const [jobModeration, setJobModeration] = useState<Record<string, JobModerationStatus>>(() =>
    readStorage<Record<string, JobModerationStatus>>(STORAGE_KEYS.adminJobMod, {})
  );
  const [employerStatuses, setEmployerStatuses] = useState<Record<string, ModerationStatus>>(() =>
    readStorage<Record<string, ModerationStatus>>(STORAGE_KEYS.adminEmpStatus, {})
  );
  const [employerVerifiedOverrides, setEmployerVerifiedOverrides] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.adminEmpVerified, {})
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [applyModalJob, setApplyModalJob] = useState<Job | null>(null);
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [previewResumeOpen, setPreviewResumeOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [page, setPage] = useState<'welcome' | 'login' | 'register' | 'otp' | 'app'>('welcome');
  const [registerInitialType, setRegisterInitialType] = useState<UserMode>('candidate');
  const [pendingOtpUser, setPendingOtpUser] = useState<AuthUser | null>(null);
  const [authModalMode, setAuthModalMode] = useState<AuthMode | null>(null);
  const [splashKey, setSplashKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleReplaySplash = () => {
    setSplashKey((prev) => prev + 1);
    setShowSplash(true);
  };

  const handleUpdateProfile = (next: SeekerProfile) => {
    setSeekerProfile(next);
    if (user) {
      setUser({
        ...user,
        name: next.fullName,
        email: next.email,
        phone: next.phone,
        location: next.location,
        headline: next.headline,
        skills: next.skills,
      });
    }
  };

  const syncUserToAdminDirectory = (account: AuthUser) => {
    setAdminUsers((prev) => {
      const normalized = account.email.trim().toLowerCase();
      if (prev.some((u) => u.email.toLowerCase() === normalized)) {
        return prev.map((u) =>
          u.email.toLowerCase() === normalized
            ? {
                ...u,
                name: account.name || u.name,
                verified: account.verified ?? u.verified,
                role: account.role,
              }
            : u
        );
      }
      return [
        {
          id: `usr-${Date.now()}`,
          name: account.name,
          email: account.email,
          role: account.role,
          headline: account.headline || account.companyName || (account.role === 'recruiter' ? 'Employer' : 'Job Seeker'),
          joinedAt: account.createdAt,
          verified: Boolean(account.verified),
          status: 'Active',
          applicationsCount: 0,
        },
        ...prev,
      ];
    });
  };

  const handleAuthenticate = (authenticatedUser: AuthUser, mode: AuthMode) => {
    void authService.registerAccount(authenticatedUser);
    syncUserToAdminDirectory(authenticatedUser);
    setUser(authenticatedUser);
    setUserMode(authenticatedUser.role);
    setSeekerProfile((prev) => ({
      ...prev,
      fullName: authenticatedUser.name || prev.fullName,
      email: authenticatedUser.email || prev.email,
      phone: authenticatedUser.phone || prev.phone,
      location: authenticatedUser.location || prev.location,
      headline: authenticatedUser.headline || prev.headline,
      skills: authenticatedUser.skills?.length ? authenticatedUser.skills : prev.skills,
    }));
    setAuthModalMode(null);
    setActiveTab('dashboard');
    setPage('app');
    window.scrollTo({ top: 0 });
    const firstName = authenticatedUser.name.split(' ')[0];
    if (mode === 'signup') {
      showToast(
        authenticatedUser.companyName
          ? `Welcome to JOBORA, ${firstName} (${authenticatedUser.companyName})!`
          : `Welcome to JOBORA, ${firstName}!`
      );
    } else {
      showToast(`Signed in as ${firstName}`);
    }
  };

  const openRegisterPage = (type: UserMode = 'candidate') => {
    setRegisterInitialType(type);
    setPage('register');
    window.scrollTo({ top: 0 });
  };

  const handleRegistrationComplete = (registeredUser: AuthUser) => {
    void authService.registerAccount(registeredUser);
    syncUserToAdminDirectory(registeredUser);
    setPendingOtpUser(registeredUser);
    setPage('otp');
    window.scrollTo({ top: 0 });
    showToast('Account created! Please verify your email or mobile with OTP.');
  };

  const handleOtpVerified = (verifiedUser: AuthUser, channel: 'email' | 'mobile') => {
    void authService.registerAccount(verifiedUser);
    syncUserToAdminDirectory(verifiedUser);
    setUser(verifiedUser);
    setUserMode(verifiedUser.role);
    setSeekerProfile((prev) => ({
      ...prev,
      fullName: verifiedUser.name || prev.fullName,
      email: verifiedUser.email || prev.email,
      phone: verifiedUser.phone || prev.phone,
      location: verifiedUser.location || prev.location,
      headline: verifiedUser.headline || prev.headline,
      skills: verifiedUser.skills?.length ? verifiedUser.skills : prev.skills,
    }));
    setPendingOtpUser(null);
    setActiveTab('dashboard');
    setPage('app');
    window.scrollTo({ top: 0 });
    const firstName = verifiedUser.name.split(' ')[0];
    showToast(
      `Verified via ${channel === 'email' ? 'Email' : 'Mobile'} OTP! Welcome, ${firstName}.`
    );
  };

  const handleSignOut = () => {
    authService.clearSession();
    setUser(null);
    setPage('welcome');
    showToast('Signed out successfully');
  };

  const effectiveCompanies = useMemo(
    () =>
      COMPANIES.map((c) => ({
        ...c,
        verified: employerVerifiedOverrides[c.id] ?? c.verified,
      })),
    [employerVerifiedOverrides]
  );

  const allJobs = useMemo(
    () =>
      [...customJobs, ...INITIAL_JOBS].filter(
        (job) => (jobModeration[job.id] ?? 'Approved') !== 'Removed'
      ),
    [customJobs, jobModeration]
  );

  const allJobsIncludingModerated = useMemo(
    () => [...customJobs, ...INITIAL_JOBS],
    [customJobs]
  );

  // Sync unified database snapshot on every change
  useEffect(() => {
    dbService.saveSnapshot({
      customJobs,
      savedIds,
      favoriteIds,
      savedNotes,
      applications,
      interviews,
      conversations,
      notifications,
      followedCompanyIds,
      adminUsers,
      adminReports,
      jobModeration,
      employerStatuses,
      employerVerifiedOverrides,
      user,
      savedResume: savedResume ? stripDataUrlForStorage(savedResume) : null,
      seekerProfile,
    });
  }, [
    customJobs,
    savedIds,
    favoriteIds,
    savedNotes,
    applications,
    interviews,
    conversations,
    notifications,
    followedCompanyIds,
    adminUsers,
    adminReports,
    jobModeration,
    employerStatuses,
    employerVerifiedOverrides,
    user,
    savedResume,
    seekerProfile,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.jobs, JSON.stringify(customJobs));
    } catch {
      // ignore storage errors
    }
  }, [customJobs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(savedNotes));
    } catch {
      // ignore storage errors
    }
  }, [savedNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.applications, JSON.stringify(applications));
    } catch {
      // ignore storage errors
    }
  }, [applications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.interviews, JSON.stringify(interviews));
    } catch {
      // ignore storage errors
    }
  }, [interviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
    } catch {
      // ignore storage errors
    }
  }, [conversations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
    } catch {
      // ignore storage errors
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.followedCompanies,
        JSON.stringify(followedCompanyIds)
      );
    } catch {
      // ignore storage errors
    }
  }, [followedCompanyIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.adminUsers, JSON.stringify(adminUsers));
      localStorage.setItem(STORAGE_KEYS.adminReports, JSON.stringify(adminReports));
      localStorage.setItem(STORAGE_KEYS.adminJobMod, JSON.stringify(jobModeration));
      localStorage.setItem(STORAGE_KEYS.adminEmpStatus, JSON.stringify(employerStatuses));
      localStorage.setItem(STORAGE_KEYS.adminEmpVerified, JSON.stringify(employerVerifiedOverrides));
    } catch {
      // ignore storage errors
    }
  }, [adminUsers, adminReports, jobModeration, employerStatuses, employerVerifiedOverrides]);

  // Real-time cross-tab sync via BroadcastChannel + storage fallback
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.conversations && e.newValue) {
        try {
          setConversations(JSON.parse(e.newValue) as Conversation[]);
        } catch {
          // ignore malformed payload
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(REALTIME_CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event) => {
        const data = event.data as
          | { type: 'SYNC_CONVERSATIONS'; conversations: Conversation[] }
          | { type: 'TYPING'; conversationId: string; senderRole: UserMode; senderName: string };

        if (data?.type === 'SYNC_CONVERSATIONS' && Array.isArray(data.conversations)) {
          setConversations(data.conversations);
        } else if (data?.type === 'TYPING') {
          setTypingInfo({
            conversationId: data.conversationId,
            senderRole: data.senderRole,
            senderName: data.senderName,
          });
          if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
          typingTimerRef.current = window.setTimeout(() => setTypingInfo(null), 2200);
        }
      };

      return () => {
        window.removeEventListener('storage', handleStorage);
        if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
        ch.close();
        channelRef.current = null;
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.user);
      }
    } catch {
      // ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      if (savedResume) {
        localStorage.setItem(
          STORAGE_KEYS.resume,
          JSON.stringify(stripDataUrlForStorage(savedResume))
        );
      } else {
        localStorage.removeItem(STORAGE_KEYS.resume);
      }
    } catch {
      // ignore storage errors
    }
  }, [savedResume]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(seekerProfile));
    } catch {
      // ignore storage errors
    }
  }, [seekerProfile]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const getCompany = (companyId: string) =>
    effectiveCompanies.find((c) => c.id === companyId) ?? effectiveCompanies[0];

  const appliedJobIds = useMemo(
    () => new Set(applications.map((a) => a.jobId)),
    [applications]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.categories.length) count += filters.categories.length;
    if (filters.workModes.length) count += filters.workModes.length;
    if (filters.experienceLevels.length) count += filters.experienceLevels.length;
    if (filters.employmentTypes.length) count += filters.employmentTypes.length;
    if (filters.minSalary > 0 || filters.maxSalary > 0) count += 1;
    if (filters.location.trim()) count += 1;
    if (filters.verifiedOnly) count += 1;
    if (filters.companyId) count += 1;
    if (filters.companyQuery.trim()) count += 1;
    return count;
  }, [filters]);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(allJobs.map((j) => j.location))).sort(),
    [allJobs]
  );

  const filteredJobs = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const companyFilter = filters.companyQuery.trim().toLowerCase();
    const loc = filters.location.trim().toLowerCase();

    const matches = allJobs.filter((job) => {
      if (activeTab === 'saved' && !savedIds.includes(job.id)) {
        return false;
      }

      const company = getCompany(job.companyId);

      if (filters.companyId && job.companyId !== filters.companyId) return false;
      if (companyFilter) {
        const companyHay = `${company.name} ${company.industry}`.toLowerCase();
        if (!companyHay.includes(companyFilter)) return false;
      }
      if (filters.verifiedOnly && !company.verified) return false;
      if (filters.categories.length && !filters.categories.includes(job.category)) {
        return false;
      }
      if (filters.workModes.length && !filters.workModes.includes(job.workMode)) {
        return false;
      }
      if (
        filters.experienceLevels.length &&
        !filters.experienceLevels.includes(job.experienceLevel)
      ) {
        return false;
      }
      if (
        filters.employmentTypes.length &&
        !filters.employmentTypes.includes(job.employmentType)
      ) {
        return false;
      }
      if (filters.minSalary > 0 && job.salaryMax < filters.minSalary) {
        return false;
      }
      if (filters.maxSalary > 0 && job.salaryMin > filters.maxSalary) {
        return false;
      }

      if (query) {
        const haystack = [
          job.title,
          job.summary,
          company.name,
          job.category,
          job.workMode,
          ...job.skills,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (loc) {
        const locHaystack = `${job.location} ${job.workMode}`.toLowerCase();
        if (!locHaystack.includes(loc)) return false;
      }

      return true;
    });

    const sorted = [...matches];
    if (filters.sortBy === 'newest') {
      sorted.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
    } else if (filters.sortBy === 'salary-high') {
      sorted.sort((a, b) => b.salaryMax - a.salaryMax);
    } else {
      sorted.sort((a, b) => {
        const scoreA = (a.featured ? 10 : 0) - a.postedDaysAgo;
        const scoreB = (b.featured ? 10 : 0) - b.postedDaysAgo;
        return scoreB - scoreA;
      });
    }
    return sorted;
  }, [allJobs, activeTab, savedIds, filters]);

  const selectedJob = useMemo(() => {
    const found = filteredJobs.find((j) => j.id === selectedJobId);
    return found ?? filteredJobs[0] ?? null;
  }, [filteredJobs, selectedJobId]);

  const selectedCompany = selectedJob ? getCompany(selectedJob.companyId) : null;

  const handleToggleSave = (jobId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(jobId);
      if (exists) {
        setFavoriteIds((favs) => favs.filter((id) => id !== jobId));
      }
      showToast(exists ? 'Removed from saved jobs' : 'Saved to your shortlist');
      return exists ? prev.filter((id) => id !== jobId) : [...prev, jobId];
    });
  };

  const handleToggleFavorite = (jobId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(jobId);
      showToast(exists ? 'Removed from top favorites' : 'Starred as a top favorite');
      return exists ? prev.filter((id) => id !== jobId) : [...prev, jobId];
    });
  };

  const handleUpdateNote = (jobId: string, note: string) => {
    setSavedNotes((prev) => {
      const next = { ...prev };
      if (note) {
        next[jobId] = note;
      } else {
        delete next[jobId];
      }
      return next;
    });
    showToast(note ? 'Saved note updated' : 'Note removed');
  };

  const handleClearAllSaved = () => {
    setSavedIds([]);
    setFavoriteIds([]);
    setSavedNotes({});
    showToast('Cleared all saved jobs');
  };

  const savedJobsList = useMemo(
    () => allJobs.filter((job) => savedIds.includes(job.id)),
    [allJobs, savedIds]
  );

  const pushNotification = (
    type: NotificationType,
    title: string,
    message: string,
    options?: { targetTab?: ActiveTab; targetJobId?: string }
  ) => {
    const item: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      message,
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      read: false,
      targetTab: options?.targetTab,
      targetJobId: options?.targetJobId,
    };
    setNotifications((prev) => [item, ...prev].slice(0, 40));
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    showToast('Cleared all notifications');
  };

  const handleOpenNotification = (notif: AppNotification) => {
    if (notif.targetJobId) {
      openFullJobPage(notif.targetJobId);
      return;
    }
    if (notif.targetTab) {
      setFullDetailJobId(null);
      setActiveTab(notif.targetTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmitApplication = (
    payload: Omit<Application, 'id' | 'appliedAt' | 'status'>
  ) => {
    const newApp: Application = {
      ...payload,
      id: `app-${Date.now()}`,
      appliedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Applied',
    };
    setApplications((prev) => [newApp, ...prev]);
    const targetJob = allJobs.find((j) => j.id === payload.jobId);
    pushNotification(
      'application',
      'New application submitted',
      `${payload.fullName} applied for ${targetJob?.title ?? 'an open role'}.`,
      { targetTab: 'applications' }
    );
    showToast('Application submitted — status set to Applied');
  };

  const handleUpdateApplicationStatus = (
    applicationId: string,
    status: ApplicationStatus
  ) => {
    const existing = applications.find((a) => a.id === applicationId);
    const targetJob = existing ? allJobs.find((j) => j.id === existing.jobId) : undefined;
    setApplications((prev) =>
      prev.map((app) => (app.id === applicationId ? { ...app, status } : app))
    );
    pushNotification(
      'status',
      `Status updated: ${status}`,
      `${existing?.fullName ?? 'Candidate'}’s application for ${targetJob?.title ?? 'the role'} is now ${status}.`,
      { targetTab: 'applications' }
    );
    showToast(`Application status updated to ${status}`);
  };

  const handleSaveRecruiterNote = (applicationId: string, recruiterNote: string) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId
          ? { ...app, recruiterNote: recruiterNote || undefined }
          : app
      )
    );
    showToast(recruiterNote ? 'Recruiter evaluation note saved' : 'Recruiter note cleared');
  };

  const handleSaveInterview = (
    schedule: InterviewSchedule,
    markShortlisted: boolean
  ) => {
    setInterviews((prev) => {
      const exists = prev.some((item) => item.id === schedule.id);
      return exists
        ? prev.map((item) => (item.id === schedule.id ? schedule : item))
        : [schedule, ...prev];
    });
    if (markShortlisted) {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === schedule.applicationId && app.status === 'Applied'
            ? { ...app, status: 'Shortlisted' }
            : app
        )
      );
    }
    const targetJob = allJobs.find((j) => j.id === schedule.jobId);
    pushNotification(
      'interview',
      `Interview scheduled (${schedule.format})`,
      `${schedule.candidateName} · ${targetJob?.title ?? 'Open Role'} on ${schedule.date} at ${schedule.time}.`,
      { targetTab: 'applications' }
    );
    showToast(`Interview scheduled with ${schedule.candidateName}`);
  };

  const handleUpdateInterviewStatus = (
    interviewId: string,
    status: InterviewStatus
  ) => {
    const existing = interviews.find((i) => i.id === interviewId);
    setInterviews((prev) =>
      prev.map((item) => (item.id === interviewId ? { ...item, status } : item))
    );
    pushNotification(
      'interview',
      `Interview ${status.toLowerCase()}`,
      `Interview with ${existing?.candidateName ?? 'candidate'} was marked as ${status}.`,
      { targetTab: 'applications' }
    );
    showToast(`Interview marked as ${status}`);
  };

  const broadcastConversations = (next: Conversation[]) => {
    channelRef.current?.postMessage({ type: 'SYNC_CONVERSATIONS', conversations: next });
  };

  const currentChatName =
    user?.name || (userMode === 'recruiter' ? 'Hiring Team' : seekerProfile.fullName);

  const handleSendMessage = (conversationId: string, text: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderRole: userMode,
      senderName: currentChatName,
      text,
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      readByCandidate: userMode === 'candidate',
      readByRecruiter: userMode === 'recruiter',
    };

    setConversations((prev) => {
      const next = prev.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              messages: [...conv.messages, newMsg],
              updatedAt: Date.now(),
            }
          : conv
      );
      broadcastConversations(next);
      return next;
    });
  };

  const handleTyping = (conversationId: string) => {
    channelRef.current?.postMessage({
      type: 'TYPING',
      conversationId,
      senderRole: userMode,
      senderName: currentChatName.split(' ')[0],
    });
  };

  const handleMarkConversationRead = (conversationId: string) => {
    setConversations((prev) => {
      let changed = false;
      const next = prev.map((conv) => {
        if (conv.id !== conversationId) return conv;
        const messages = conv.messages.map((msg) => {
          if (userMode === 'candidate' && !msg.readByCandidate) {
            changed = true;
            return { ...msg, readByCandidate: true };
          }
          if (userMode === 'recruiter' && !msg.readByRecruiter) {
            changed = true;
            return { ...msg, readByRecruiter: true };
          }
          return msg;
        });
        return changed ? { ...conv, messages } : conv;
      });
      if (changed) {
        broadcastConversations(next);
        return next;
      }
      return prev;
    });
  };

  const handleOpenConversationForApplication = (app: Application) => {
    const existing = conversations.find((c) => c.id === `conv-${app.id}`);
    if (existing) {
      setActiveConversationId(existing.id);
    } else {
      const job = allJobs.find((j) => j.id === app.jobId);
      const company = job ? getCompany(job.companyId) : COMPANIES[0];
      const newConv: Conversation = {
        id: `conv-${app.id}`,
        jobId: app.jobId,
        jobTitle: job?.title ?? 'Open Role',
        companyName: company.name,
        companyInitials: company.initials,
        candidateName: app.fullName,
        candidateEmail: app.email,
        recruiterName: `${company.name} Hiring Team`,
        messages: [
          {
            id: `msg-init-${Date.now()}`,
            senderRole: userMode,
            senderName: currentChatName,
            text:
              userMode === 'recruiter'
                ? `Hi ${app.fullName.split(' ')[0]}, thanks for applying to ${job?.title ?? 'our role'} at ${company.name}! Let us know when you’re free to connect.`
                : `Hello! I recently applied for the ${job?.title ?? 'open'} position and would love to stay connected about next steps.`,
            timestamp: new Date().toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            }),
            readByCandidate: userMode === 'candidate',
            readByRecruiter: userMode === 'recruiter',
          },
        ],
        updatedAt: Date.now(),
      };
      setConversations((prev) => {
        const next = [newConv, ...prev];
        broadcastConversations(next);
        return next;
      });
      setActiveConversationId(newConv.id);
    }
    setFullDetailJobId(null);
    setActiveTab('messages');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSeedSampleConversations = () => {
    const now = Date.now();
    const samples: Conversation[] = [
      {
        id: 'conv-sample-1',
        jobId: 'job-01',
        jobTitle: 'Senior Frontend Engineer',
        companyName: 'Meridian Cloud',
        companyInitials: 'MC',
        candidateName: user?.name || seekerProfile.fullName,
        candidateEmail: user?.email || seekerProfile.email,
        recruiterName: 'Sarah Jenkins',
        updatedAt: now,
        messages: [
          {
            id: 'm1',
            senderRole: 'recruiter',
            senderName: 'Sarah Jenkins',
            text: 'Hi! Our engineering team really enjoyed reviewing your React & TypeScript experience for the Senior Frontend Engineer role.',
            timestamp: '10:12 AM',
            readByCandidate: false,
            readByRecruiter: true,
          },
          {
            id: 'm2',
            senderRole: 'recruiter',
            senderName: 'Sarah Jenkins',
            text: 'Would you be open to a 45-minute technical intro later this week?',
            timestamp: '10:13 AM',
            readByCandidate: false,
            readByRecruiter: true,
          },
        ],
      },
      {
        id: 'conv-sample-2',
        jobId: 'job-03',
        jobTitle: 'Staff Machine Learning Engineer',
        companyName: 'Cobalt Health AI',
        companyInitials: 'CH',
        candidateName: user?.name || seekerProfile.fullName,
        candidateEmail: user?.email || seekerProfile.email,
        recruiterName: 'David Park',
        updatedAt: now - 3600_000,
        messages: [
          {
            id: 'm3',
            senderRole: 'candidate',
            senderName: user?.name || seekerProfile.fullName,
            text: 'Thank you for shortlisting my application! I am excited to discuss your clinical AI evaluation pipelines.',
            timestamp: 'Yesterday',
            readByCandidate: true,
            readByRecruiter: true,
          },
          {
            id: 'm4',
            senderRole: 'recruiter',
            senderName: 'David Park',
            text: 'Fantastic — I will send over the video meeting link shortly.',
            timestamp: 'Yesterday',
            readByCandidate: false,
            readByRecruiter: true,
          },
        ],
      },
    ];
    setConversations(samples);
    broadcastConversations(samples);
    setActiveConversationId(samples[0].id);
    showToast('Loaded sample real-time conversations');
  };

  const unreadMessagesCount = useMemo(
    () =>
      conversations.reduce(
        (sum, conv) =>
          sum +
          conv.messages.filter((msg) =>
            userMode === 'candidate'
              ? msg.senderRole === 'recruiter' && !msg.readByCandidate
              : msg.senderRole === 'candidate' && !msg.readByRecruiter
          ).length,
        0
      ),
    [conversations, userMode]
  );

  const handleSeedSampleApplications = () => {
    const applicantName = user?.name || seekerProfile.fullName;
    const applicantEmail = user?.email || seekerProfile.email;
    const resumeFile = savedResume?.name || 'Alex_Morgan_Resume.pdf';
    const resumeSize = savedResume?.sizeLabel || '248 KB';

    const samples: Application[] = [
      {
        id: 'app-sample-1',
        jobId: 'job-01',
        fullName: applicantName,
        email: applicantEmail,
        phone: seekerProfile.phone,
        portfolioUrl: '',
        resumeName: resumeFile,
        resumeSizeLabel: resumeSize,
        coverNote: 'Built scalable React & TypeScript dashboards with strong accessibility focus.',
        appliedAt: 'Dec 28, 2026',
        status: 'Selected',
      },
      {
        id: 'app-sample-2',
        jobId: 'job-03',
        fullName: applicantName,
        email: applicantEmail,
        phone: seekerProfile.phone,
        portfolioUrl: '',
        resumeName: resumeFile,
        resumeSizeLabel: resumeSize,
        coverNote: 'Excited to contribute to safe clinical NLP and AI workflows.',
        appliedAt: 'Dec 26, 2026',
        status: 'Shortlisted',
      },
      {
        id: 'app-sample-3',
        jobId: 'job-11',
        fullName: applicantName,
        email: applicantEmail,
        phone: seekerProfile.phone,
        portfolioUrl: '',
        resumeName: resumeFile,
        resumeSizeLabel: resumeSize,
        coverNote: 'Strong analytical background in risk modeling and compliance.',
        appliedAt: 'Dec 29, 2026',
        status: 'Applied',
      },
      {
        id: 'app-sample-4',
        jobId: 'job-14',
        fullName: applicantName,
        email: applicantEmail,
        phone: seekerProfile.phone,
        portfolioUrl: '',
        resumeName: resumeFile,
        resumeSizeLabel: resumeSize,
        coverNote: 'Applied for digital brand campaign leadership opportunity.',
        appliedAt: 'Dec 22, 2026',
        status: 'Rejected',
      },
    ];
    setApplications(samples);
    showToast('Loaded sample applications showing all 4 statuses');
  };

  const handleWithdrawApplication = (applicationId: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== applicationId));
    showToast('Application withdrawn');
  };

  const handleCreateJob = (job: Job) => {
    setCustomJobs((prev) => [job, ...prev]);
    setPostJobOpen(false);
    setSelectedJobId(job.id);
    if (userMode === 'recruiter') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('jobs');
      setFilters(DEFAULT_FILTERS);
    }
    const company = getCompany(job.companyId);
    pushNotification(
      'new_job',
      `New ${job.category} job posted`,
      `${job.title} at ${company.name} ($${job.salaryMin}k – $${job.salaryMax}k · ${job.workMode}).`,
      { targetTab: 'jobs', targetJobId: job.id }
    );
    showToast(`Published "${job.title}" to JOBORA`);
  };

  const handleDeleteJob = (jobId: string) => {
    setCustomJobs((prev) => prev.filter((j) => j.id !== jobId));
    setSavedIds((prev) => prev.filter((id) => id !== jobId));
    setFavoriteIds((prev) => prev.filter((id) => id !== jobId));
    showToast('Job posting removed');
  };

  const customJobIds = useMemo(() => new Set(customJobs.map((j) => j.id)), [customJobs]);

  const handleQuickSearch = (term: string) => {
    if (term === 'Remote') {
      setFilters((prev) => ({
        ...prev,
        workModes: prev.workModes.includes('Remote') ? prev.workModes : ['Remote'],
      }));
    } else {
      setFilters((prev) => ({ ...prev, search: term }));
    }
    setActiveTab('jobs');
    const board = document.getElementById('job-board');
    if (board) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleCategory = (category: JobCategory) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [category],
    }));
    setActiveTab('jobs');
    const board = document.getElementById('job-results');
    if (board) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFilterByCompany = (companyId: string) => {
    setFullDetailJobId(null);
    setSelectedCompanyProfileId(null);
    setActiveTab('jobs');
    setFilters({ ...DEFAULT_FILTERS, companyId });
    setMobileDetailOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFollowCompany = (companyId: string) => {
    const company = getCompany(companyId);
    setFollowedCompanyIds((prev) => {
      const exists = prev.includes(companyId);
      showToast(exists ? `Unfollowed ${company.name}` : `Following ${company.name}`);
      return exists ? prev.filter((id) => id !== companyId) : [...prev, companyId];
    });
  };

  const openCompanyProfile = (companyId: string) => {
    setFullDetailJobId(null);
    setSelectedCompanyProfileId(companyId);
    setActiveTab('companies');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedCompanyProfile = selectedCompanyProfileId
    ? COMPANIES.find((c) => c.id === selectedCompanyProfileId) ?? null
    : null;

  const openFullJobPage = (jobId: string) => {
    setSelectedJobId(jobId);
    setFullDetailJobId(jobId);
    setMobileDetailOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fullDetailJob = useMemo(
    () => (fullDetailJobId ? allJobs.find((j) => j.id === fullDetailJobId) ?? null : null),
    [allJobs, fullDetailJobId]
  );

  const relatedJobs = useMemo(() => {
    if (!fullDetailJob) return [];
    return allJobs
      .filter((j) => j.id !== fullDetailJob.id)
      .sort((a, b) => {
        const scoreA =
          (a.category === fullDetailJob.category ? 10 : 0) +
          (a.workMode === fullDetailJob.workMode ? 3 : 0);
        const scoreB =
          (b.category === fullDetailJob.category ? 10 : 0) +
          (b.workMode === fullDetailJob.workMode ? 3 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 3);
  }, [allJobs, fullDetailJob]);

  const verifiedCompaniesCount = COMPANIES.filter((c) => c.verified).length;
  const remoteCount = allJobs.filter((j) => j.workMode === 'Remote').length;
  const activeCompany = filters.companyId ? getCompany(filters.companyId) : null;

  return (
    <>
      {showSplash && (
        <SplashScreen key={splashKey} onComplete={handleSplashComplete} />
      )}

      {page === 'welcome' && (
        <WelcomeScreen
          totalJobs={allJobs.length}
          verifiedCompaniesCount={verifiedCompaniesCount}
          remoteCount={remoteCount}
          onGetStarted={() => {
            setPage('app');
            window.scrollTo({ top: 0 });
          }}
          onOpenLogin={() => {
            setPage('login');
            window.scrollTo({ top: 0 });
          }}
          onOpenSignup={() => openRegisterPage('candidate')}
          onReplayIntro={handleReplaySplash}
        />
      )}

      {page === 'login' && (
        <LoginPage
          onBack={() => setPage('welcome')}
          onSuccess={(authenticatedUser) =>
            handleAuthenticate(authenticatedUser, 'login')
          }
          onOpenSignup={() => openRegisterPage('candidate')}
          onOpenOtpLogin={() => {
            setPendingOtpUser(user);
            setPage('otp');
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      {page === 'register' && (
        <RegisterPage
          initialType={registerInitialType}
          onBack={() => setPage('welcome')}
          onSwitchToLogin={() => {
            setPage('login');
            window.scrollTo({ top: 0 });
          }}
          onSuccess={handleRegistrationComplete}
        />
      )}

      {page === 'otp' && (
        <OtpVerificationPage
          pendingUser={pendingOtpUser}
          onBack={() => setPage(pendingOtpUser ? 'register' : 'login')}
          onVerified={handleOtpVerified}
        />
      )}

      {page === 'app' && (
        <div className={`app-shell ${showSplash ? '' : 'app-reveal'}`}>
      <Navbar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setFullDetailJobId(null);
          setSelectedCompanyProfileId(null);
          setActiveTab(tab);
          setMobileDetailOpen(false);
        }}
        userMode={userMode}
        onUserModeChange={(mode) => {
          setUserMode(mode);
          setFullDetailJobId(null);
          setActiveTab('dashboard');
          showToast(
            mode === 'recruiter'
              ? 'Switched to Employer Dashboard'
              : 'Switched to Job Seeker Dashboard'
          );
        }}
        savedCount={savedIds.length}
        applicationsCount={applications.length}
        unreadMessagesCount={unreadMessagesCount}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onClearNotifications={handleClearNotifications}
        onOpenNotification={handleOpenNotification}
        user={user}
        onOpenPostJob={() => setPostJobOpen(true)}
        onOpenAuth={() => {
          setPage('login');
          window.scrollTo({ top: 0 });
        }}
        onSignOut={handleSignOut}
      />

      {activeTab === 'jobs' && !fullDetailJob && (
        <HeroSearch
          keyword={filters.search}
          companyQuery={filters.companyQuery}
          location={filters.location}
          companies={COMPANIES}
          locations={uniqueLocations}
          totalJobs={allJobs.length}
          verifiedCompaniesCount={verifiedCompaniesCount}
          remoteCount={remoteCount}
          onKeywordChange={(val) => setFilters((prev) => ({ ...prev, search: val }))}
          onCompanyQueryChange={(val) =>
            setFilters((prev) => ({ ...prev, companyQuery: val, companyId: null }))
          }
          onLocationChange={(val) => setFilters((prev) => ({ ...prev, location: val }))}
          onQuickSearch={handleQuickSearch}
        />
      )}

      <main id="job-board" className="main-content">
        <div className="container">
          {userMode === 'recruiter' && (activeTab === 'jobs' || activeTab === 'companies') && (
            <div className="recruiter-banner">
              <div className="recruiter-banner-text">
                <div className="recruiter-banner-icon">
                  <Briefcase size={20} />
                </div>
                <div>
                  <h3>Recruiter Hiring Console</h3>
                  <p>
                    Reach verified candidates with transparent salary bands. New listings go live instantly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPostJobOpen(true)}
              >
                <Plus size={16} /> Publish New Role
              </button>
            </div>
          )}

          {fullDetailJob ? (
            <JobDetailsPage
              job={fullDetailJob}
              company={getCompany(fullDetailJob.companyId)}
              relatedJobs={relatedJobs}
              companies={COMPANIES}
              saved={savedIds.includes(fullDetailJob.id)}
              applied={appliedJobIds.has(fullDetailJob.id)}
              appliedAt={applications.find((a) => a.jobId === fullDetailJob.id)?.appliedAt}
              onBack={() => setFullDetailJobId(null)}
              onToggleSave={() => handleToggleSave(fullDetailJob.id)}
              onApply={() => setApplyModalJob(fullDetailJob)}
              onSelectRelatedJob={(jobId) => openFullJobPage(jobId)}
              onFilterByCompany={openCompanyProfile}
            />
          ) : (
            <>
          {activeTab === 'dashboard' && userMode === 'recruiter' && (
            <EmployerDashboard
              user={user}
              jobs={allJobs}
              customJobIds={customJobIds}
              companies={COMPANIES}
              applications={applications}
              interviews={interviews}
              seekerProfile={seekerProfile}
              savedResume={savedResume}
              onOpenPostJob={() => setPostJobOpen(true)}
              onInspectJob={(jobId) => openFullJobPage(jobId)}
              onDeleteJob={handleDeleteJob}
              onUpdateApplicationStatus={handleUpdateApplicationStatus}
              onSaveRecruiterNote={handleSaveRecruiterNote}
              onSaveInterview={handleSaveInterview}
              onUpdateInterviewStatus={handleUpdateInterviewStatus}
              onMessageCandidate={handleOpenConversationForApplication}
              onSeedApplicants={handleSeedSampleApplications}
              onToast={showToast}
            />
          )}

          {activeTab === 'dashboard' && userMode === 'candidate' && (
            <SeekerDashboard
              user={user}
              jobs={allJobs}
              companies={COMPANIES}
              savedIds={savedIds}
              applications={applications}
              savedResume={savedResume}
              onUploadResume={(resume) => {
                setSavedResume(resume);
                showToast(`Saved "${resume.name}" as your default resume`);
              }}
              onPreviewResume={() => setPreviewResumeOpen(true)}
              onRemoveResume={() => {
                setSavedResume(null);
                showToast('Removed saved default resume');
              }}
              onToggleSave={handleToggleSave}
              onQuickApply={(job) => setApplyModalJob(job)}
              onInspectJob={(jobId) => openFullJobPage(jobId)}
              onSearchAllJobs={(query, location) => {
                setFilters({ ...DEFAULT_FILTERS, search: query, location });
                setActiveTab('jobs');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSelectCategory={(category) => {
                setFilters({ ...DEFAULT_FILTERS, categories: [category] });
                setActiveTab('jobs');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateTab={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenOtp={() => {
                setPendingOtpUser(user);
                setPage('otp');
                window.scrollTo({ top: 0 });
              }}
            />
          )}

          {activeTab === 'saved' && (
            <SavedJobsView
              savedJobs={savedJobsList}
              companies={COMPANIES}
              appliedJobIds={appliedJobIds}
              favoriteIds={favoriteIds}
              savedNotes={savedNotes}
              onToggleSave={handleToggleSave}
              onToggleFavorite={handleToggleFavorite}
              onUpdateNote={handleUpdateNote}
              onClearAllSaved={handleClearAllSaved}
              onApplyJob={(job) => setApplyModalJob(job)}
              onOpenJobDetails={(jobId) => openFullJobPage(jobId)}
              onExploreJobs={() => {
                setActiveTab('jobs');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'jobs' && (
            <>
              <CategoryShowcase
                jobs={allJobs}
                activeCategories={filters.categories}
                onSelectCategory={handleToggleCategory}
                compact
                title="Browse Categories"
                subtitle="Click any industry to filter open roles instantly."
              />

              <div className="board-layout">
                <FilterSidebar
                  filters={filters}
                  allJobs={allJobs}
                  locations={uniqueLocations}
                  mobileOpen={mobileFiltersOpen}
                  onChange={setFilters}
                  onReset={() => setFilters(DEFAULT_FILTERS)}
                  activeFilterCount={activeFilterCount}
                />

                <div id="job-results">
                  {activeCompany && (
                    <div className="active-company-banner">
                      <span>
                        Showing open roles at <strong>{activeCompany.name}</strong>
                      </span>
                      <button
                        type="button"
                        className="reset-btn"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        onClick={() => setFilters((prev) => ({ ...prev, companyId: null }))}
                      >
                        <X size={13} /> Clear
                      </button>
                    </div>
                  )}

                  {(filters.search.trim() ||
                    filters.companyQuery.trim() ||
                    filters.location.trim() ||
                    filters.minSalary > 0 ||
                    filters.maxSalary > 0 ||
                    filters.workModes.length > 0 ||
                    filters.experienceLevels.length > 0 ||
                    filters.employmentTypes.length > 0 ||
                    filters.categories.length > 0 ||
                    filters.verifiedOnly) && (
                    <div className="active-search-chips" aria-label="Active filters">
                      {filters.search.trim() && (
                        <button
                          type="button"
                          className="search-active-chip"
                          onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                        >
                          <span>Keyword: <strong>{filters.search.trim()}</strong></span>
                          <X size={13} />
                        </button>
                      )}
                      {filters.companyQuery.trim() && (
                        <button
                          type="button"
                          className="search-active-chip"
                          onClick={() => setFilters((prev) => ({ ...prev, companyQuery: '' }))}
                        >
                          <span>Company: <strong>{filters.companyQuery.trim()}</strong></span>
                          <X size={13} />
                        </button>
                      )}
                      {filters.location.trim() && (
                        <button
                          type="button"
                          className="search-active-chip"
                          onClick={() => setFilters((prev) => ({ ...prev, location: '' }))}
                        >
                          <span>Location: <strong>{filters.location.trim()}</strong></span>
                          <X size={13} />
                        </button>
                      )}
                      {(filters.minSalary > 0 || filters.maxSalary > 0) && (
                        <button
                          type="button"
                          className="search-active-chip"
                          onClick={() =>
                            setFilters((prev) => ({ ...prev, minSalary: 0, maxSalary: 0 }))
                          }
                        >
                          <span>
                            Salary:{' '}
                            <strong>
                              {filters.minSalary > 0 && filters.maxSalary > 0
                                ? `$${filters.minSalary}k–$${filters.maxSalary}k`
                                : filters.minSalary > 0
                                  ? `$${filters.minSalary}k+`
                                  : `Up to $${filters.maxSalary}k`}
                            </strong>
                          </span>
                          <X size={13} />
                        </button>
                      )}
                      {filters.workModes.map((mode) => (
                        <button
                          key={`mode-${mode}`}
                          type="button"
                          className="search-active-chip"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              workModes: prev.workModes.filter((m) => m !== mode),
                            }))
                          }
                        >
                          <span>Mode: <strong>{mode}</strong></span>
                          <X size={13} />
                        </button>
                      ))}
                      {filters.experienceLevels.map((level) => (
                        <button
                          key={`exp-${level}`}
                          type="button"
                          className="search-active-chip"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              experienceLevels: prev.experienceLevels.filter((l) => l !== level),
                            }))
                          }
                        >
                          <span>Exp: <strong>{level}</strong></span>
                          <X size={13} />
                        </button>
                      ))}
                      {filters.employmentTypes.map((type) => (
                        <button
                          key={`type-${type}`}
                          type="button"
                          className="search-active-chip"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              employmentTypes: prev.employmentTypes.filter((t) => t !== type),
                            }))
                          }
                        >
                          <span>Type: <strong>{type}</strong></span>
                          <X size={13} />
                        </button>
                      ))}
                      {filters.categories.map((cat) => (
                        <button
                          key={`cat-${cat}`}
                          type="button"
                          className="search-active-chip"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              categories: prev.categories.filter((c) => c !== cat),
                            }))
                          }
                        >
                          <span>Category: <strong>{cat}</strong></span>
                          <X size={13} />
                        </button>
                      ))}
                      {filters.verifiedOnly && (
                        <button
                          type="button"
                          className="search-active-chip"
                          onClick={() => setFilters((prev) => ({ ...prev, verifiedOnly: false }))}
                        >
                          <span><strong>Verified Only</strong></span>
                          <X size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="reset-btn"
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                      >
                        Reset all
                      </button>
                    </div>
                  )}

                  <div className="results-toolbar">
                    <div className="results-summary">
                      Showing <strong className="tabular">{filteredJobs.length}</strong>{' '}
                      {filteredJobs.length === 1 ? 'role' : 'roles'}
                      {filters.search && (
                        <>
                          {' '}
                          for <strong>“{filters.search}”</strong>
                        </>
                      )}
                    </div>

                    <div className="toolbar-right">
                      {activeTab === 'jobs' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm mobile-filter-btn"
                          onClick={() => setMobileFiltersOpen((prev) => !prev)}
                        >
                          <SlidersHorizontal size={14} />
                          Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                        </button>
                      )}
                      <select
                        className="sort-select"
                        value={filters.sortBy}
                        aria-label="Sort jobs"
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            sortBy: e.target.value as FilterState['sortBy'],
                          }))
                        }
                      >
                        <option value="recommended">Sort: Recommended</option>
                        <option value="newest">Sort: Most Recent</option>
                        <option value="salary-high">Sort: Highest Salary</option>
                      </select>
                    </div>
                  </div>

                  {filteredJobs.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">
                        <Search size={26} />
                      </div>
                      <h3>No matching roles found</h3>
                      <p>
                        Try broadening your search terms, clearing filters, or switching work modes.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="job-list">
                      {filteredJobs.map((job) => (
                        <JobCard
                          key={job.id}
                          job={job}
                          company={getCompany(job.companyId)}
                          selected={selectedJob?.id === job.id}
                          saved={savedIds.includes(job.id)}
                          applied={appliedJobIds.has(job.id)}
                          onSelect={() => {
                            setSelectedJobId(job.id);
                            setMobileDetailOpen(true);
                          }}
                          onToggleSave={() => handleToggleSave(job.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <JobDetailPanel
                  job={selectedJob}
                  company={selectedCompany}
                  saved={selectedJob ? savedIds.includes(selectedJob.id) : false}
                  applied={selectedJob ? appliedJobIds.has(selectedJob.id) : false}
                  mobileOpen={mobileDetailOpen}
                  onCloseMobile={() => setMobileDetailOpen(false)}
                  onToggleSave={() => selectedJob && handleToggleSave(selectedJob.id)}
                  onApply={() => selectedJob && setApplyModalJob(selectedJob)}
                  onOpenFullPage={() => selectedJob && openFullJobPage(selectedJob.id)}
                  onFilterByCompany={openCompanyProfile}
                />
              </div>
            </>
          )}

          {activeTab === 'companies' &&
            (selectedCompanyProfile ? (
              <CompanyProfilePage
                company={selectedCompanyProfile}
                jobs={allJobs.filter((j) => j.companyId === selectedCompanyProfile.id)}
                savedIds={savedIds}
                appliedJobIds={appliedJobIds}
                following={followedCompanyIds.includes(selectedCompanyProfile.id)}
                onToggleFollow={() => handleToggleFollowCompany(selectedCompanyProfile.id)}
                onBack={() => setSelectedCompanyProfileId(null)}
                onToggleSave={handleToggleSave}
                onApplyJob={(job) => setApplyModalJob(job)}
                onOpenJobDetails={(jobId) => openFullJobPage(jobId)}
              />
            ) : (
              <CompaniesView
                companies={COMPANIES}
                jobs={allJobs}
                followedCompanyIds={followedCompanyIds}
                onToggleFollow={handleToggleFollowCompany}
                onViewCompanyProfile={openCompanyProfile}
                onViewCompanyJobs={handleFilterByCompany}
              />
            ))}

          {activeTab === 'applications' && (
            <ApplicationsView
              applications={applications}
              interviews={interviews}
              jobs={allJobs}
              companies={COMPANIES}
              onExploreJobs={() => setActiveTab('jobs')}
              onOpenJobDetails={(jobId) => openFullJobPage(jobId)}
              onUpdateStatus={handleUpdateApplicationStatus}
              onWithdraw={handleWithdrawApplication}
              onMessageEmployer={handleOpenConversationForApplication}
              onSeedSample={handleSeedSampleApplications}
              onToast={showToast}
            />
          )}

          {activeTab === 'messages' && (
            <MessagingView
              conversations={conversations}
              activeConversationId={activeConversationId}
              userMode={userMode}
              currentUserName={currentChatName}
              typingInfo={typingInfo}
              onSelectConversation={(id) => setActiveConversationId(id)}
              onSendMessage={handleSendMessage}
              onTyping={handleTyping}
              onMarkRead={handleMarkConversationRead}
              onSeedConversations={handleSeedSampleConversations}
              onInspectJob={(jobId) => openFullJobPage(jobId)}
            />
          )}

          {activeTab === 'profile' && (
            <ProfilePage
              profile={seekerProfile}
              verified={Boolean(user?.verified)}
              savedResume={savedResume}
              onUpdateProfile={handleUpdateProfile}
              onUploadResume={(resume) => {
                setSavedResume(resume);
                showToast(`Saved "${resume.name}" as your default resume`);
              }}
              onPreviewResume={() => setPreviewResumeOpen(true)}
              onRemoveResume={() => {
                setSavedResume(null);
                showToast('Removed saved default resume');
              }}
              onOpenOtp={() => {
                setPendingOtpUser(user);
                setPage('otp');
                window.scrollTo({ top: 0 });
              }}
              onToast={showToast}
            />
          )}

          {activeTab === 'admin' && (
            <AdminDashboard
              users={adminUsers}
              companies={effectiveCompanies}
              employerStatuses={employerStatuses}
              employerVerifiedOverrides={employerVerifiedOverrides}
              jobs={allJobsIncludingModerated}
              jobModeration={jobModeration}
              reports={adminReports}
              dbStats={{
                ...dbService.getStorageStats(),
                registeredAuthCount: authService.getRegisteredCount(),
                activeSession: Boolean(authService.getSession() || user),
              }}
              onToggleUserVerified={(userId) => {
                setAdminUsers((prev) =>
                  prev.map((u) => (u.id === userId ? { ...u, verified: !u.verified } : u))
                );
                showToast('Updated user verification status');
              }}
              onToggleUserStatus={(userId) => {
                setAdminUsers((prev) =>
                  prev.map((u) =>
                    u.id === userId
                      ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' }
                      : u
                  )
                );
                showToast('Updated user account status');
              }}
              onDeleteUser={(userId) => {
                setAdminUsers((prev) => prev.filter((u) => u.id !== userId));
                showToast('User removed from directory');
              }}
              onToggleEmployerVerified={(companyId, current) => {
                setEmployerVerifiedOverrides((prev) => ({ ...prev, [companyId]: !current }));
                showToast(!current ? 'Employer verified across JOBORA' : 'Employer verification revoked');
              }}
              onToggleEmployerStatus={(companyId) => {
                setEmployerStatuses((prev) => ({
                  ...prev,
                  [companyId]: (prev[companyId] ?? 'Active') === 'Active' ? 'Suspended' : 'Active',
                }));
                showToast('Updated employer status');
              }}
              onSetJobModeration={(jobId, status) => {
                setJobModeration((prev) => ({ ...prev, [jobId]: status }));
                showToast(`Job marked as ${status}`);
              }}
              onInspectJob={(jobId) => openFullJobPage(jobId)}
              onUpdateReportStatus={(reportId, status) => {
                setAdminReports((prev) =>
                  prev.map((r) => (r.id === reportId ? { ...r, status } : r))
                );
                showToast(`Report updated to ${status}`);
              }}
              onExportDatabaseBackup={() => {
                dbService.exportJson({
                  customJobs,
                  savedIds,
                  favoriteIds,
                  savedNotes,
                  applications,
                  interviews,
                  conversations,
                  notifications,
                  followedCompanyIds,
                  adminUsers,
                  adminReports,
                  jobModeration,
                  employerStatuses,
                  employerVerifiedOverrides,
                  user,
                  savedResume: savedResume ? stripDataUrlForStorage(savedResume) : null,
                  seekerProfile,
                });
                showToast('Exported complete JOBORA database backup (JSON)');
              }}
              onResetDatabase={() => {
                dbService.clearAll();
                window.location.reload();
              }}
              onToast={showToast}
            />
          )}
            </>
          )}
        </div>
      </main>

      <Footer
        onTabChange={(tab) => {
          setFullDetailJobId(null);
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenPostJob={() => setPostJobOpen(true)}
        onReplaySplash={handleReplaySplash}
        onShowWelcome={() => setPage('welcome')}
        onShowLogin={() => {
          setPage('login');
          window.scrollTo({ top: 0 });
        }}
        onShowRegister={() => openRegisterPage(userMode)}
        onShowOtp={() => {
          setPendingOtpUser(user);
          setPage('otp');
          window.scrollTo({ top: 0 });
        }}
      />

      {applyModalJob && (
        <ApplyModal
          job={applyModalJob}
          company={getCompany(applyModalJob.companyId)}
          user={user}
          savedResume={savedResume}
          onSaveDefaultResume={(resume) => setSavedResume(resume)}
          onClose={() => setApplyModalJob(null)}
          onSubmit={handleSubmitApplication}
        />
      )}

      {postJobOpen && (
        <PostJobModal
          companies={COMPANIES}
          onClose={() => setPostJobOpen(false)}
          onCreate={handleCreateJob}
        />
      )}

      {previewResumeOpen && savedResume && (
        <ResumePreviewModal
          resume={savedResume}
          onClose={() => setPreviewResumeOpen(false)}
          onReplace={(next) => setSavedResume(next)}
          onRemove={() => {
            setSavedResume(null);
            showToast('Removed saved default resume');
          }}
          onToast={showToast}
        />
      )}
        </div>
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onAuthenticate={handleAuthenticate}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} style={{ color: '#60a5fa' }} />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
