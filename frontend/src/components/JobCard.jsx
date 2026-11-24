import React from "react";
import {
  MapPin,
  ExternalLink,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  CheckCircle2,
  Calendar
} from "lucide-react";

// Company avatar color palette (deterministic from name)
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
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

export default function JobCard({
  job,
  isBookmarked,
  onToggleBookmark,
  isSelected,
  onSelect
}) {
  const score = job.matchScore || 0;
  const [from, to] = getAvatarColor(job.company || "J");

  const scoreClass =
    score >= 80 ? "excellent" : score >= 50 ? "good" : "low";

  const companyInitial = (job.company || "J").charAt(0).toUpperCase();

  const isRemote =
    (job.location || "").toLowerCase().includes("remote") ||
    (job.title || "").toLowerCase().includes("remote");

  return (
    <div
      className={`simplify-job-card ${isSelected ? "active" : ""}`}
      onClick={onSelect}
    >
      {/* Top section: Logo + Title/Company + Score Badge */}
      <div className="simplify-card-top">
        <div
          className="simplify-card-logo"
          style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        >
          {companyInitial}
        </div>
        <div className="simplify-card-info">
          <div className="simplify-card-title" title={job.title}>
            {job.title}
          </div>
          <div className="simplify-card-company">
            <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>
              {job.company || "Confidential"}
            </span>
            <span style={{ color: "var(--accent)", display: "inline-flex" }}>
              <CheckCircle2 size={11} />
            </span>
            <span>·</span>
            <MapPin size={11} />
            <span>{job.location || "Remote"}</span>
          </div>
        </div>

        {/* Simplify Match Badge */}
        <span className={`match-score-badge ${scoreClass}`} style={{ fontSize: 11, padding: "3px 9px" }}>
          <Sparkles size={10} />
          {score}%
        </span>
      </div>

      {/* Footer tags */}
      <div className="simplify-card-footer">
        <div className="simplify-card-tags">
          <span className="badge-tag badge-salary" style={{ fontSize: 11, padding: "2px 8px" }}>
            <DollarSign size={10} />
            {job.salary && job.salary !== "Not specified" ? job.salary : "Competitive"}
          </span>

          {isRemote && (
            <span
              className="badge-tag"
              style={{
                fontSize: 11,
                padding: "2px 8px",
                background: "rgba(16,185,129,0.08)",
                color: "var(--green-bright)",
                borderColor: "rgba(16,185,129,0.2)"
              }}
            >
              Remote
            </span>
          )}

          {job.platform && (
            <span
              className="badge-tag"
              style={{
                fontSize: 11,
                padding: "2px 8px",
                background: "var(--bg-elevated)",
                color: "var(--text-muted)",
                borderColor: "var(--border-subtle)"
              }}
            >
              {job.platform}
            </span>
          )}

          {job.postedAgo && (
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
              {job.postedAgo}
            </span>
          )}
        </div>

        {/* Quick Bookmark button */}
        <button
          type="button"
          className="btn-icon"
          style={{ width: 26, height: 26, borderRadius: 6 }}
          title={isBookmarked ? "Remove saved" : "Save job"}
          onClick={e => {
            e.stopPropagation();
            onToggleBookmark(job);
          }}
        >
          {isBookmarked ? (
            <BookmarkCheck size={13} color="var(--amber)" />
          ) : (
            <Bookmark size={13} />
          )}
        </button>
      </div>
    </div>
  );
}
