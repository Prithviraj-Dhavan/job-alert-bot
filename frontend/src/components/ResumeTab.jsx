import React, { useState, useRef } from "react";
import {
  FileText, UploadCloud, Sparkles, Plus, X,
  Save, User, Mail, Clock, Globe, Bell, Check, ArrowRight
} from "lucide-react";

const SUGGESTED_SKILLS = [
  "React", "Node.js", "TypeScript", "JavaScript", "Python", "Docker",
  "AWS", "PostgreSQL", "MongoDB", "Next.js", "Express", "FastAPI",
  "GraphQL", "Java", "Kubernetes", "Git", "Redis", "TailwindCSS"
];

export default function ResumeTab({
  profile, setProfile, onSaveProfile, onUploadResume, isUploading
}) {
  const [dragActive, setDragActive] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const fileInputRef = useRef(null);

  const handleDrag = e => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = e => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) onUploadResume(e.dataTransfer.files[0]);
  };

  const handleFileSelect = e => {
    if (e.target.files?.[0]) onUploadResume(e.target.files[0]);
  };

  const handleAddSkill = e => {
    if (e) e.preventDefault();
    const clean = skillInput.trim();
    if (clean && !profile.skills?.some(s => s.toLowerCase() === clean.toLowerCase())) {
      setProfile(prev => ({ ...prev, skills: [...(prev.skills || []), clean] }));
      setSkillInput("");
    }
  };

  const handleAddSuggested = skill => {
    if (!profile.skills?.some(s => s.toLowerCase() === skill.toLowerCase())) {
      setProfile(prev => ({ ...prev, skills: [...(prev.skills || []), skill] }));
    }
  };

  const handleRemoveSkill = skill =>
    setProfile(prev => ({ ...prev, skills: (prev.skills || []).filter(s => s !== skill) }));

  const alertsOn = profile.alertsEnabled !== false;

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
          Document Intelligence &amp; Profiling
        </p>
        <h1 className="font-display text-[2rem] sm:text-[2.5rem] text-[var(--text-primary)] font-normal tracking-tight mb-3">
          Resume Parser &amp; Skills Hub
        </h1>
        <p className="font-body-md text-[15px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Drop your latest PDF resume to automatically discover your tech stack proficiencies, calibrate the pgvector semantic match engine, and schedule your morning email digest.
        </p>
      </div>

      {/* ── 1. Resume Parser Dropzone (Smooth, Minimal, High-Contrast) ── */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[var(--accent)] text-[22px]">description</span>
            <span>Upload PDF Resume</span>
          </h2>
          <span className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--accent)] font-semibold">
            ATS Compatible
          </span>
        </div>

        <div
          className={`relative rounded-xl p-8 sm:p-12 text-center transition-all duration-300 cursor-pointer border-2 border-dashed ${
            dragActive
              ? "border-[var(--accent)] bg-[var(--bg-elevated)] scale-[1.01] shadow-lg"
              : isUploading
              ? "border-[var(--accent)]/60 bg-[var(--bg-surface)]"
              : "border-[var(--border-default)] hover:border-[var(--accent)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]/50 shadow-xs"
          }`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleFileSelect}
          />

          <div className="w-16 h-16 rounded-full bg-[var(--bg-elevated)] mx-auto flex items-center justify-center shadow-sm mb-4 border border-[var(--border-subtle)] group-hover:scale-110 transition-transform">
            {isUploading ? (
              <Sparkles size={26} className="text-[var(--accent)] animate-spin" />
            ) : (
              <UploadCloud size={26} className="text-[var(--accent)]" />
            )}
          </div>

          <h3 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] mb-2">
            {isUploading ? "Extracting skills via AI NLP engine…" : "Drop your PDF resume here"}
          </h3>
          <p className="font-body-md text-[14px] text-[var(--text-secondary)] max-w-md mx-auto mb-6 leading-relaxed">
            {isUploading
              ? "Calibrating embeddings and extracting your technical stack. This takes less than 5 seconds…"
              : "Supports standard PDF formats up to 10MB. Or click anywhere to browse from your device."}
          </p>

          <button
            type="button"
            className="btn-join-now px-6 py-2.5 text-[12px]"
          >
            <FileText size={14} />
            <span>{isUploading ? "Scanning Resume…" : "Choose PDF File"}</span>
          </button>
        </div>
      </section>

      {/* ── 2. Skills Manager (Seamless Flow, No Outer Box) ── */}
      <section className="mb-12 pt-8 border-t border-[var(--border-subtle)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[var(--accent)] text-[22px]">auto_awesome</span>
              <span>Technical Stack &amp; Keywords</span>
              <span className="font-label-sm text-[12px] text-[var(--text-muted)] font-normal ml-2">
                ({(profile.skills || []).length} active)
              </span>
            </h2>
            <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
              These proficiencies anchor the pgvector semantic reranker and job score matching.
            </p>
          </div>
        </div>

        {/* Add Skill Form */}
        <form onSubmit={handleAddSkill} className="flex gap-3 mb-6">
          <input
            type="text"
            className="flex-1 px-4 py-3 rounded-lg font-body-md text-[14px] transition-all"
            style={{
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-default)",
            }}
            placeholder="Add a language, framework, or tool (e.g. Next.js, Redis, PyTorch, Go)…"
            value={skillInput}
            onChange={e => setSkillInput(e.target.value)}
          />
          <button
            type="submit"
            className="btn-join-now px-6 py-3"
          >
            <Plus size={15} />
            <span>Add Skill</span>
          </button>
        </form>

        {/* Active Skills Pill Flow — No Clunky Box */}
        <div className="mb-8">
          {(profile.skills || []).length === 0 ? (
            <p className="font-body-md text-[14px] text-[var(--text-muted)] italic py-2">
              No skills added yet — upload your PDF resume above or add your core skills manually.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {(profile.skills || []).map(skill => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-medium shadow-xs transition-all"
                  style={{
                    background: "var(--bg-surface)",
                    color: "var(--text-primary)",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="w-4 h-4 rounded-full text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer text-xs"
                    title={`Remove ${skill}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Suggested Skills Pill Flow */}
        <div className="pt-4 border-t border-[var(--border-hairline)]">
          <p className="font-label-sm text-[11px] uppercase tracking-widest text-[var(--text-secondary)] mb-3">
            Suggested Tech Stack Additions
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_SKILLS.map(skill => {
              const added = profile.skills?.some(s => s.toLowerCase() === skill.toLowerCase());
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleAddSuggested(skill)}
                  disabled={added}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer"
                  style={{
                    background: added ? "var(--bg-elevated)" : "var(--bg-surface)",
                    color: added ? "var(--text-muted)" : "var(--text-primary)",
                    border: "1px solid var(--border-subtle)",
                    opacity: added ? 0.45 : 1,
                    cursor: added ? "not-allowed" : "pointer"
                  }}
                >
                  {added ? <Check size={12} className="text-[var(--accent)]" /> : "+"}
                  <span>{skill}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 3. Profile & Alert Schedule (Fluid Layout, No Card Box) ── */}
      <section className="pt-8 border-t border-[var(--border-subtle)]">
        <div className="mb-6">
          <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[var(--accent)] text-[22px]">schedule_send</span>
            <span>Profile &amp; Email Delivery</span>
          </h2>
          <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
            Configure where and when your curated morning job alert arrives in your inbox.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold mb-2">
              Full Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-lg text-[14px] transition-all"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-default)",
              }}
              placeholder="e.g. Prithviraj Dhavan"
              value={profile.name || ""}
              onChange={e => setProfile({ ...profile, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-label-sm text-[11px] uppercase tracking-wider text-[var(--accent)] font-semibold mb-2">
              Alert Recipient Email *
            </label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-lg text-[14px] transition-all"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-default)",
              }}
              placeholder="yourname@gmail.com"
              value={profile.email || ""}
              onChange={e => setProfile({ ...profile, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold mb-2">
              Daily Digest Delivery Time
            </label>
            <input
              type="time"
              className="w-full px-4 py-3 rounded-lg text-[14px] transition-all"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-default)",
              }}
              value={profile.alertTime || "09:00"}
              onChange={e => setProfile({ ...profile, alertTime: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold mb-2">
              Timezone
            </label>
            <select
              className="w-full px-4 py-3 rounded-lg text-[14px] transition-all"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-default)",
              }}
              value={profile.timezone || "Asia/Kolkata"}
              onChange={e => setProfile({ ...profile, timezone: e.target.value })}
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST — UTC+5:30)</option>
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="Europe/Berlin">Europe/Berlin (CET)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
              <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold mb-2">
              Candidate Professional Summary (Informs pgvector semantic reasoning)
            </label>
            <textarea
              className="w-full px-4 py-3 rounded-lg text-[14px] transition-all leading-relaxed"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-default)",
              }}
              rows={3}
              placeholder="e.g. Senior Full-Stack Engineer specializing in React, Node.js, distributed databases, cloud microservices, and high-concurrency systems…"
              value={profile.summary || ""}
              onChange={e => setProfile({ ...profile, summary: e.target.value })}
            />
          </div>
        </div>

        {/* Alert Toggle Row — Hairline Borders, No Chunky Box */}
        <div className="flex items-center justify-between py-5 border-y border-[var(--border-subtle)] mb-8">
          <div className="flex items-center gap-3.5">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)"
              }}
            >
              <Bell size={18} className={alertsOn ? "text-[var(--accent)]" : "text-[var(--text-muted)]"} />
            </div>
            <div>
              <p className="font-headline-sm text-[15px] font-medium text-[var(--text-primary)] m-0">
                Automated Daily Email Digest
              </p>
              <p className="font-body-sm text-[13px] text-[var(--text-secondary)] m-0 mt-0.5">
                {alertsOn
                  ? `Active — matches emailed daily at ${profile.alertTime || "09:00"} (${profile.timezone || "IST"})`
                  : "Paused — alerts disabled until toggled back on"}
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={alertsOn}
              onChange={e => setProfile({ ...profile, alertsEnabled: e.target.checked })}
            />
            <div
              className="w-11 h-6 peer-focus:outline-none rounded-full peer transition-all relative after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"
              style={{
                backgroundColor: alertsOn ? "var(--accent)" : "var(--bg-elevated)",
                border: "1px solid var(--border-default)"
              }}
            ></div>
          </label>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSaveProfile}
            className="btn-join-now px-8 py-3.5 text-[13px]"
          >
            <Save size={15} />
            <span>Save Profile &amp; Preferences</span>
          </button>
        </div>
      </section>

    </div>
  );
}
