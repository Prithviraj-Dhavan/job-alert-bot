import React, { useState, useMemo } from "react";
import { 
  Activity, 
  Send, 
  Clock, 
  Calendar, 
  Search, 
  Filter, 
  Sparkles, 
  Zap, 
  SlidersHorizontal,
  Bookmark,
  CheckCircle2,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import JobCard from "./JobCard";

export default function DashboardTab({ 
  stats, 
  profile, 
  isHunting, 
  huntProgress, 
  huntFilters, 
  setHuntFilters, 
  onStartHunt, 
  bookmarks, 
  onToggleBookmark, 
  onViewJobDetails 
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [sortBy, setSortBy] = useState("score-desc");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [scoreFilter, setScoreFilter] = useState(0);

  const jobs = stats.latestMatchedJobs || [];

  // Filter & Sort Logic
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Bookmark filter
      if (onlyBookmarked && !bookmarks.some((b) => b.id === job.id || b.applyLink === job.applyLink)) {
        return false;
      }

      // Score filter
      if (job.matchScore < scoreFilter) {
        return false;
      }

      // Platform filter
      if (selectedPlatform !== "all" && job.platform?.toLowerCase() !== selectedPlatform.toLowerCase()) {
        return false;
      }

      // Search term filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const titleMatch = job.title?.toLowerCase().includes(query);
        const companyMatch = job.company?.toLowerCase().includes(query);
        const locMatch = job.location?.toLowerCase().includes(query);
        const skillMatch = job.matchedSkills?.some((s) => s.toLowerCase().includes(query));
        if (!titleMatch && !companyMatch && !locMatch && !skillMatch) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "score-desc") return (b.matchScore || 0) - (a.matchScore || 0);
      if (sortBy === "score-asc") return (a.matchScore || 0) - (b.matchScore || 0);
      if (sortBy === "title-asc") return (a.title || "").localeCompare(b.title || "");
      if (sortBy === "company-asc") return (a.company || "").localeCompare(b.company || "");
      return 0;
    });
  }, [jobs, searchTerm, selectedPlatform, sortBy, onlyBookmarked, scoreFilter, bookmarks]);

  const topMatchScore = jobs.length > 0 ? Math.max(...jobs.map((j) => j.matchScore || 0)) : 0;

  return (
    <div>
      {/* ── 1. Telemetry Metric Cards ─────────────────────────────────────── */}
      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Engine Uptime</span>
            <div className="metric-icon-wrap violet">
              <Activity size={18} />
            </div>
          </div>
          <div className="metric-value">{stats.uptime || "0s"}</div>
          <div className="metric-subtext">
            <span>Daemon active on localhost</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Alerts Dispatched</span>
            <div className="metric-icon-wrap emerald">
              <Send size={18} />
            </div>
          </div>
          <div className="metric-value">{stats.totalAlertsSent || 0}</div>
          <div className="metric-subtext">
            <span>Successful email notifications</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Peak Match Quality</span>
            <div className="metric-icon-wrap cyan">
              <Sparkles size={18} />
            </div>
          </div>
          <div className="metric-value">{topMatchScore}%</div>
          <div className="metric-subtext">
            <span>{jobs.length} total active candidates</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Automation Schedule</span>
            <div className="metric-icon-wrap amber">
              <Clock size={18} />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: "19px", color: "var(--amber)" }}>
            {stats.nextRun || "Daily 9:00 AM IST"}
          </div>
          <div className="metric-subtext">
            <span>Automated node-cron stream</span>
          </div>
        </div>
      </section>

      {/* ── 2. Live Scraper Control Console ──────────────────────────────── */}
      <section className="glass-panel scraper-console">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <Zap size={18} color="var(--cyan)" />
            <h2 className="panel-title">Real-Time Scraper & Matching Control</h2>
          </div>
          {stats.lastRun && (
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              Last executed: {new Date(stats.lastRun).toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <div className="glass-panel-body">
          <div className="scraper-grid">
            <div className="form-field">
              <label className="form-label">
                <Search size={13} />
                Role Keyword Filter Override
              </label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. React, Python, Full Stack (Leave empty for default)" 
                value={huntFilters.keyword}
                onChange={(e) => setHuntFilters({ ...huntFilters, keyword: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">
                <Filter size={13} />
                Location Scope
              </label>
              <select 
                className="form-select"
                value={huntFilters.country}
                onChange={(e) => setHuntFilters({ ...huntFilters, country: e.target.value })}
              >
                <option value="">Default Profile Settings</option>
                <option value="remote">Remote Roles Only</option>
                <option value="india">India Only</option>
                <option value="global">Global (Exclude India)</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">
                <SlidersHorizontal size={13} />
                Opportunity Format
              </label>
              <select 
                className="form-select"
                value={huntFilters.type}
                onChange={(e) => setHuntFilters({ ...huntFilters, type: e.target.value })}
              >
                <option value="">Default Profile Settings</option>
                <option value="internship">Internships Only</option>
                <option value="job">Full-time / Regular Jobs</option>
              </select>
            </div>

            <div>
              <button 
                type="button" 
                className="btn-primary" 
                onClick={onStartHunt} 
                disabled={isHunting}
                style={{ width: "100%", height: "44px" }}
              >
                {isHunting ? (
                  <>
                    <RefreshCw size={16} className="spin" style={{ animation: "spin 1s linear infinite" }} />
                    <span>Searching APIs...</span>
                  </>
                ) : (
                  <>
                    <Zap size={16} />
                    <span>Run Job Scraper</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Stepper Progress Box */}
          {huntProgress.length > 0 && (
            <div className="progress-box">
              <div className="progress-header">
                <span>Scraper Execution Pipeline</span>
                <span>{isHunting ? "Scanning..." : "Completed"}</span>
              </div>
              <div className="steps-track">
                {huntProgress.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`stepper-step ${idx === huntProgress.length - 1 && isHunting ? "active" : "done"}`}
                  >
                    <div className="stepper-dot" />
                    <span>{msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 3. Live Job Radar Feed Toolbar ────────────────────────────────── */}
      <section className="feed-toolbar">
        {/* Search Bar */}
        <div className="search-box-wrap">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search matching jobs by title, company, skill..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Platform Filters */}
        <div className="filter-pills-group">
          <button 
            type="button"
            className={`pill-filter ${selectedPlatform === "all" ? "active" : ""}`}
            onClick={() => setSelectedPlatform("all")}
          >
            All Platforms ({jobs.length})
          </button>
          <button 
            type="button"
            className={`pill-filter ${selectedPlatform === "remotive" ? "active" : ""}`}
            onClick={() => setSelectedPlatform("remotive")}
          >
            Remotive
          </button>
          <button 
            type="button"
            className={`pill-filter ${selectedPlatform === "arbeitnow" ? "active" : ""}`}
            onClick={() => setSelectedPlatform("arbeitnow")}
          >
            Arbeitnow
          </button>
          <button 
            type="button"
            className={`pill-filter ${onlyBookmarked ? "active" : ""}`}
            onClick={() => setOnlyBookmarked(!onlyBookmarked)}
          >
            <Bookmark size={12} />
            Bookmarks ({bookmarks.length})
          </button>
        </div>

        {/* Sort and Score Threshold Select */}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <select 
            className="form-select"
            style={{ width: "auto", padding: "8px 12px", fontSize: "12.5px" }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="score-desc">Highest Match First</option>
            <option value="score-asc">Lowest Match First</option>
            <option value="title-asc">Job Title (A-Z)</option>
            <option value="company-asc">Company (A-Z)</option>
          </select>
        </div>
      </section>

      {/* ── 4. Job Cards Grid ─────────────────────────────────────────────── */}
      {filteredJobs.length > 0 ? (
        <section className="job-cards-list">
          {filteredJobs.map((job, idx) => {
            const isBookmarked = bookmarks.some((b) => b.id === job.id || b.applyLink === job.applyLink);
            return (
              <JobCard 
                key={job.id || idx}
                job={job}
                isBookmarked={isBookmarked}
                onToggleBookmark={onToggleBookmark}
                onViewDetails={onViewJobDetails}
              />
            );
          })}
        </section>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📡</div>
          <h3 className="empty-title">No Matching Jobs in Current View</h3>
          <p className="empty-desc">
            {jobs.length === 0 
              ? "Run the scraper above to query live APIs and score available listings against your skills."
              : "No jobs matched your active filters or search terms. Try loosening search criteria."}
          </p>
          {jobs.length === 0 && (
            <button 
              type="button" 
              className="btn-primary" 
              onClick={onStartHunt} 
              disabled={isHunting}
            >
              <Zap size={15} />
              <span>Launch Live Job Scrape</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
