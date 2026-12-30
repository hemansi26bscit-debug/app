# JOBORA — Job Recruitment Platform

Professional job recruitment web application with a refined blue-and-white theme, built with React, Vite, and TypeScript.

## Features (Phase 1)

- **Premium Blue & White Design System** — crisp white cards, royal blue accents, deep navy headers, `Plus Jakarta Sans` + `Inter` typography, responsive desktop/tablet/mobile layouts.
- **Discovery & Live Filtering** — search by title, skill, or company; filter by location, department, work mode (Remote/Hybrid/On-site), experience level, employment type, minimum salary, and verified employers.
- **Split-Pane Job Details** — rich overview, core skills, responsibilities, requirements, benefits, and employer snapshot.
- **Quick Apply Flow** — validated application modal with resume filename upload and cover note.
- **Saved Jobs & Applications Tracker** — shortlist roles, track submitted applications, and withdraw anytime (persisted in `localStorage`).
- **Companies Directory** — browse vetted employers and filter directly into their open roles.
- **Recruiter Mode & Post a Job** — toggle Recruiter workspace and publish new listings live onto the job board.

## Features (Phase 2)

- **Animated Splash Screen** (`src/components/SplashScreen.tsx`) — deep sapphire-to-royal-blue gradient backdrop, floating ambient light orbs, glassmorphic emblem with SVG stroke-draw logo animation, shimmer sweep, wordmark settle, hairline divider, *"Where ambition meets opportunity."* tagline, live progress bar with cycling status messages, Skip button, Footer **Replay Intro** trigger, and full `prefers-reduced-motion` support.

## Features (Phase 3)

- **Welcome Screen** (`src/components/WelcomeScreen.tsx`) — full-viewport split showcase combining crisp white typography with a sapphire blue preview panel featuring floating job & activity cards, live counts, and primary **Get Started**, **Log In**, and **Sign Up** actions.
- **Demo Auth Modal** (`src/components/AuthModal.tsx`) — tabbed Log In / Sign Up modal with validation, password visibility toggle, Candidate/Recruiter role selection, Navbar user avatar chip + Sign Out, and local browser session persistence (passwords are never stored).

## Features (Phase 4)

- **Secure Login Page** (`src/components/LoginPage.tsx`) — dedicated split-panel login experience featuring a sapphire security overview sidebar, validated email & password form, show/hide password toggle, Caps Lock warning, retry cooldown safeguard, **Remember my email** option (email only — never password), Candidate/Recruiter toggle, and an interactive **Forgot password?** reset request flow with confirmation state and resend timer.

## Features (Phase 5)

- **Separate Registration Forms** (`src/components/RegisterPage.tsx`) — dedicated registration page with tactile **Job Seeker** and **Job Employer** account-type switcher cards, contextual sapphire benefits panel, live **Password Strength Meter**, and tailored forms:
  - **Job Seeker:** personal details, professional headline, experience level, preferred work mode, live skill tag preview, optional resume filename picker, password confirmation, and terms check.
  - **Job Employer:** company details (name, industry, size, HQ, website), primary recruiter contact (name, role, work email, phone), password confirmation, hiring-authorization attestation, and terms check.

## Features (Phase 6)

- **OTP Verification** (`src/components/OtpVerificationPage.tsx`) — email and mobile SMS verification flow integrated after registration and accessible from the Login Page and Footer. Includes masked destination display, 6-digit auto-advancing inputs with full paste/arrow-key support, expiry timer (`03:00`), 30-second resend cooldown, shake animation on wrong entry, retry limit protection, clearly labeled local demo OTP preview + Auto-fill helper, and verified badge on the Navbar user chip.

## Features (Phase 7)

- **Modern Job Seeker Dashboard** (`src/components/SeekerDashboard.tsx`) — default landing workspace for candidates with a sapphire gradient hero banner, integrated role/location search bar, trending quick pills, 4 live KPI metric cards (Recommended Matches, Saved Roles, Applications Sent, Profile Strength %), smart match-score ranking highlighting overlapping skills, recommendation filter pills (`All Matches`, `Remote Only`, `$150k+ Salary`, `Ready to Apply`), Quick Apply & Details actions, Profile Readiness checklist, Recent Applications snapshot, and Quick Actions sidebar.

## Features (Phase 8)

- **3-Field Job Search Page** (`src/components/HeroSearch.tsx`) — independent **Keyword**, **Company**, and **Location** search fields with live autocomplete suggestions (`datalist`), keyboard shortcut (`/` to focus keyword, `Esc` to clear), clear buttons on every field, and removable active search chips directly above the results list.

## Features (Phase 9)

- **Industry Categories** (`src/components/CategoryShowcase.tsx`, `src/data/jobs.ts`) — first-class categories led by **IT**, **Banking**, **Marketing**, **Engineering**, and **Healthcare** (plus Product, Design, and Data & AI), backed by 15 curated roles, live open-role counts, dedicated icons, and one-click filtering across both the Job Seeker Dashboard and Discover Jobs search page.

