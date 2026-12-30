import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Search,
  Send,
  Star,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { formatPostedTime, formatSalaryRange } from '../data/jobs';
import type { Company, Job } from '../types/job';

interface SavedJobsViewProps {
  savedJobs: Job[];
  companies: Company[];
  appliedJobIds: Set<string>;
  favoriteIds: string[];
  savedNotes: Record<string, string>;
  onToggleSave: (jobId: string) => void;
  onToggleFavorite: (jobId: string) => void;
  onUpdateNote: (jobId: string, note: string) => void;
  onClearAllSaved: () => void;
  onApplyJob: (job: Job) => void;
  onOpenJobDetails: (jobId: string) => void;
  onExploreJobs: () => void;
}

type SavedTab = 'all' | 'favorites' | 'remote' | 'unapplied' | 'applied';
type SavedSort = 'favorites' | 'newest' | 'salary-high';

export function SavedJobsView({
  savedJobs,
  companies,
  appliedJobIds,
  favoriteIds,
  savedNotes,
  onToggleSave,
  onToggleFavorite,
  onUpdateNote,
  onClearAllSaved,
  onApplyJob,
  onOpenJobDetails,
  onExploreJobs,
}: SavedJobsViewProps) {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<SavedTab>('all');
  const [sortBy, setSortBy] = useState<SavedSort>('favorites');
  const [editingNoteJobId, setEditingNoteJobId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId) ?? companies[0];

  const favoriteCount = useMemo(
    () => savedJobs.filter((j) => favoriteIds.includes(j.id)).length,
    [savedJobs, favoriteIds]
  );

  const remoteCount = useMemo(
    () => savedJobs.filter((j) => j.workMode === 'Remote').length,
    [savedJobs]
  );

  const unappliedCount = useMemo(
    () => savedJobs.filter((j) => !appliedJobIds.has(j.id)).length,
    [savedJobs, appliedJobIds]
  );

  const avgMaxSalary = useMemo(() => {
    if (savedJobs.length === 0) return 0;
    const sum = savedJobs.reduce((acc, j) => acc + j.salaryMax, 0);
    return Math.round(sum / savedJobs.length);
  }, [savedJobs]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = savedJobs.filter((job) => {
      const isFav = favoriteIds.includes(job.id);
      const isApplied = appliedJobIds.has(job.id);

      if (tab === 'favorites' && !isFav) return false;
      if (tab === 'remote' && job.workMode !== 'Remote') return false;
      if (tab === 'unapplied' && isApplied) return false;
      if (tab === 'applied' && !isApplied) return false;

      if (q) {
        const company = getCompany(job.companyId);
        const hay = [
          job.title,
          company.name,
          job.category,
          job.location,
          job.workMode,
          ...job.skills,
          savedNotes[job.id] ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'newest') {
      sorted.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
    } else if (sortBy === 'salary-high') {
      sorted.sort((a, b) => b.salaryMax - a.salaryMax);
    } else {
      sorted.sort((a, b) => {
        const favA = favoriteIds.includes(a.id) ? 1 : 0;
        const favB = favoriteIds.includes(b.id) ? 1 : 0;
        if (favB !== favA) return favB - favA;
        return a.postedDaysAgo - b.postedDaysAgo;
      });
    }

    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedJobs, favoriteIds, appliedJobIds, savedNotes, tab, search, sortBy]);

  const openNoteEditor = (jobId: string) => {
    setEditingNoteJobId(jobId);
    setNoteDraft(savedNotes[jobId] ?? '');
  };

  const commitNote = (jobId: string) => {
    onUpdateNote(jobId, noteDraft.trim());
    setEditingNoteJobId(null);
    setNoteDraft('');
  };

  return (
    <section className="saved-jobs-page" aria-label="Saved and favorite jobs">
      {/* Header */}
      <div className="section-header">
        <div>
          <h2>Saved &amp; Favorite Jobs</h2>
          <p>
            Bookmark opportunities, star your top priorities, add personal notes, and apply when ready.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {savedJobs.length > 0 && (
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={onClearAllSaved}
            >
              <Trash2 size={14} /> Clear All
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onExploreJobs}>
            Explore More Jobs
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="stats-strip">
        <div className="metric-card">
          <div className="metric-label">Total Bookmarked</div>
          <div className="metric-value tabular">{savedJobs.length}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Top Favorites</div>
          <div className="metric-value tabular" style={{ color: 'var(--blue-700)' }}>
            {favoriteCount}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Ready to Apply</div>
          <div className="metric-value tabular" style={{ color: 'var(--sky-600)' }}>
            {unappliedCount}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Avg. Top Salary</div>
          <div className="metric-value tabular" style={{ color: 'var(--emerald-700)' }}>
            {avgMaxSalary > 0 ? `$${avgMaxSalary}k` : '—'}
          </div>
        </div>
      </div>

      {savedJobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Bookmark size={28} />
          </div>
          <h3>Your saved jobs list is empty</h3>
          <p>
            Tap the bookmark icon on any job card to save it here, mark favorites, and compare offers side by side.
          </p>
          <button type="button" className="btn btn-primary btn-lg" onClick={onExploreJobs}>
            Discover Jobs
          </button>
        </div>
      ) : (
        <>
          {/* Search + Tabs + Sort Toolbar */}
          <div className="saved-toolbar">
            <div className="saved-search-box">
              <Search size={16} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved jobs, companies, skills, or notes…"
                aria-label="Search saved jobs"
              />
              {search && (
                <button
                  type="button"
                  className="clear-input-btn"
                  aria-label="Clear saved search"
                  onClick={() => setSearch('')}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <select
              className="sort-select"
              value={sortBy}
              aria-label="Sort saved jobs"
              onChange={(e) => setSortBy(e.target.value as SavedSort)}
            >
              <option value="favorites">Sort: Favorites First</option>
              <option value="newest">Sort: Most Recent</option>
              <option value="salary-high">Sort: Highest Salary</option>
            </select>
          </div>

          <div className="dash-filter-pills" role="tablist" aria-label="Filter saved jobs">
            {(
              [
                { id: 'all', label: `All Saved (${savedJobs.length})` },
                { id: 'favorites', label: `Favorites (${favoriteCount})` },
                { id: 'remote', label: `Remote (${remoteCount})` },
                { id: 'unapplied', label: `Not Applied (${unappliedCount})` },
                {
                  id: 'applied',
                  label: `Applied (${savedJobs.length - unappliedCount})`,
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`filter-chip ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filteredJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Heart size={24} />
              </div>
              <h3>No saved roles match this filter</h3>
              <p>Try switching tabs or clearing your search query.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setTab('all');
                  setSearch('');
                }}
              >
                Show All Saved
              </button>
            </div>
          ) : (
            <div className="saved-grid">
              {filteredJobs.map((job) => {
                const company = getCompany(job.companyId);
                const isFav = favoriteIds.includes(job.id);
                const isApplied = appliedJobIds.has(job.id);
                const note = savedNotes[job.id];
                const isEditingNote = editingNoteJobId === job.id;

                return (
                  <article
                    key={job.id}
                    className={`saved-job-card ${isFav ? 'favorite' : ''}`}
                  >
                    <div className="saved-card-top">
                      <div className="job-card-identity">
                        <div
                          className="company-avatar"
                          style={{ background: company.accentBg, color: company.accentColor }}
                          aria-hidden="true"
                        >
                          {company.initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <button
                            type="button"
                            className="saved-job-title-btn"
                            onClick={() => onOpenJobDetails(job.id)}
                          >
                            {job.title}
                          </button>
                          <div className="job-company-row">
                            <span>{company.name}</span>
                            {company.verified && (
                              <BadgeCheck size={15} className="verified-icon" />
                            )}
                            <span aria-hidden="true">·</span>
                            <span>{job.category}</span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button
                          type="button"
                          className={`icon-btn ${isFav ? 'favorite-active' : ''}`}
                          aria-label={
                            isFav ? `Unfavorite ${job.title}` : `Mark ${job.title} as favorite`
                          }
                          title={isFav ? 'Remove from favorites' : 'Star as top favorite'}
                          onClick={() => onToggleFavorite(job.id)}
                        >
                          <Star size={16} fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn saved"
                          aria-label={`Remove ${job.title} from saved jobs`}
                          title="Remove bookmark"
                          onClick={() => onToggleSave(job.id)}
                        >
                          <Bookmark size={16} fill="currentColor" />
                        </button>
                      </div>
                    </div>

                    <div className="job-meta-row">
                      <span className="meta-item">
                        <MapPin size={14} style={{ color: 'var(--blue-600)' }} />
                        {job.workMode} · {job.location}
                      </span>
                      <span className="meta-item">
                        <Briefcase size={14} style={{ color: 'var(--text-muted)' }} />
                        {job.employmentType} · {job.experienceLevel}
                      </span>
                      <span className="meta-item">
                        <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                        {formatPostedTime(job.postedDaysAgo)}
                      </span>
                    </div>

                    <div className="job-tags-row">
                      {isFav && (
                        <span className="badge badge-navy">
                          <Star size={11} fill="currentColor" /> Favorite
                        </span>
                      )}
                      {isApplied && (
                        <span className="badge badge-emerald">
                          <CheckCircle2 size={12} /> Applied
                        </span>
                      )}
                      {job.skills.slice(0, 4).map((skill) => (
                        <span key={skill} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Personal Note */}
                    {isEditingNote ? (
                      <div className="saved-note-editor">
                        <textarea
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Add a personal reminder (e.g. ask about remote stipend, referral contact)…"
                          rows={2}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingNoteJobId(null)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => commitNote(job.id)}
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    ) : note ? (
                      <div className="saved-note-display">
                        <StickyNote size={14} style={{ color: 'var(--blue-700)', flexShrink: 0 }} />
                        <span>{note}</span>
                        <button
                          type="button"
                          className="forgot-link-btn"
                          onClick={() => openNoteEditor(job.id)}
                        >
                          Edit
                        </button>
                      </div>
                    ) : null}

                    <div className="saved-card-footer">
                      <span className="salary-text tabular">
                        {formatSalaryRange(job.salaryMin, job.salaryMax)}
                        <span style={{ fontWeight: 500, fontSize: 12, color: 'var(--text-muted)' }}>
                          {' '}
                          / yr
                        </span>
                      </span>

                      <div className="saved-card-actions">
                        {!isEditingNote && !note && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => openNoteEditor(job.id)}
                          >
                            <StickyNote size={14} /> Add Note
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onOpenJobDetails(job.id)}
                        >
                          Details
                        </button>
                        {isApplied ? (
                          <span className="badge badge-emerald" style={{ padding: '6px 11px' }}>
                            <CheckCircle2 size={13} /> Applied
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onApplyJob(job)}
                          >
                            <Send size={13} /> Apply Now
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
