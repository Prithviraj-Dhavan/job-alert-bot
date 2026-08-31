import React from "react";
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Sparkles, 
  Award, 
  Globe, 
  CheckCircle2,
  Clock,
  Layers
} from "lucide-react";

export default function AnalyticsTab({ stats, profile }) {
  const jobs = stats.latestMatchedJobs || [];
  
  // Calculate score distributions
  const scores = jobs.map(j => j.matchScore || 0);
  const excellent = scores.filter(s => s >= 80).length;
  const good = scores.filter(s => s >= 60 && s < 80).length;
  const moderate = scores.filter(s => s >= 40 && s < 60).length;
  const low = scores.filter(s => s < 40).length;

  const total = jobs.length || 1;
  const avgScore = jobs.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / jobs.length) : 0;

  // Platform breakdown
  const remotiveCount = jobs.filter(j => j.platform?.toLowerCase() === "remotive").length;
  const arbeitnowCount = jobs.filter(j => j.platform?.toLowerCase() === "arbeitnow").length;

  // Top Matched Skills
  const skillCountMap = {};
  jobs.forEach(j => {
    (j.matchedSkills || []).forEach(s => {
      skillCountMap[s] = (skillCountMap[s] || 0) + 1;
    });
  });
  const topSkills = Object.entries(skillCountMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* ── 1. Top High-Level Metrics ─────────────────────────────────────── */}
      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Average Match Score</span>
            <div className="metric-icon-wrap violet">
              <Award size={18} />
            </div>
          </div>
          <div className="metric-value">{avgScore}%</div>
          <div className="metric-subtext">Across {jobs.length} cached candidates</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">High-Confidence Matches</span>
            <div className="metric-icon-wrap emerald">
              <Sparkles size={18} />
            </div>
          </div>
          <div className="metric-value">{excellent}</div>
          <div className="metric-subtext">≥80% match quality</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Active Monitored Skills</span>
            <div className="metric-icon-wrap cyan">
              <Layers size={18} />
            </div>
          </div>
          <div className="metric-value">{(profile.skills || []).length}</div>
          <div className="metric-subtext">In resume profile</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Daily Email Alerts Sent</span>
            <div className="metric-icon-wrap amber">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="metric-value">{stats.totalAlertsSent || 0}</div>
          <div className="metric-subtext">Lifetime notification dispatches</div>
        </div>
      </section>

      {/* ── 2. Match Score Distribution Breakdown ─────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <BarChart3 size={18} color="var(--cyan)" />
            <h2 className="panel-title">Match Quality Distribution Breakdown</h2>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Current pipeline cohort
          </span>
        </div>

        <div className="glass-panel-body">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* 80-100% */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                <span style={{ fontWeight: 600, color: "#34d399" }}>Excellent Match (80% - 100%)</span>
                <span style={{ fontWeight: 700 }}>{excellent} jobs ({Math.round((excellent / total) * 100)}%)</span>
              </div>
              <div style={{ height: 10, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${(excellent / total) * 100}%`, height: "100%", background: "var(--grad-emerald)", borderRadius: 999 }} />
              </div>
            </div>

            {/* 60-79% */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                <span style={{ fontWeight: 600, color: "#38bdf8" }}>Strong Match (60% - 79%)</span>
                <span style={{ fontWeight: 700 }}>{good} jobs ({Math.round((good / total) * 100)}%)</span>
              </div>
              <div style={{ height: 10, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${(good / total) * 100}%`, height: "100%", background: "var(--grad-brand)", borderRadius: 999 }} />
              </div>
            </div>

            {/* 40-59% */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                <span style={{ fontWeight: 600, color: "#fbbf24" }}>Moderate Match (40% - 59%)</span>
                <span style={{ fontWeight: 700 }}>{moderate} jobs ({Math.round((moderate / total) * 100)}%)</span>
              </div>
              <div style={{ height: 10, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${(moderate / total) * 100}%`, height: "100%", background: "var(--grad-amber)", borderRadius: 999 }} />
              </div>
            </div>

            {/* <40% */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                <span style={{ fontWeight: 600, color: "#f87171" }}>Low Match (&lt;40%)</span>
                <span style={{ fontWeight: 700 }}>{low} jobs ({Math.round((low / total) * 100)}%)</span>
              </div>
              <div style={{ height: 10, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${(low / total) * 100}%`, height: "100%", background: "var(--grad-rose)", borderRadius: 999 }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Platform Breakdown & Top Skills ─────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
        {/* Platform Share */}
        <section className="glass-panel">
          <div className="glass-panel-header">
            <div className="panel-title-group">
              <Globe size={18} color="var(--cyan)" />
              <h2 className="panel-title">Source Platform Contributions</h2>
            </div>
          </div>
          <div className="glass-panel-body">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ padding: 14, background: "rgba(10,15,36,0.6)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h4 style={{ fontSize: 14, color: "var(--text-pure)" }}>Remotive Remote Feed</h4>
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Global developer opportunities</p>
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "var(--cyan)" }}>
                  {remotiveCount} jobs
                </div>
              </div>

              <div style={{ padding: 14, background: "rgba(10,15,36,0.6)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h4 style={{ fontSize: 14, color: "var(--text-pure)" }}>Arbeitnow API Stream</h4>
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Tech & engineering listings</p>
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "var(--violet)" }}>
                  {arbeitnowCount} jobs
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Top Demanded Skills */}
        <section className="glass-panel">
          <div className="glass-panel-header">
            <div className="panel-title-group">
              <Sparkles size={18} color="var(--violet)" />
              <h2 className="panel-title">Most Matched Skills</h2>
            </div>
          </div>
          <div className="glass-panel-body">
            {topSkills.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-muted)", fontStyle: "italic" }}>
                Run the scraper to generate skill matching statistics.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {topSkills.map(([skill, count], idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "rgba(139,92,246,0.08)", borderRadius: "var(--radius-md)", border: "1px solid rgba(139,92,246,0.18)" }}>
                    <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{skill}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "var(--cyan)", background: "rgba(6,182,212,0.15)", padding: "2px 8px", borderRadius: 999 }}>
                      {count} matches
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
