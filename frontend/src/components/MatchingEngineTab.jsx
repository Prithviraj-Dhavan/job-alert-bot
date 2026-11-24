import React, { useState } from "react";
import {
  Sliders, MapPin, Briefcase, Mail, Save, Plus, Percent, Layers, RotateCcw, X, Check
} from "lucide-react";

const SUGGESTED_ROLES = ["intern", "fresher", "junior", "entry-level", "full-time", "remote", "lead"];
const SUGGESTED_LOCATIONS = ["remote", "worldwide", "india", "bangalore", "united states", "europe"];

export default function MatchingEngineTab({ profile, setProfile, onSaveProfile }) {
  const [newJobType, setNewJobType] = useState("");
  const [newLocation, setNewLocation] = useState("");

  const addJobType = e => {
    if (e) e.preventDefault();
    const clean = newJobType.trim().toLowerCase();
    if (clean && !profile.jobTypeKeywords?.includes(clean)) {
      setProfile(prev => ({ ...prev, jobTypeKeywords: [...(prev.jobTypeKeywords || []), clean] }));
      setNewJobType("");
    }
  };

  const handleAddRolePreset = role => {
    if (!profile.jobTypeKeywords?.includes(role)) {
      setProfile(prev => ({ ...prev, jobTypeKeywords: [...(prev.jobTypeKeywords || []), role] }));
    }
  };

  const removeJobType = kw =>
    setProfile(prev => ({ ...prev, jobTypeKeywords: (prev.jobTypeKeywords || []).filter(k => k !== kw) }));

  const addLocation = e => {
    if (e) e.preventDefault();
    const clean = newLocation.trim().toLowerCase();
    if (clean && !profile.locationKeywords?.includes(clean)) {
      setProfile(prev => ({ ...prev, locationKeywords: [...(prev.locationKeywords || []), clean] }));
      setNewLocation("");
    }
  };

  const handleAddLocationPreset = loc => {
    if (!profile.locationKeywords?.includes(loc)) {
      setProfile(prev => ({ ...prev, locationKeywords: [...(prev.locationKeywords || []), loc] }));
    }
  };

  const removeLocation = kw =>
    setProfile(prev => ({ ...prev, locationKeywords: (prev.locationKeywords || []).filter(k => k !== kw) }));

  return (
    <div
      className="max-w-4xl mx-auto py-8 px-4 sm:px-6"
      style={{
        animation: "smoothFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        color: "var(--text-primary)"
      }}
    >
      {/* ── Page Header (Editorial Serif) ── */}
      <div className="mb-10 pb-6 border-b border-[var(--border-subtle)]">
        <p className="font-label-sm text-[12px] uppercase tracking-widest text-[var(--text-secondary)] mb-2 flex items-center gap-2">
          <span className="w-4 h-[1px] bg-[var(--accent)]"></span>
          Algorithmic Curation Controls
        </p>
        <h1 className="font-display text-[2rem] sm:text-[2.5rem] text-[var(--text-primary)] font-normal tracking-tight mb-3">
          Matching Engine Parameters
        </h1>
        <p className="font-body-md text-[15px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Calibrate the pgvector cosine distance threshold, define target role format keywords, and constrain geographic filters for your automated crawler.
        </p>
      </div>

      {/* ── 1. Scoring Thresholds (Smooth Editorial Rows, No Boxes) ── */}
      <section className="mb-12">
        <div className="mb-6">
          <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[var(--accent)] text-[22px]">tune</span>
            <span>Thresholds &amp; Volume Caps</span>
          </h2>
          <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
            Define match percentage criteria and maximum digest batch limits.
          </p>
        </div>

        {/* Min Match Score Slider Row */}
        <div className="py-6 border-b border-[var(--border-subtle)]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <label className="block font-headline-sm text-[15px] font-medium text-[var(--text-primary)]">
                Minimum Match Score Cutoff
              </label>
              <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-0.5">
                Listings scoring below this threshold will be excluded from alert digests.
              </p>
            </div>
            <div
              className="px-4 py-1.5 rounded-lg text-[16px] font-semibold shadow-xs"
              style={{
                background: "var(--bg-surface)",
                color: "var(--accent)",
                border: "1px solid var(--border-default)"
              }}
            >
              {profile.minMatchScore || 20}%
            </div>
          </div>
          <input
            type="range"
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            style={{
              accentColor: "var(--accent)",
              background: "var(--bg-elevated)",
            }}
            min="0"
            max="100"
            step="5"
            value={profile.minMatchScore || 20}
            onChange={e => setProfile({ ...profile, minMatchScore: parseInt(e.target.value) })}
          />
        </div>

        {/* Max Listings per Digest Row */}
        <div className="py-6 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <label className="block font-headline-sm text-[15px] font-medium text-[var(--text-primary)] mb-0.5">
              Maximum Listings per Email Digest
            </label>
            <p className="font-body-sm text-[13px] text-[var(--text-secondary)]">
              Caps the top-ranked opportunities included in each morning notification.
            </p>
          </div>
          <input
            type="number"
            className="px-4 py-2.5 rounded-lg font-body-md text-[14px] w-36 transition-all"
            style={{
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-default)",
            }}
            min="1"
            max="50"
            value={profile.maxJobsPerEmail || 15}
            onChange={e => setProfile({ ...profile, maxJobsPerEmail: parseInt(e.target.value) })}
          />
        </div>
      </section>

      {/* ── 2. Role & Seniority Keywords (Seamless Flow) ── */}
      <section className="mb-12">
        <div className="mb-6">
          <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[var(--accent)] text-[22px]">work</span>
            <span>Role &amp; Seniority Keywords</span>
            <span className="font-label-sm text-[12px] text-[var(--text-muted)] font-normal ml-2">
              ({(profile.jobTypeKeywords || []).length} keywords active)
            </span>
          </h2>
          <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
            Target role formats and seniority levels (e.g. intern, fresher, junior, full-time).
          </p>
        </div>

        <form onSubmit={addJobType} className="flex gap-3 mb-5">
          <input
            type="text"
            className="flex-1 px-4 py-3 rounded-lg font-body-md text-[14px] transition-all"
            style={{
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-default)",
            }}
            placeholder="e.g. intern, fresher, junior, entry-level, full-time…"
            value={newJobType}
            onChange={e => setNewJobType(e.target.value)}
          />
          <button
            type="submit"
            className="btn-join-now px-6 py-3"
          >
            <Plus size={15} />
            <span>Add Keyword</span>
          </button>
        </form>

        {/* Active Role Keywords — Fluid Chips */}
        <div className="flex flex-wrap gap-2.5 mb-5">
          {(profile.jobTypeKeywords || []).map(kw => (
            <span
              key={kw}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-medium shadow-xs transition-all"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-default)",
              }}
            >
              <span>{kw}</span>
              <button
                type="button"
                onClick={() => removeJobType(kw)}
                className="w-4 h-4 rounded-full text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer text-xs"
                title={`Remove ${kw}`}
              >
                ×
              </button>
            </span>
          ))}
          {(profile.jobTypeKeywords || []).length === 0 && (
            <span className="font-body-sm text-[13px] text-[var(--text-muted)] italic py-1">
              No role keywords configured — crawler will inspect all incoming formats.
            </span>
          )}
        </div>

        {/* Preset Role Suggestions */}
        <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
          <span className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] mr-1">
            Presets:
          </span>
          {SUGGESTED_ROLES.map(role => {
            const added = profile.jobTypeKeywords?.includes(role);
            return (
              <button
                key={role}
                type="button"
                onClick={() => handleAddRolePreset(role)}
                disabled={added}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[12px] font-medium transition-all"
                style={{
                  background: added ? "var(--bg-elevated)" : "var(--bg-surface)",
                  color: added ? "var(--text-muted)" : "var(--text-primary)",
                  border: "1px solid var(--border-subtle)",
                  opacity: added ? 0.45 : 1,
                  cursor: added ? "default" : "pointer"
                }}
              >
                {added ? <Check size={11} className="text-[var(--accent)]" /> : "+"}
                <span>{role}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── 3. Geographic Scope Keywords (Seamless Flow) ── */}
      <section className="mb-12 pt-8 border-t border-[var(--border-subtle)]">
        <div className="mb-6">
          <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[var(--accent)] text-[22px]">public</span>
            <span>Geographic Scope Keywords</span>
            <span className="font-label-sm text-[12px] text-[var(--text-muted)] font-normal ml-2">
              ({(profile.locationKeywords || []).length} keywords active)
            </span>
          </h2>
          <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
            Matched against listing locations to ensure location-relevance weighting.
          </p>
        </div>

        <form onSubmit={addLocation} className="flex gap-3 mb-5">
          <input
            type="text"
            className="flex-1 px-4 py-3 rounded-lg font-body-md text-[14px] transition-all"
            style={{
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-default)",
            }}
            placeholder="e.g. remote, worldwide, india, bangalore, us…"
            value={newLocation}
            onChange={e => setNewLocation(e.target.value)}
          />
          <button
            type="submit"
            className="btn-join-now px-6 py-3"
          >
            <Plus size={15} />
            <span>Add Location</span>
          </button>
        </form>

        {/* Active Location Keywords — Fluid Chips */}
        <div className="flex flex-wrap gap-2.5 mb-5">
          {(profile.locationKeywords || []).map(kw => (
            <span
              key={kw}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-medium shadow-xs transition-all"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-default)",
              }}
            >
              <span>{kw}</span>
              <button
                type="button"
                onClick={() => removeLocation(kw)}
                className="w-4 h-4 rounded-full text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer text-xs"
                title={`Remove ${kw}`}
              >
                ×
              </button>
            </span>
          ))}
          {(profile.locationKeywords || []).length === 0 && (
            <span className="font-body-sm text-[13px] text-[var(--text-muted)] italic py-1">
              No location keywords configured — crawler accepts all regions.
            </span>
          )}
        </div>

        {/* Preset Location Suggestions */}
        <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
          <span className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] mr-1">
            Presets:
          </span>
          {SUGGESTED_LOCATIONS.map(loc => {
            const added = profile.locationKeywords?.includes(loc);
            return (
              <button
                key={loc}
                type="button"
                onClick={() => handleAddLocationPreset(loc)}
                disabled={added}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[12px] font-medium transition-all"
                style={{
                  background: added ? "var(--bg-elevated)" : "var(--bg-surface)",
                  color: added ? "var(--text-muted)" : "var(--text-primary)",
                  border: "1px solid var(--border-subtle)",
                  opacity: added ? 0.45 : 1,
                  cursor: added ? "default" : "pointer"
                }}
              >
                {added ? <Check size={11} className="text-[var(--accent)]" /> : "+"}
                <span>{loc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Save Action */}
      <div className="flex justify-end pt-4 border-t border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={onSaveProfile}
          className="btn-join-now px-8 py-3.5 text-[13px]"
        >
          <Save size={15} />
          <span>Save Parameters</span>
        </button>
      </div>

    </div>
  );
}
