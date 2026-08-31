import React, { useState } from "react";
import { 
  Sliders, 
  MapPin, 
  Briefcase, 
  Mail, 
  Save, 
  Plus, 
  Percent, 
  Layers,
  Sparkles,
  RotateCcw
} from "lucide-react";

export default function MatchingEngineTab({ 
  profile, 
  setProfile, 
  onSaveProfile 
}) {
  const [newJobType, setNewJobType] = useState("");
  const [newLocation, setNewLocation] = useState("");

  const handleAddJobType = (e) => {
    if (e) e.preventDefault();
    const clean = newJobType.trim().toLowerCase();
    if (clean && !profile.jobTypeKeywords?.includes(clean)) {
      setProfile(prev => ({
        ...prev,
        jobTypeKeywords: [...(prev.jobTypeKeywords || []), clean]
      }));
      setNewJobType("");
    }
  };

  const handleRemoveJobType = (keyword) => {
    setProfile(prev => ({
      ...prev,
      jobTypeKeywords: (prev.jobTypeKeywords || []).filter(k => k !== keyword)
    }));
  };

  const handleAddLocation = (e) => {
    if (e) e.preventDefault();
    const clean = newLocation.trim().toLowerCase();
    if (clean && !profile.locationKeywords?.includes(clean)) {
      setProfile(prev => ({
        ...prev,
        locationKeywords: [...(prev.locationKeywords || []), clean]
      }));
      setNewLocation("");
    }
  };

  const handleRemoveLocation = (keyword) => {
    setProfile(prev => ({
      ...prev,
      locationKeywords: (prev.locationKeywords || []).filter(k => k !== keyword)
    }));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* ── 1. Match Score Threshold & Limits ──────────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <Sliders size={18} color="var(--cyan)" />
            <h2 className="panel-title">Scoring Thresholds & Filtering Limits</h2>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Engine parameters
          </span>
        </div>

        <div className="glass-panel-body">
          {/* Min match score slider */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <label className="form-label" style={{ fontSize: 13.5, fontWeight: 700 }}>
                  <Percent size={14} color="var(--cyan)" />
                  Minimum Match Score Threshold
                </label>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                  Jobs scoring below this threshold will be filtered out and omitted from daily email digests.
                </p>
              </div>
              <div className="slider-score-badge">
                {profile.minMatchScore || 20}%
              </div>
            </div>

            <div className="slider-container">
              <input 
                type="range" 
                className="neon-range-slider"
                min="0"
                max="100"
                step="5"
                value={profile.minMatchScore || 20}
                onChange={(e) => setProfile({ ...profile, minMatchScore: parseInt(e.target.value) })}
              />
            </div>
          </div>

          {/* Max jobs per alert */}
          <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.06)", paddingTop: 20 }}>
            <label className="form-label" style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
              <Mail size={14} color="var(--violet)" />
              Max Job Listings per Email Digest
            </label>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12 }}>
              Upper bound limit of highest-rated jobs sent in a single morning email batch.
            </p>
            <input 
              type="number" 
              className="form-input" 
              style={{ maxWidth: 160 }}
              min="1"
              max="50"
              value={profile.maxJobsPerEmail || 15}
              onChange={(e) => setProfile({ ...profile, maxJobsPerEmail: parseInt(e.target.value) })}
            />
          </div>
        </div>
      </section>

      {/* ── 2. Job Type Keywords Manager ─────────────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <Briefcase size={18} color="var(--violet)" />
            <h2 className="panel-title">
              Job Format & Seniority Keywords ({(profile.jobTypeKeywords || []).length})
            </h2>
          </div>
        </div>

        <div className="glass-panel-body">
          <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginBottom: 14 }}>
            Keywords to identify role seniority or format in postings (e.g. intern, internship, fresher, junior, full-time).
          </p>

          <form onSubmit={handleAddJobType} style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. intern, fresher, junior, entry-level..."
              value={newJobType}
              onChange={(e) => setNewJobType(e.target.value)}
            />
            <button type="submit" className="btn-secondary" style={{ padding: "0 18px" }}>
              <Plus size={15} />
              <span>Add</span>
            </button>
          </form>

          <div className="skills-tags-cloud">
            {(profile.jobTypeKeywords || []).map((keyword) => (
              <div key={keyword} className="tag-badge-interactive" style={{ background: "rgba(6, 182, 212, 0.15)", borderColor: "rgba(6, 182, 212, 0.35)", color: "#7dd3fc" }}>
                <span>{keyword}</span>
                <span className="tag-remove-btn" onClick={() => handleRemoveJobType(keyword)}>×</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. Target Location Keywords Manager ──────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <MapPin size={18} color="var(--emerald)" />
            <h2 className="panel-title">
              Target Location Keywords ({(profile.locationKeywords || []).length})
            </h2>
          </div>
        </div>

        <div className="glass-panel-body">
          <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginBottom: 14 }}>
            Matched against job location fields to grant additional relevance bonus points.
          </p>

          <form onSubmit={handleAddLocation} style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. remote, india, bangalore, worldwide..."
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
            />
            <button type="submit" className="btn-secondary" style={{ padding: "0 18px" }}>
              <Plus size={15} />
              <span>Add</span>
            </button>
          </form>

          <div className="skills-tags-cloud">
            {(profile.locationKeywords || []).map((keyword) => (
              <div key={keyword} className="tag-badge-interactive" style={{ background: "rgba(16, 185, 129, 0.15)", borderColor: "rgba(16, 185, 129, 0.35)", color: "#a7f3d0" }}>
                <span>{keyword}</span>
                <span className="tag-remove-btn" onClick={() => handleRemoveLocation(keyword)}>×</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
            <button 
              type="button" 
              className="btn-primary" 
              onClick={onSaveProfile}
            >
              <Save size={15} />
              <span>Save Matching Parameters</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