## Features (Phase 10)

- **Advanced Filters Panel** (`src/components/FilterSidebar.tsx`) — dedicated filters for **Salary** (preset bands + synchronized min/max sliders), **Location** (dropdown with live counts), **Work Mode**, **Experience**, **Job Type**, and **Category** — each showing live role counts and removable active filter chips above the results list.

## Features (Phase 11)

- **Detailed Job Information Page** (`src/components/JobDetailsPage.tsx`) — full-page job breakdown featuring a sapphire hero banner with prominent **Apply Now** CTA, annual salary card, share/copy summary button, bookmark toggle, structured sections (About This Role, Key Responsibilities, Qualifications & Requirements, Required & Preferred Skills, Benefits & Total Rewards), bottom **Apply Now** prompt, sticky Role Summary & Employer Overview sidebar, and 3 similar job recommendations. Accessible from both the Dashboard **Details** button and the Discover Jobs split-pane **Open Full Job Information Page** button.

## Features (Phase 12)

- **Resume Upload & One-Click Apply** (`src/utils/resume.ts`, `src/components/ApplyModal.tsx`, `src/components/SeekerDashboard.tsx`) — drag-and-drop PDF/DOC/DOCX resume upload with format & 5 MB size validation, persistent default **My Resume** manager on the Job Seeker Dashboard (replace/remove anytime, linked to Profile Readiness), radio selector inside `ApplyModal` to apply with your saved resume or upload a tailored copy per role, automatic profile pre-fill, and resume metadata shown inside the Applications Tracker.

## Features (Phase 13)

- **Professional Job Seeker Profile** (`src/components/ProfilePage.tsx`) — sapphire cover banner with **profile photo upload** (2 MB validation, preview, remove, initials fallback), availability badge, editable personal info/bio/links, interactive **Work Experience** timeline (add/delete), **Education** timeline (add/delete), interactive **Skills** manager with quick-suggested chips, live **Profile Strength %** meter, and integrated **Resume / CV** shortcut — all persisted in `localStorage` and synced live with the Navbar & Dashboard matching.

## Features (Phase 14)

- **Resume Upload, Preview, Download & Replacement** (`src/components/ResumePreviewModal.tsx`, `src/utils/resume.ts`) — full resume lifecycle inside both the Job Seeker Dashboard and Profile Page: drag-and-drop upload, inline **PDF preview modal** (with structured metadata fallback for DOC/DOCX), one-click **Download**, instant **Replace** (toolbar button or drag-and-drop strip), and **Remove**. Files up to 1.5 MB persist as Data URLs in `localStorage` for reload-safe preview and download.

## Features (Phase 15)

- **Saved & Favorite Jobs Hub** (`src/components/SavedJobsView.tsx`) — dedicated saved jobs workspace with KPI strip (Total Bookmarked, Top Favorites, Ready to Apply, Avg. Top Salary), search bar, filter tabs (`All Saved`, `Favorites`, `Remote`, `Not Applied`, `Applied`), sorting (`Favorites First`, `Most Recent`, `Highest Salary`), separate **Star Favorite** toggle, inline **Personal Notes** per role, quick **Details** / **Apply Now** actions, and **Clear All** control — all persisted in `localStorage`.

## Features (Phase 16)

- **Application Status Tracking** (`src/components/ApplicationsView.tsx`, `src/utils/applicationStatus.ts`) — full tracking for **Applied**, **Shortlisted**, **Rejected**, and **Selected** statuses with a 5-card interactive KPI strip, search & filter pills, visual hiring-stage stepper (`Applied → Shortlisted → Selected`), clear `Rejected` outcome banner, live demo status switcher dropdown, semantic status pills synced to the Dashboard, and a one-click **Load Sample Tracker** button.

## Features (Phase 17)

