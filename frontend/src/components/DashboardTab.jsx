import React, { useState, useMemo, useEffect } from "react";
import {
  Search, Filter, Sparkles, Zap, SlidersHorizontal, Bookmark,
  BookmarkCheck, RefreshCw, CheckCircle2, ChevronDown, ChevronUp,
  MapPin, DollarSign, Globe, ExternalLink, Share2, Copy, Check
} from "lucide-react";
import JobCard from "./JobCard";

// Company avatar color palette
const AVATAR_COLORS = [
  ["#2563eb", "#3b82f6"],
  ["#0891b2", "#06b6d4"],
  ["#059669", "#10b981"],
  ["#d97706", "#f59e0b"],
  ["#7c3aed", "#8b5cf6"],
  ["#db2777", "#ec4899"],
  ["#4f46e5", "#6366f1"],
  ["#0284c7", "#38bdf8"],
];

function getAvatarColor(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function DashboardTab({
  stats, profile, isHunting, huntProgress, huntFilters,
  setHuntFilters, onStartHunt, bookmarks, onToggleBookmark
}) {
  const [searchTerm, setSearchTerm]         = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [sortBy, setSortBy]                 = useState("score-desc");
  const [onlyBookmarked, setOnlyBookmarked]   = useState(false);
  const [onlyRemote, setOnlyRemote]         = useState(false);
  const [onlyHighMatch, setOnlyHighMatch]   = useState(false);
  const [showFilters, setShowFilters]       = useState(false);
  const [selectedJobId, setSelectedJobId]   = useState(null);
  const [copiedLink, setCopiedLink]         = useState(false);

  const jobs = stats.latestMatchedJobs || [];

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      if (onlyBookmarked && !bookmarks.some(b => b.id === job.id || b.applyLink === job.applyLink)) return false;
      if (onlyHighMatch && (job.matchScore || 0) < 75) return false;
      if (onlyRemote) {
        const loc = (job.location || "").toLowerCase();
        const title = (job.title || "").toLowerCase();
        if (!loc.includes("remote") && !title.includes("remote")) return false;
      }
      if (selectedPlatform !== "all" && job.platform?.toLowerCase() !== selectedPlatform.toLowerCase()) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        if (!job.title?.toLowerCase().includes(q)
          && !job.company?.toLowerCase().includes(q)
          && !job.location?.toLowerCase().includes(q)
          && !job.matchedSkills?.some(s => s.toLowerCase().includes(q))) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === "score-desc") return (b.matchScore || 0) - (a.matchScore || 0);
      if (sortBy === "score-asc")  return (a.matchScore || 0) - (b.matchScore || 0);
      if (sortBy === "title-asc")  return (a.title || "").localeCompare(b.title || "");
      if (sortBy === "company-asc")return (a.company || "").localeCompare(b.company || "");
      return 0;
    });
  }, [jobs, searchTerm, selectedPlatform, sortBy, onlyBookmarked, onlyRemote, onlyHighMatch, bookmarks]);

  // Keep first job selected by default if available
  useEffect(() => {
    if (filteredJobs.length > 0) {
      if (!selectedJobId || !filteredJobs.some(j => (j.id || j.applyLink) === selectedJobId)) {
        setSelectedJobId(filteredJobs[0].id || filteredJobs[0].applyLink);
      }
    } else {
      setSelectedJobId(null);
    }
  }, [filteredJobs]);

  const activeJob = useMemo(() => {
    return filteredJobs.find(j => (j.id || j.applyLink) === selectedJobId) || filteredJobs[0] || null;
  }, [filteredJobs, selectedJobId]);

  const activeScore = activeJob?.matchScore || 0;
  const [activeFrom, activeTo] = activeJob ? getAvatarColor(activeJob.company || "J") : ["#2563eb", "#3b82f6"];
  const isActiveBookmarked = activeJob ? bookmarks.some(b => b.id === activeJob.id || b.applyLink === activeJob.applyLink) : false;

  const handleCopyLink = () => {
    if (activeJob?.applyLink) {
      navigator.clipboard.writeText(activeJob.applyLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div style={{ animation: "smoothFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)" }}>

      {/* ── Top Search & Filter Bar (Simplify Navigation Header) ── */}
      <section className="command-strip">
        <div className="search-command-input">
          <Search size={15} className="search-command-icon" />
          <input
            type="text"
            placeholder="Search job title, skill, or employer (e.g. Frontend Engineer, Stripe)…"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Filter Toggle */}
        <button
          type="button"
          className={`btn-secondary ${showFilters ? "active" : ""}`}
          onClick={() => setShowFilters(!showFilters)}
          style={{ height: 40, borderRadius: 10 }}
        >
          <SlidersHorizontal size={13} />
          <span>Filters</span>
          {showFilters ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>

        {/* Scan Now */}
        <button
          type="button"
          className="btn-primary"
          onClick={onStartHunt}
          disabled={isHunting}
          style={{ height: 40, borderRadius: 10, padding: "0 18px" }}
        >
          {isHunting ? (
            <>
              <RefreshCw size={13} style={{ animation: "spin 1s linear infinite" }} />
              <span>Scanning…</span>
            </>
          ) : (
            <>
              <Zap size={13} />
              <span>Find Live Jobs</span>
            </>
          )}
        </button>
      </section>

      {/* ── Quick Filter Pills Strip ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <div className="filter-pills-group">
          <button
            type="button"
            className={`pill-filter ${selectedPlatform === "all" && !onlyRemote && !onlyHighMatch && !onlyBookmarked ? "active" : ""}`}
            onClick={() => {
              setSelectedPlatform("all");
              setOnlyRemote(false);
              setOnlyHighMatch(false);
              setOnlyBookmarked(false);
            }}
          >
            All Jobs ({jobs.length})
          </button>

          <button
            type="button"
            className={`pill-filter ${onlyHighMatch ? "active" : ""}`}
            onClick={() => setOnlyHighMatch(!onlyHighMatch)}
          >
            <Sparkles size={11} />
            75%+ Match
          </button>

          <button
            type="button"
            className={`pill-filter ${onlyRemote ? "active" : ""}`}
            onClick={() => setOnlyRemote(!onlyRemote)}
          >
            Remote
          </button>

          <button
            type="button"
            className={`pill-filter ${onlyBookmarked ? "active" : ""}`}
            onClick={() => setOnlyBookmarked(!onlyBookmarked)}
          >
            <Bookmark size={11} />
            Saved ({bookmarks.length})
          </button>

          {["remotive", "arbeitnow"].map(plat => (
            <button
              key={plat}
              type="button"
              className={`pill-filter ${selectedPlatform === plat ? "active" : ""}`}
              onClick={() => setSelectedPlatform(selectedPlatform === plat ? "all" : plat)}
            >
              {plat.charAt(0).toUpperCase() + plat.slice(1)}
            </button>
          ))}
        </div>

        <select
          className="form-select"
          style={{ width: "auto", padding: "5px 12px", fontSize: 12.5, height: 32, borderRadius: "var(--r-full)" }}
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
        >
          <option value="score-desc">Highest Match</option>
          <option value="score-asc">Lowest Match</option>
          <option value="title-asc">Role Title (A–Z)</option>
          <option value="company-asc">Company (A–Z)</option>
        </select>
      </div>

      {/* ── Optional Filters Drawer ── */}
      {showFilters && (
        <section className="scraper-drawer">
          <div className="scraper-drawer-title">
            <SlidersHorizontal size={13} color="var(--accent)" />
            <span>Search Parameters & Crawler Overrides</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            <div className="form-field">
              <label className="form-label">Role Keyword</label>
              <input
                type="text" className="form-input"
                placeholder="e.g. React, Python, Full Stack"
                value={huntFilters.keyword}
                onChange={e => setHuntFilters({ ...huntFilters, keyword: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Location Scope</label>
              <select
                className="form-select"
                value={huntFilters.country}
                onChange={e => setHuntFilters({ ...huntFilters, country: e.target.value })}
              >
                <option value="">All Regions</option>
                <option value="remote">Remote Only</option>
                <option value="india">India Only</option>
                <option value="global">Global (Excl. India)</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Opportunity Format</label>
              <select
                className="form-select"
                value={huntFilters.type}
                onChange={e => setHuntFilters({ ...huntFilters, type: e.target.value })}
              >
                <option value="">All Formats</option>
                <option value="internship">Internships Only</option>
                <option value="job">Full-time Positions</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {/* ── Live Scanner Banner ── */}
      {isHunting && (
        <div className="scraper-live-banner">
          <div className="scraper-live-banner-text">
            <RefreshCw size={14} color="var(--accent)" style={{ animation: "spin 1s linear infinite" }} />
            <span>{huntProgress[huntProgress.length - 1] || "Scanning live job endpoints & matching skills…"}</span>
          </div>
          <div className="progress-track-slim">
            <div className="progress-track-fill" />
          </div>
        </div>
      )}

      {/* ── THE SIMPLIFY SPLIT-PANE VIEW ── */}
      {filteredJobs.length > 0 ? (
        <div className="simplify-split-layout">

          {/* Left Column: Job Cards Feed */}
          <div className="simplify-list-pane">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px 6px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>
                Recommended Jobs
              </span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {filteredJobs.length} results
              </span>
            </div>

            {filteredJobs.map((job, idx) => {
              const jId = job.id || job.applyLink;
              const isSelected = activeJob && (activeJob.id || activeJob.applyLink) === jId;
              const isBkm = bookmarks.some(b => b.id === job.id || b.applyLink === job.applyLink);

              return (
                <JobCard
                  key={jId || idx}
                  job={job}
                  isSelected={isSelected}
                  isBookmarked={isBkm}
                  onToggleBookmark={onToggleBookmark}
                  onSelect={() => setSelectedJobId(jId)}
                />
              );
            })}
          </div>

          {/* Right Column: Live Job Detail & Match Preview */}
          {activeJob ? (
            <div className="simplify-detail-pane">

              {/* Header */}
              <div className="simplify-detail-header">
                <div className="simplify-detail-title-group">
                  <div
                    className="simplify-detail-logo"
                    style={{ background: `linear-gradient(135deg, ${activeFrom}, ${activeTo})` }}
                  >
                    {(activeJob.company || "J").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="simplify-detail-title">{activeJob.title}</h2>
                    <div className="simplify-detail-sub">
                      <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>
                        {activeJob.company || "Confidential"}
                      </span>
                      <span style={{ color: "var(--accent)", display: "inline-flex" }}>
                        <CheckCircle2 size={13} />
                      </span>
                      <span>·</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                        <MapPin size={12} /> {activeJob.location || "Remote"}
                      </span>
                      {activeJob.salary && activeJob.salary !== "Not specified" && (
                        <>
                          <span>·</span>
                          <span style={{ color: "var(--green)", fontWeight: 700 }}>
                            {activeJob.salary}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="simplify-detail-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onToggleBookmark(activeJob)}
                    title={isActiveBookmarked ? "Remove bookmark" : "Save role"}
                    style={{ height: 38 }}
                  >
                    {isActiveBookmarked ? (
                      <><BookmarkCheck size={14} color="var(--amber)" /> Saved</>
                    ) : (
                      <><Bookmark size={14} /> Save</>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleCopyLink}
                    title="Copy direct application link"
                    style={{ height: 38 }}
                  >
                    {copiedLink ? <><Check size={14} color="var(--green)" /> Copied</> : <><Copy size={14} /> Share</>}
                  </button>

                  <a
                    href={activeJob.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ height: 38, padding: "0 20px", borderRadius: 10, textDecoration: "none" }}
                  >
                    Quick Apply
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>

              {/* Simplify Match Breakdown Section */}
              <div className="simplify-match-breakdown">
                <div className="simplify-match-header">
                  <div className="simplify-match-title">
                    <Sparkles size={15} color="var(--accent)" />
                    <span>Why You Match</span>
                  </div>
                  <span
                    className="match-score-badge"
                    style={{
                      fontSize: 12,
                      background: activeScore >= 75 ? "var(--green-dim)" : "var(--accent-dim)",
                      color: activeScore >= 75 ? "var(--green-bright)" : "var(--accent-bright)",
                      borderColor: activeScore >= 75 ? "rgba(16,185,129,0.3)" : "var(--border-accent)"
                    }}
                  >
                    {activeScore}% Overall Fit
                  </span>
                </div>

                {/* Groq Explanation */}
                {activeJob.whyThisFitsYou && activeJob.whyThisFitsYou.length > 0 && (
                  <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    {activeJob.whyThisFitsYou[0]}
                  </p>
                )}

                {/* Matched Skills */}
                {activeJob.matchedSkills && activeJob.matchedSkills.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-muted)", marginBottom: 8 }}>
                      Matched Profile Skills
                    </div>
                    <div className="simplify-skills-grid">
                      {activeJob.matchedSkills.map((sk, idx) => (
                        <span key={idx} className="simplify-skill-pill">
                          <CheckCircle2 size={11} />
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Role Description */}
              <div className="simplify-description-section">
                <h4>About this Role</h4>
                <div
                  className="simplify-description-body"
                  dangerouslySetInnerHTML={{
                    __html: activeJob.description || "<p>No description provided by source board.</p>"
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon">📡</span>
          <h3 className="empty-title">No jobs found in this view</h3>
          <p className="empty-desc">
            {jobs.length === 0
              ? "Run the live scanner to crawl current listings and calculate candidate fit scores."
              : "No positions matched your active search filters. Try clearing some filters."}
          </p>
          {jobs.length === 0 && (
            <button type="button" className="btn-primary" onClick={onStartHunt} disabled={isHunting}>
              <Zap size={14} /> Find Live Jobs
            </button>
          )}
        </div>
      )}
    </div>
  );
}
