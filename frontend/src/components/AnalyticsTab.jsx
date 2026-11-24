import React from "react";
import {
  BarChart3, TrendingUp, Sparkles, Award, Globe, Layers
} from "lucide-react";

export default function AnalyticsTab({ stats, profile }) {
  const jobs = stats.latestMatchedJobs || [];
  const scores = jobs.map(j => j.matchScore || 0);
  const excellent = scores.filter(s => s >= 80).length;
  const good = scores.filter(s => s >= 60 && s < 80).length;
  const moderate = scores.filter(s => s >= 40 && s < 60).length;
  const low = scores.filter(s => s < 40).length;
  const total = jobs.length || 1;
  const avgScore = jobs.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / jobs.length) : 0;

  const remotiveCount = jobs.filter(j => j.platform?.toLowerCase() === "remotive").length;
  const arbeitnowCount = jobs.filter(j => j.platform?.toLowerCase() === "arbeitnow").length;

  const skillCountMap = {};
  jobs.forEach(j => (j.matchedSkills || []).forEach(s => { skillCountMap[s] = (skillCountMap[s] || 0) + 1; }));
  const topSkills = Object.entries(skillCountMap).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxSkillCount = topSkills[0]?.[1] || 1;

  const bars = [
    { label: "High Fit (80–100%)", count: excellent, color: "var(--accent)" },
    { label: "Good Fit (60–79%)",  count: good,      color: "#10b981" },
    { label: "Moderate (40–59%)",  count: moderate,  color: "#f59e0b" },
    { label: "Low (<40%)",         count: low,       color: "#ef4444" },
  ];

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
          Telemetry &amp; Match Distribution
        </p>
        <h1 className="font-display text-[2rem] sm:text-[2.5rem] text-[var(--text-primary)] font-normal tracking-tight mb-3">
          Crawler Performance Analytics
        </h1>
        <p className="font-body-md text-[15px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Deep diagnostic metrics on incoming job payloads, pgvector similarity spread, platform harvest yield, and resume skill coverage.
        </p>
      </div>

      {/* ── Impact Stat Strip (Open & Borderless, No Card Box) ── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-4 pb-10 border-b border-[var(--border-subtle)] mb-10">
        <div className="pr-4 border-r border-[var(--border-subtle)] last:border-none">
          <span className="font-display text-[2.75rem] leading-none text-[var(--text-primary)] font-normal block mb-2">
            {avgScore}%
          </span>
          <p className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
            Average Match Score
          </p>
        </div>
        <div className="pr-4 border-r border-[var(--border-subtle)] last:border-none">
          <span className="font-display text-[2.75rem] leading-none text-[var(--accent)] font-normal block mb-2">
            {excellent} <span className="text-[1.5rem] font-sans">Roles</span>
          </span>
          <p className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
            High Confidence (≥80%)
          </p>
        </div>
        <div className="pr-4 border-r border-[var(--border-subtle)] last:border-none">
          <span className="font-display text-[2.75rem] leading-none text-[var(--text-primary)] font-normal block mb-2">
            {(profile.skills || []).length}
          </span>
          <p className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
            Active Resume Skills
          </p>
        </div>
        <div>
          <span className="font-display text-[2.75rem] leading-none text-[var(--text-primary)] font-normal block mb-2">
            {stats.totalAlertsSent || 0}
          </span>
          <p className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
            Alert Emails Dispatched
          </p>
        </div>
      </section>

      {/* ── 2-Column Data Visualizations (Open Sections, No Boxes) ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">

        {/* Match Distribution */}
        <div>
          <div className="mb-6">
            <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2">
              <BarChart3 size={18} className="text-[var(--accent)]" />
              <span>Match Score Distribution</span>
            </h2>
            <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
              Score spread across {jobs.length} analyzed job postings
            </p>
          </div>
          <div className="space-y-4">
            {bars.map(({ label, count, color }) => (
              <div key={label}>
                <div className="flex justify-between text-[13px] mb-1.5">
                  <span className="text-[var(--text-primary)] font-medium">{label}</span>
                  <span className="font-semibold" style={{ color }}>
                    {count} <span className="text-[var(--text-muted)] font-normal">({Math.round((count / total) * 100)}%)</span>
                  </span>
                </div>
                <div
                  className="w-full h-2 rounded-full overflow-hidden"
                  style={{ background: "var(--bg-elevated)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.round((count / total) * 100)}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Matching In-Demand Skills */}
        <div>
          <div className="mb-6">
            <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2">
              <Sparkles size={18} className="text-[var(--accent)]" />
              <span>In-Demand Skill Overlap</span>
            </h2>
            <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
              Your resume skills most frequently matched across open listings
            </p>
          </div>

          {topSkills.length === 0 ? (
            <p className="font-body-sm text-[13px] text-[var(--text-muted)] italic py-8 text-center">
              Run a live scan or upload a resume to populate skill overlap metrics.
            </p>
          ) : (
            <div className="space-y-3">
              {topSkills.map(([skill, count]) => (
                <div key={skill} className="flex items-center justify-between py-2 border-b border-[var(--border-hairline)] last:border-none">
                  <span className="text-[13px] text-[var(--text-primary)] font-medium">{skill}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-label-sm text-[11px] text-[var(--accent)] font-semibold">{count} postings</span>
                    <div
                      className="w-20 h-2 rounded-full overflow-hidden"
                      style={{ background: "var(--bg-elevated)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.round((count / maxSkillCount) * 100)}%`,
                          background: "var(--accent)"
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ── Endpoint Yield Breakdown (Open Horizontal Flow) ── */}
      <section className="pt-8 border-t border-[var(--border-subtle)]">
        <div className="mb-6">
          <h2 className="font-headline-sm text-[18px] font-medium text-[var(--text-primary)] flex items-center gap-2">
            <Globe size={18} className="text-[var(--accent)]" />
            <span>Endpoint Yield Breakdown</span>
          </h2>
          <p className="font-body-sm text-[13px] text-[var(--text-secondary)] mt-1">
            Real-time payload extraction counts by platform origin
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-2">
          <div className="pr-4 border-r border-[var(--border-subtle)]">
            <span className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] block mb-1">
              Remotive API
            </span>
            <span className="font-display text-[1.75rem] font-normal text-[var(--text-primary)]">
              {remotiveCount} <span className="text-[14px] font-sans text-[var(--text-muted)]">roles</span>
            </span>
          </div>
          <div className="pr-4 border-r border-[var(--border-subtle)]">
            <span className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] block mb-1">
              Arbeitnow Feed
            </span>
            <span className="font-display text-[1.75rem] font-normal text-[var(--text-primary)]">
              {arbeitnowCount} <span className="text-[14px] font-sans text-[var(--text-muted)]">roles</span>
            </span>
          </div>
          <div>
            <span className="font-label-sm text-[11px] uppercase tracking-wider text-[var(--text-secondary)] block mb-1">
              Total Curated
            </span>
            <span className="font-display text-[1.75rem] font-normal text-[var(--accent)]">
              {jobs.length} <span className="text-[14px] font-sans text-[var(--text-muted)]">roles</span>
            </span>
          </div>
        </div>
      </section>

    </div>
  );
}
