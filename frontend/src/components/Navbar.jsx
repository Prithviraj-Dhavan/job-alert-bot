import React from "react";
import {
  Zap,
  Mail,
  Play,
  Activity,
  Send,
  RefreshCw,
  LogOut,
  UserCheck,
  Sun,
  Moon,
  Briefcase,
  Sparkles
} from "lucide-react";

export default function Navbar({
  activeTab,
  profile,
  stats,
  isHunting,
  onStartHunt,
  onSendTestEmail,
  currentUser,
  onOpenAuth,
  onLogout,
  themeMode,
  onToggleTheme,
  onGoHome,
  serverStatus = "online"
}) {
  const getTabTitle = () => {
    switch (activeTab) {
      case "dashboard": return "Live Job Radar";
      case "resume": return "Resume & Skills";
      case "matching": return "Matching Rules";
      case "analytics": return "Analytics";
      case "terminal": return "Live Logs";
      default: return "Dashboard";
    }
  };

  const getTabSubtitle = () => {
    switch (activeTab) {
      case "dashboard": return "Real-time AI crawler, automated scoring & curated match streams";
      case "resume": return "Drag-and-drop resume parser, skill extraction & profile settings";
      case "matching": return "Thresholds, keyword tagging rules & notification preferences";
      case "analytics": return "Performance telemetry, platform yield & match distributions";
      case "terminal": return "Daemon stdout stream, verification & diagnostics";
      default: return "";
    }
  };

  return (
    <header className="top-navbar">
      <div className="nav-header-left">
        <h1>{getTabTitle()}</h1>
        <p>{getTabSubtitle()}</p>
      </div>

      <div className="nav-header-right">
        {/* Back to Home / Simplify View */}
        {onGoHome && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onGoHome}
            title="Return to JobPulse Landing Page"
            style={{ fontSize: "12px", padding: "4px 10px", display: "flex", alignItems: "center", gap: 5 }}
          >
            <Sparkles size={12} color="var(--accent)" />
            <span>Home</span>
          </button>
        )}

        {/* Profile email */}
        {profile.email && (
          <div
            className="header-email-pill"
            title={`Alerts at ${profile.alertTime || "09:00"} (${profile.timezone || "IST"})`}
          >
            <Mail size={12} />
            <span style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {profile.email}
            </span>
          </div>
        )}

        {/* Auth pill */}
        {currentUser && (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div
              className="header-email-pill"
              style={{ background: "var(--accent-dim)", borderColor: "var(--border-accent)", color: "var(--accent-text)" }}
              title={`Authenticated: ${currentUser.email}`}
            >
              <UserCheck size={12} />
              <span style={{ maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {currentUser.name || currentUser.email.split("@")[0]}
              </span>
            </div>
            <button
              type="button"
              className="btn-icon"
              onClick={onLogout}
              title="Sign Out"
            >
              <LogOut size={13} />
            </button>
          </div>
        )}

        {/* Test digest */}
        <button
          type="button"
          className="btn-secondary"
          onClick={onSendTestEmail}
          title="Send test email digest"
        >
          <Send size={13} />
          <span style={{ display: "none" }}>Test</span>
        </button>

        {/* Scrape Now */}
        <button
          type="button"
          className="btn-primary"
          onClick={() => onStartHunt()}
          disabled={isHunting}
        >
          {isHunting ? (
            <>
              <RefreshCw size={13} style={{ animation: "spin 1s linear infinite" }} />
              <span>Scanning…</span>
            </>
          ) : (
            <>
              <Zap size={13} />
              <span>Scrape Now</span>
            </>
          )}
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          title={themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {themeMode === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