- **Employer Dashboard** (`src/components/EmployerDashboard.tsx`) — dedicated hiring console displayed automatically in **Recruiter** mode with a sapphire header, **+ Post a New Job** CTA, 4 live KPI cards (Active Postings, Submitted Applicants, Shortlisted, Selected Hires), **Job Postings Management** (search, applicant count pills, View Details, Delete custom posts), and **Applicant Management Pipeline** (filter by role & status, search candidates, view resume metadata & cover notes, and one-click **Shortlist**, **Select**, or **Reject** actions synced live with the candidate's tracker).

## Features (Phase 18)

- **Rich Job Posting Builder** (`src/components/PostJobModal.tsx`) — 5-section employer posting modal with **Location** autocomplete, **Salary Range** with live published-band preview card, interactive **Required Skills** chip builder (Enter/comma + quick-add suggestions), interactive **Requirements** list builder (add/remove individual bullets), optional **Responsibilities & Benefits** fields, and **Featured / Urgent Hire** flags.

## Features (Phase 19)

- **Employer Candidate Review Modal** (`src/components/CandidateDetailModal.tsx`) — lets employers click any applicant (or the **Profile** / **Resume** buttons) inside `EmployerDashboard` to inspect:
  - **Candidate Profile:** photo/avatar, headline, contact links, summary, skills, work experience timeline, and education history.
  - **Resume Preview:** inline PDF viewer (when file bytes are stored locally) plus structured metadata fallback and one-click **Download**.
  - **Application Details:** role summary, salary band, visual hiring-stage stepper, cover note, **Shortlist / Select / Reject** decision controls, and private **Recruiter Evaluation Notes** persisted per application in `localStorage`.

## Features (Phase 20)

- **Interview Scheduling** (`src/components/ScheduleInterviewModal.tsx`, `src/utils/interview.ts`) — schedule and reschedule candidate interviews with **Date**, **Start Time**, **Duration**, **Format** (`Video Call`, `Phone Call`, `In-person`), **Meeting Link / Location** (including one-click video link generator & copy button), interviewer/host name, agenda notes, optional auto-shortlist, dedicated Employer **Interviews** tab (`Mark Completed` / `Cancel` / `Reschedule`), and live **Scheduled Interview** cards inside both the Candidate Applications Tracker and Candidate Review Modal.

## Features (Phase 21)

- **Real-Time Messaging System** (`src/components/MessagingView.tsx`) — split-pane chat connecting Employers and Job Seekers with live **cross-tab synchronization** via `BroadcastChannel` + `localStorage` fallback, typing indicator animations, read receipts (`CheckCheck`), live unread count badges in the Navbar, role-tailored quick reply chips, conversation search, mobile thread navigation, and one-click **Message** buttons from `EmployerDashboard`, `CandidateDetailModal`, and `ApplicationsView`.

## Features (Phase 22)

- **Smart Notification Center** (`src/components/NotificationCenter.tsx`) — bell dropdown inside the Navbar with live unread badge, category filter pills (`All`, `New Jobs`, `Applications`, `Interviews`, `Status`), automatic real-time alerts whenever new jobs are published, candidates apply, interviews are scheduled/updated, or application statuses change, click-to-navigate deep links, **Mark all read**, and **Clear all** — persisted in `localStorage`.

## Features (Phase 23)

- **Rich Company Profiles** (`src/components/CompanyLogoMark.tsx`, `src/components/CompanyProfilePage.tsx`, `src/components/CompaniesView.tsx`) — searchable company directory with industry & **Following** filters, custom geometric blue **SVG logo marks** per employer, full-page company profiles showcasing logo, tagline, mission statement, culture/benefits highlights, multiple office locations, company snapshot, **Follow Company** toggle (persisted in `localStorage`), and live **Available Jobs** list with Bookmark, Details, and Apply Now controls.

## Features (Phase 24)

- **Admin Dashboard** (`src/components/AdminDashboard.tsx`) — platform governance console accessible via the Navbar shield button and Footer link with live KPI cards, **CSV Export**, search/filter controls, and 4 dedicated tabs:
  - **Users:** verify/unverify accounts, suspend/reinstate, and delete users.
  - **Employers:** approve/revoke verified badges and suspend/activate organizations.
  - **Jobs:** moderation queue (`Approved`, `Flagged`, `Removed`) with direct **View** deep links.
  - **Reports:** safety & quality report queue with priority pills (`High`, `Medium`, `Low`) and `Investigate`, `Resolve`, and `Dismiss` workflow — all persisted in `localStorage`.

## Features (Phase 25 — Integration, Database, Auth & PWA)

- **Unified Database Service** (`src/services/db.ts`) — schema-versioned local snapshot store (`jobora_unified_db_v1`) connecting all modules, with storage metrics, **Backup JSON** export, and **Reset Demo DB** right inside the Admin Dashboard.
- **Salted Auth Service** (`src/services/auth.ts`) — Web Crypto SHA-256 salted credential hashing and session token lifecycle (local client-side demo; no external server required).
- **Live Cross-Module Sync** — Admin employer verification overrides reflect immediately across `Companies`, `CompanyProfilePage`, `JobCard`, and `JobDetailsPage`; Admin job removal hides listings from public search/dashboards; newly registered/verified accounts sync straight into the Admin Users table.
- **Mobile PWA & Build Optimization** (`public/manifest.webmanifest`, `vite.config.ts`) — installable web app manifest, blue theme color, overflow-safe mobile CSS, and Vite vendor code-splitting (`react` / `icons` chunks).

## Getting Started

```powershell
cd Source-Code
npm.cmd install
npm.cmd run dev
```

Build for production:

```powershell
npm.cmd run build
```

## Project Structure

- `src/types/job.ts` — TypeScript models for jobs, companies, applications, and filters.
- `src/data/jobs.ts` — curated employers, open roles, and formatting helpers.
- `src/components/` — modular UI components (`Navbar`, `HeroSearch`, `FilterSidebar`, `JobCard`, `JobDetailPanel`, `ApplyModal`, `PostJobModal`, `CompaniesView`, `ApplicationsView`, `Footer`).
- `src/index.css` — design tokens, layout, components, and responsive styles.
- `src/App.tsx` — state orchestration, filtering, sorting, and `localStorage` persistence.
