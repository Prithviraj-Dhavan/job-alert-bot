import React from "react";
import { 
  X, 
  Building2, 
  MapPin, 
  ExternalLink, 
  DollarSign, 
  Globe, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  Share2,
  Copy
} from "lucide-react";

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
  let scoreBadgeColor = "rgba(16, 185, 129, 0.2)";
  let scoreTextColor = "#34d399";
  if (score < 50) {
    scoreBadgeColor = "rgba(244, 63, 94, 0.2)";
    scoreTextColor = "#fb7185";
  } else if (score < 80) {
    scoreBadgeColor = "rgba(6, 182, 212, 0.2)";
    scoreTextColor = "#38bdf8";
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-dialog-header">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="company-logo" style={{ width: 48, height: 48, fontSize: 20 }}>
              {(job.company || "J").charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: 18, marginBottom: 2 }}>{job.title}</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)", fontSize: 13 }}>
                <span style={{ fontWeight: 600 }}>{job.company}</span>
                <span>•</span>
                <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <MapPin size={12} />
                  {job.location}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div 
              style={{ 
                padding: "6px 14px", 
                borderRadius: "var(--radius-full)", 
                background: scoreBadgeColor, 
                color: scoreTextColor,
                fontWeight: 800,
                fontSize: 13,
                border: `1px solid ${scoreTextColor}44`
              }}
            >
              {score}% Match
            </div>

            <button 
              type="button" 
              className="btn-icon" 
              onClick={onClose}
              style={{ borderRadius: "50%" }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="modal-dialog-body">
          {/* Key Job Metadata Grid */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", 
            gap: 12, 
            marginBottom: 24,
            padding: 16,
            background: "rgba(10, 15, 36, 0.6)",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-subtle)"
          }}>
            <div>
              <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Compensation</span>
              <p style={{ fontWeight: 700, color: "var(--emerald)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                <DollarSign size={14} />
                {job.salary && job.salary !== "Not specified" ? job.salary : "Competitive"}
              </p>
            </div>
            <div>
              <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Source Platform</span>
              <p style={{ fontWeight: 600, color: "var(--cyan)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                <Globe size={14} />
                {job.platform || "API Feed"}
              </p>
            </div>
            <div>
              <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Posted Timeline</span>
              <p style={{ fontWeight: 600, color: "var(--text-primary)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                <Calendar size={14} />
                {job.postedAgo || "Recently"}
              </p>
            </div>
          </div>

          {/* Matched Skills Overview */}
          {job.matchedSkills && job.matchedSkills.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                <Sparkles size={14} color="var(--violet)" />
                Detected Skills Matching Your Resume
              </h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {job.matchedSkills.map((skill, idx) => (
                  <span 
                    key={idx} 
                    style={{ 
                      padding: "5px 12px", 
                      background: "rgba(139, 92, 246, 0.15)", 
                      color: "#c4b5fd", 
                      border: "1px solid rgba(139, 92, 246, 0.35)", 
                      borderRadius: 8, 
                      fontSize: 12,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: 5
                    }}
                  >
                    <CheckCircle2 size={12} color="var(--emerald)" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Full Job Description */}
          <div>
            <h4 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: 12 }}>
              Full Role Description
            </h4>
            <div 
              style={{ 
                background: "rgba(6, 9, 20, 0.6)", 
                padding: 20, 
                borderRadius: "var(--radius-md)", 
                border: "1px solid var(--border-subtle)",
                maxHeight: 320,
                overflowY: "auto",
                whiteSpace: "pre-wrap",
                fontSize: 13.5,
                lineHeight: 1.7,
                color: "var(--text-secondary)"
              }}
              dangerouslySetInnerHTML={{ 
                __html: job.description || "<p>No detailed description provided by the source board.</p>" 
              }}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="modal-dialog-footer">
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={() => onCopyLink(job.applyLink)}
          >
            <Copy size={14} />
            <span>Copy Link</span>
          </button>

          <button 
            type="button" 
            className="btn-secondary" 
            onClick={() => onToggleBookmark(job)}
          >
            <span>{isBookmarked ? "★ Bookmarked" : "☆ Save Job"}</span>
          </button>

          <a 
            href={job.applyLink} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn-primary"
          >
            <span>Direct Application</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
