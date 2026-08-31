import React from "react";
import { 
  Building2, 
  MapPin, 
  ExternalLink, 
  DollarSign, 
  Globe, 
  Calendar, 
  Bookmark, 
  BookmarkCheck,
  Eye,
  Sparkles
} from "lucide-react";

export default function JobCard({ 
  job, 
  isBookmarked, 
  onToggleBookmark, 
  onViewDetails 
}) {
  const score = job.matchScore || 0;
  
  // Dynamic color for score gauge
  let strokeColor = "#10b981"; // emerald for >= 80
  let scoreClass = "text-emerald";
  if (score < 50) {
    strokeColor = "#f43f5e"; // rose
    scoreClass = "text-rose";
  } else if (score < 80) {
    strokeColor = "#06b6d4"; // cyan
    scoreClass = "text-cyan";
  }

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Clean description snippet
  const cleanDescription = (job.description || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const companyInitial = (job.company || "J").charAt(0).toUpperCase();

  return (
    <div className="job-card">
      <div className="job-card-top">
        <div className="company-avatar-title">
          <div className="company-logo">
            {companyInitial}
          </div>
          <div className="job-title-company">
            <h3 title={job.title}>{job.title}</h3>
            <div className="company-loc">
              <span>{job.company || "Unknown Company"}</span>
              <span>•</span>
              <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                <MapPin size={12} />
                {job.location || "Remote"}
              </span>
            </div>
          </div>
        </div>

        {/* Circular Match Gauge */}
        <div className="match-gauge-circle" title={`${score}% Match Score`}>
          <svg width="48" height="48" viewBox="0 0 48 48">
            <circle
              className="gauge-bg"
              cx="24"
              cy="24"
              r={radius}
              strokeWidth="4"
              fill="transparent"
            />
            <circle
              className="gauge-val"
              cx="24"
              cy="24"
              r={radius}
              strokeWidth="4"
              fill="transparent"
              stroke={strokeColor}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span className={`match-gauge-score-text ${scoreClass}`}>
            {score}%
          </span>
        </div>
      </div>

      {/* Meta Badges */}
      <div className="job-meta-badges">
        <span className="badge-tag badge-salary">
          <DollarSign size={11} />
          {job.salary && job.salary !== "Not specified" ? job.salary : "Competitive"}
        </span>
        <span className="badge-tag badge-platform">
          <Globe size={11} />
          {job.platform || "Direct"}
        </span>
        {job.postedAgo && (
          <span className="badge-tag badge-date">
            <Calendar size={11} />
            {job.postedAgo}
          </span>
        )}
      </div>

      {/* Description Snippet */}
      {cleanDescription && (
        <p className="job-snippet">
          {cleanDescription.slice(0, 160)}
          {cleanDescription.length > 160 ? "..." : ""}
        </p>
      )}

      {/* Matched Skills Chips */}
      {job.matchedSkills && job.matchedSkills.length > 0 && (
        <div className="job-skills-chips">
          <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
            <Sparkles size={11} color="var(--cyan)" />
            Skills:
          </span>
          {job.matchedSkills.slice(0, 5).map((skill, idx) => (
            <span key={idx} className="skill-chip">
              {skill}
            </span>
          ))}
          {job.matchedSkills.length > 5 && (
            <span className="skill-chip" style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}>
              +{job.matchedSkills.length - 5}
            </span>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div className="job-card-actions">
        <div style={{ display: "flex", gap: 8 }}>
          <button 
            type="button"
            className="btn-icon" 
            title={isBookmarked ? "Remove from bookmarks" : "Save job"}
            onClick={() => onToggleBookmark(job)}
            style={{ color: isBookmarked ? "var(--amber)" : "var(--text-secondary)" }}
          >
            {isBookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
          </button>

          <button 
            type="button"
            className="btn-icon" 
            title="Inspect full details"
            onClick={() => onViewDetails(job)}
          >
            <Eye size={17} />
          </button>
        </div>

        <a 
          href={job.applyLink} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="apply-btn"
        >
          <span>Apply Now</span>
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}
