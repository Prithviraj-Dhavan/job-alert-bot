import React from "react";
import {
  X,
  MapPin,
  ExternalLink,
  DollarSign,
  Globe,
  Calendar,
  Sparkles,
  CheckCircle2,
  Copy,
  Bookmark,
  BookmarkCheck,
  TrendingUp
} from "lucide-react";

const AVATAR_COLORS = [
  ["#2563eb","#3b82f6"],["#0891b2","#06b6d4"],["#059669","#10b981"],
  ["#d97706","#f59e0b"],["#7c3aed","#8b5cf6"],["#db2777","#ec4899"],
  ["#4f46e5","#6366f1"],["#0284c7","#38bdf8"],
];

function getAvatarColor(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function JobModal({
  job,
  isOpen,
  onClose,
  onCopyLink,
  isBookmarked,
  onToggleBookmark
}) {
  if (!isOpen || !job) return null;

  const score = job.matchScore || 0;
  const scoreClass = score >= 80 ? "excellent" : score >= 50 ? "good" : "low";
  const [from, to] = getAvatarColor(job.company || "J");

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-dialog-header">
          <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
            <div
              className="company-logo"
              style={{
                width: 46, height: 46, fontSize: 19, borderRadius: 12,
                background: `linear-gradient(135deg, ${from}, ${to})`,
                flexShrink: 0
              }}
            >
              {(job.company || "J").charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: 17, marginBottom: 3, letterSpacing: "-0.025em" }}>
                {job.title}
              </h2>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-muted)", fontSize: 13 }}>
                <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>{job.company}</span>
                <span>·</span>
                <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <MapPin size={12} /> {job.location || "Remote"}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>
            <span className={`match-score-badge ${scoreClass}`}>
              {score >= 80 && <TrendingUp size={11} style={{ marginRight: 3 }} />}
              {score}% Match
            </span>
            <button type="button" className="modal-close-btn" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-dialog-body">

          {/* Info grid */}
          <div className="info-grid">
            <div>
              <div className="info-cell-label">Compensation</div>
              <div className="info-cell-value" style={{ color: "var(--green)" }}>
                <DollarSign size={13} />
                {job.salary && job.salary !== "Not specified" ? job.salary : "Competitive"}
              </div>
            </div>
            <div>
              <div className="info-cell-label">Platform</div>
              <div className="info-cell-value" style={{ color: "var(--teal)" }}>
                <Globe size={13} />
                {job.platform || "API Feed"}
              </div>
            </div>
            <div>
              <div className="info-cell-label">Posted</div>
              <div className="info-cell-value">
                <Calendar size={13} />
                {job.postedAgo || "Recently"}
              </div>
            </div>
            {job.semanticScore && (
              <div>
                <div className="info-cell-label">Vector Score</div>
                <div className="info-cell-value" style={{ color: "var(--violet-text)" }}>
                  {job.semanticScore}% semantic
                </div>
              </div>
            )}
          </div>

          {/* AI explanation */}
          {job.whyThisFitsYou && job.whyThisFitsYou.length > 0 && (
            <div style={{
              marginBottom: 22,
              padding: "14px 16px",
              background: "var(--accent-dim)",
              borderRadius: "var(--r-lg)",
              border: "1px solid var(--border-accent)",
              borderLeft: "3px solid var(--accent)"
            }}>
              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: 10
              }}>
                <h4 style={{
                  fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.07em",
                  color: "var(--accent-text)", margin: 0,
                  display: "flex", alignItems: "center", gap: 7, fontWeight: 700
                }}>
                  <Sparkles size={13} />
                  Groq AI · Why This Fits You
                </h4>
                {job.verdict && (
                  <span style={{
                    fontSize: 11, background: "var(--bg-elevated)",
                    color: "var(--text-secondary)", padding: "2px 9px",
                    borderRadius: "var(--r-full)", fontWeight: 600,
                    border: "1px solid var(--border-default)"
                  }}>
                    {job.verdict}
                  </span>
                )}
              </div>
              <ul style={{
                margin: 0, paddingLeft: 18,
                color: "var(--text-primary)", fontSize: "13.5px", lineHeight: 1.65
              }}>
                {job.whyThisFitsYou.map((reason, idx) => (
                  <li key={idx} style={{ marginBottom: 4 }}>{reason}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Matched skills */}
          {job.matchedSkills && job.matchedSkills.length > 0 && (
            <div style={{ marginBottom: 22 }}>
              <h4 style={{
                fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.07em",
                color: "var(--text-muted)", marginBottom: 10,
                display: "flex", alignItems: "center", gap: 6, fontWeight: 700
              }}>
                <CheckCircle2 size={13} color="var(--green)" />
                Matched Skills
              </h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {job.matchedSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: "4px 11px",
                      background: "var(--accent-dim)",
                      color: "var(--accent-text)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      borderRadius: "var(--r-md)",
                      fontSize: 12.5, fontWeight: 600,
                      display: "flex", alignItems: "center", gap: 5
                    }}
                  >
                    <CheckCircle2 size={11} color="var(--green)" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Full description */}
          <div>
            <h4 style={{
              fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.07em",
              color: "var(--text-muted)", marginBottom: 12, fontWeight: 700
            }}>
              Role Description
            </h4>
            <div
              style={{
                background: "var(--bg-elevated)",
                padding: "16px 18px",
                borderRadius: "var(--r-lg)",
                border: "1px solid var(--border-subtle)",
                maxHeight: 300,
                overflowY: "auto",
                fontSize: 13.5,
                lineHeight: 1.75,
                color: "var(--text-secondary)"
              }}
              dangerouslySetInnerHTML={{
                __html: job.description || "<p>No description provided by the source board.</p>"
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="modal-dialog-footer">
          <button type="button" className="btn-secondary" onClick={() => onCopyLink(job.applyLink)}>
            <Copy size={13} />
            Copy Link
          </button>
          <button type="button" className="btn-secondary" onClick={() => onToggleBookmark(job)}>
            {isBookmarked ? <><BookmarkCheck size={13} /> Bookmarked</> : <><Bookmark size={13} /> Save Job</>}
          </button>
          <a href={job.applyLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
            Quick Apply
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </div>
  );
}
