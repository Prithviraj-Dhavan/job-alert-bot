import React from "react";
import { 
  Zap, 
  Mail, 
  Play, 
  Activity, 
  Send, 
  CheckCircle, 
  RefreshCw,
  Sparkles
} from "lucide-react";

export default function Navbar({ 
  activeTab, 
  profile, 
  stats, 
  isHunting, 
  onStartHunt, 
  onSendTestEmail,
  serverStatus = "online" 
}) {
  const getTabTitle = () => {
    switch (activeTab) {
      case "dashboard": return "Live Job Radar";
      case "resume": return "AI Resume & Skills Hub";
      case "matching": return "Matcher Engine & Parameters";
      case "analytics": return "Telemetry & Analytics";
      case "terminal": return "Live Diagnostics & Logs";
      default: return "Dashboard";
    }
  };

  const getTabSubtitle = () => {
    switch (activeTab) {
      case "dashboard": return "Real-time AI crawler, automated scoring, and curated match streams.";
      case "resume": return "Drag-and-drop resume parser, skill extraction, and profile settings.";
      case "matching": return "Thresholds, keyword tagging rules, and notification preferences.";
      case "analytics": return "Performance telemetry, platform yield, and match distributions.";
      case "terminal": return "Daemon stdout stream, nodemailer verification, and diagnostics.";
      default: return "";
    }
  };

  return (
    <header className="top-navbar">
      <div className="nav-header-left">
        <h1>
          <span>{getTabTitle()}</span>
        </h1>
        <p>{getTabSubtitle()}</p>
      </div>

      <div className="nav-header-right">
        {/* Live Server Indicator */}
        <div className="header-status-pill" title="Backend connection active">
          <span className={`status-dot-pulse ${isHunting ? "hunting" : ""}`} />
          <span>{isHunting ? "Crawler Active" : "Engine Online"}</span>
        </div>

        {/* Profile Email Indicator */}
        {profile.email && (
          <div className="header-email-pill" title="Configured notification recipient">
            <Mail size={13} color="var(--violet)" />
            <span>{profile.email}</span>
          </div>
        )}

        {/* Test Email Alert Action */}
        <button 
          type="button" 
          className="btn-secondary" 
          onClick={onSendTestEmail}
          title="Dispatch latest cached matches to your email"
        >
          <Send size={13} />
          <span>Test Digest</span>
        </button>

        {/* Quick Scrape Action */}
        <button 
          type="button" 
          className="btn-primary" 
          onClick={() => onStartHunt()}
          disabled={isHunting}
        >
          {isHunting ? (
            <>
              <RefreshCw size={14} className="spin" style={{ animation: "spin 1s linear infinite" }} />
              <span>Scanning...</span>
            </>
          ) : (
            <>
              <Zap size={14} />
              <span>Scrape Now</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
