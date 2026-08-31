import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import confetti from "canvas-confetti";
import { 
  Zap, 
  User, 
  Sliders, 
  BarChart3, 
  Terminal, 
  Bookmark, 
  Sparkles,
  Layers,
  Activity,
  CheckCircle2,
  RefreshCw,
  Mail
} from "lucide-react";

import Navbar from "./components/Navbar";
import DashboardTab from "./components/DashboardTab";
import ResumeTab from "./components/ResumeTab";
import MatchingEngineTab from "./components/MatchingEngineTab";
import AnalyticsTab from "./components/AnalyticsTab";
import TerminalTab from "./components/TerminalTab";
import JobModal from "./components/JobModal";
import ToastContainer from "./components/ToastContainer";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState("dashboard");

  // System Stats & Latest Matches
  const [stats, setStats] = useState({
    uptime: "0s",
    lastRun: null,
    totalAlertsSent: 0,
    nextRun: "Daily 9:00 AM IST",
    latestMatchedJobs: []
  });

  // User Profile & Settings
  const [profile, setProfile] = useState({
    name: "Prithviraj Dhavan",
    email: "",
    skills: [],
    minMatchScore: 20,
    maxJobsPerEmail: 15,
    jobTypeKeywords: ["intern", "internship", "fresher"],
    locationKeywords: ["remote", "india"]
  });

  // Diagnostics Logs
  const [logs, setLogs] = useState([]);
  const [isPolledLogsActive, setIsPolledLogsActive] = useState(false);

  // Scraper Engine States
  const [isHunting, setIsHunting] = useState(false);
  const [huntProgress, setHuntProgress] = useState([]);
  const [huntFilters, setHuntFilters] = useState({
    keyword: "",
    country: "",
    type: ""
  });

  // Resume Upload State
  const [isUploadingResume, setIsUploadingResume] = useState(false);

  // Bookmarks (saved in localStorage)
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem("jobpulse_bookmarks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Job Modal for detailed inspect
  const [selectedJobForModal, setSelectedJobForModal] = useState(null);

  // Toasts Stack
  const [toasts, setToasts] = useState([]);

  // Toast Helper
  const triggerToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Persist Bookmarks
  useEffect(() => {
    try {
      localStorage.setItem("jobpulse_bookmarks", JSON.stringify(bookmarks));
    } catch (e) {
      console.error("Failed to save bookmarks to localStorage", e);
    }
  }, [bookmarks]);

  // Initial Data Fetch
  useEffect(() => {
    fetchProfile();
    fetchStats();
    fetchLogs();

    const statsInterval = setInterval(() => {
      fetchStats();
    }, 10000);

    return () => clearInterval(statsInterval);
  }, []);

  // Poll logs when on terminal tab or when live polling enabled
  useEffect(() => {
    let logsInterval;
    if (activeTab === "terminal" || isPolledLogsActive) {
      fetchLogs();
      logsInterval = setInterval(fetchLogs, 3500);
    }
    return () => {
      if (logsInterval) clearInterval(logsInterval);
    };
  }, [activeTab, isPolledLogsActive]);

  // ── API Fetchers ──────────────────────────────────────────────────────────
  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API_BASE}/profile`);
      if (res.data) {
        setProfile(res.data);
      }
    } catch (err) {
      console.error("Failed to load profile", err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE}/state`);
      if (res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error("Failed to load stats", err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/logs`);
      if (res.data && res.data.logs) {
        setLogs(res.data.logs);
      }
    } catch (err) {
      console.error("Failed to load logs", err);
    }
  };

  // ── Actions ───────────────────────────────────────────────────────────────
  const saveProfileSettings = async () => {
    try {
      const res = await axios.post(`${API_BASE}/profile`, profile);
      if (res.data && res.data.profile) {
        setProfile(res.data.profile);
      }
      triggerToast("Profile & matching preferences saved successfully!", "success");
      fetchStats();
      fetchLogs();
    } catch (err) {
      console.error(err);
      triggerToast("Failed to save profile settings", "error");
    }
  };

  const uploadResume = async (file) => {
    const isPdf = file.type === "application/pdf" || 
                  file.type === "application/x-pdf" || 
                  file.name?.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return triggerToast("Please select a valid PDF format resume (.pdf)", "error");
    }

    const formData = new FormData();
    formData.append("resume", file);

    setIsUploadingResume(true);
    triggerToast("Scanning PDF resume and extracting technical skills...", "info");

    try {
      const res = await axios.post(`${API_BASE}/upload-resume`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res.data && res.data.skills) {
        setProfile((prev) => ({
          ...prev,
          skills: res.data.skills
        }));
        if (res.data.skills.length > 0) {
          triggerToast(`Extracted ${res.data.skills.length} skills from your resume!`, "success");
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.7 }
          });
        } else {
          triggerToast("Resume scanned! No standard keywords detected — you can add them manually below.", "info");
        }
      }
      fetchStats();
      fetchLogs();
    } catch (err) {
      console.error(err);
      triggerToast(err.response?.data?.error || "Failed to parse resume", "error");
    } finally {
      setIsUploadingResume(false);
    }
  };

  const startLiveJobHunt = async () => {
    setIsHunting(true);
    setHuntProgress([
      "⚡ Initializing scraper pipeline...",
      "🌐 Connecting to Remotive and Arbeitnow APIs..."
    ]);

    const t1 = setTimeout(() => {
      setHuntProgress((prev) => [...prev, "📥 Normalizing and parsing raw job payload streams..."]);
    }, 700);

    const t2 = setTimeout(() => {
      setHuntProgress((prev) => [...prev, "🧠 Calculating weighted NLP match scores against your skills..."]);
    }, 1500);

    try {
      const params = {};
      if (huntFilters.keyword) params.keyword = huntFilters.keyword;
      if (huntFilters.country) params.country = huntFilters.country;
      if (huntFilters.type) params.type = huntFilters.type;

      const res = await axios.get(`${API_BASE}/run`, { params });
      const foundCount = res.data?.jobs?.length || 0;

      setHuntProgress((prev) => [
        ...prev,
        `✅ Pipeline completed! Found ${foundCount} qualifying job matches.`,
        `📧 Dispatched alert notification to ${profile.email || "configured account"}`
      ]);

      triggerToast(`Live scrape completed: ${foundCount} matched jobs!`, "success");

      // Confetti burst on jobs found
      if (foundCount > 0) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      fetchStats();
      fetchLogs();
    } catch (err) {
      console.error(err);
      setHuntProgress((prev) => [...prev, `❌ Scraper execution failed: ${err.message}`]);
      triggerToast("Error during scraper execution", "error");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsHunting(false);
    }
  };

  const triggerTestEmail = async () => {
    if (!stats.latestMatchedJobs || stats.latestMatchedJobs.length === 0) {
      return triggerToast("No matched jobs available. Run a job scrape first!", "error");
    }

    triggerToast("Sending test email alert...", "info");
    try {
      await axios.post(`${API_BASE}/trigger-test-email`);
      triggerToast("Test email alert delivered successfully!", "success");
      fetchStats();
      fetchLogs();
    } catch (err) {
      console.error(err);
      triggerToast(err.response?.data?.error || "Failed to send email alert. Verify EMAIL_USER & EMAIL_PASS.", "error");
    }
  };

  const toggleBookmark = (job) => {
    const isAlready = bookmarks.some((b) => b.id === job.id || b.applyLink === job.applyLink);
    if (isAlready) {
      setBookmarks((prev) => prev.filter((b) => b.id !== job.id && b.applyLink !== job.applyLink));
      triggerToast("Job removed from bookmarks", "info");
    } else {
      setBookmarks((prev) => [...prev, job]);
      triggerToast("Job saved to bookmarks!", "success");
    }
  };

  const copyJobLink = (link) => {
    if (navigator.clipboard && link) {
      navigator.clipboard.writeText(link);
      triggerToast("Job URL copied to clipboard!", "success");
    }
  };

  const totalMatchesCount = stats.latestMatchedJobs?.length || 0;

  return (
    <div className="app-layout">
      {/* Toast Stack */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Full Job Modal */}
      <JobModal 
        job={selectedJobForModal}
        isOpen={Boolean(selectedJobForModal)}
        onClose={() => setSelectedJobForModal(null)}
        onCopyLink={copyJobLink}
        isBookmarked={selectedJobForModal ? bookmarks.some(b => b.id === selectedJobForModal.id || b.applyLink === selectedJobForModal.applyLink) : false}
        onToggleBookmark={toggleBookmark}
      />

      {/* ── Sidebar Navigation ────────────────────────────────────────────── */}
      <aside className="sidebar">
        {/* Brand Header */}
        <div className="brand-section">
          <div className="brand-logo-badge">
            <Zap size={22} />
          </div>
          <div>
            <div className="brand-title">JobPulse AI</div>
            <div className="brand-version">Automated Radar</div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="nav-menu">
          <div 
            className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            <div className="nav-icon"><Zap size={18} /></div>
            <span>Live Job Radar</span>
            {totalMatchesCount > 0 && (
              <span className={`nav-badge ${activeTab === "dashboard" ? "active-badge" : ""}`}>
                {totalMatchesCount}
              </span>
            )}
          </div>

          <div 
            className={`nav-item ${activeTab === "resume" ? "active" : ""}`}
            onClick={() => setActiveTab("resume")}
          >
            <div className="nav-icon"><User size={18} /></div>
            <span>AI Resume & Skills</span>
            {(profile.skills || []).length > 0 && (
              <span className="nav-badge">
                {profile.skills.length}
              </span>
            )}
          </div>

          <div 
            className={`nav-item ${activeTab === "matching" ? "active" : ""}`}
            onClick={() => setActiveTab("matching")}
          >
            <div className="nav-icon"><Sliders size={18} /></div>
            <span>Matching Rules</span>
          </div>

          <div 
            className={`nav-item ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => setActiveTab("analytics")}
          >
            <div className="nav-icon"><BarChart3 size={18} /></div>
            <span>Telemetry</span>
          </div>

          <div 
            className={`nav-item ${activeTab === "terminal" ? "active" : ""}`}
            onClick={() => setActiveTab("terminal")}
          >
            <div className="nav-icon"><Terminal size={18} /></div>
            <span>Live Logs</span>
          </div>
        </nav>

        {/* Sidebar Telemetry Footer */}
        <div className="sidebar-footer">
          <div className="telemetry-card">
            <div className="telemetry-header">
              <span className="telemetry-title">Engine Health</span>
              <span className={`status-dot-pulse ${isHunting ? "hunting" : ""}`} />
            </div>
            <div className="telemetry-meta">
              <Activity size={13} color="var(--cyan)" />
              <span>{isHunting ? "Pipeline active..." : "Standing by (9 AM cron)"}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Panel Content ────────────────────────────────────────────── */}
      <div className="main-wrapper">
        {/* Top Navbar */}
        <Navbar 
          activeTab={activeTab}
          profile={profile}
          stats={stats}
          isHunting={isHunting}
          onStartHunt={startLiveJobHunt}
          onSendTestEmail={triggerTestEmail}
        />

        {/* Page Tab Canvas */}
        <main className="page-container">
          {activeTab === "dashboard" && (
            <DashboardTab 
              stats={stats}
              profile={profile}
              isHunting={isHunting}
              huntProgress={huntProgress}
              huntFilters={huntFilters}
              setHuntFilters={setHuntFilters}
              onStartHunt={startLiveJobHunt}
              bookmarks={bookmarks}
              onToggleBookmark={toggleBookmark}
              onViewJobDetails={(job) => setSelectedJobForModal(job)}
            />
          )}

          {activeTab === "resume" && (
            <ResumeTab 
              profile={profile}
              setProfile={setProfile}
              onSaveProfile={saveProfileSettings}
              onUploadResume={uploadResume}
              isUploading={isUploadingResume}
            />
          )}

          {activeTab === "matching" && (
            <MatchingEngineTab 
              profile={profile}
              setProfile={setProfile}
              onSaveProfile={saveProfileSettings}
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsTab 
              stats={stats}
              profile={profile}
            />
          )}

          {activeTab === "terminal" && (
            <TerminalTab 
              logs={logs}
              isPolledLogsActive={isPolledLogsActive}
              setIsPolledLogsActive={setIsPolledLogsActive}
              onRefreshLogs={() => {
                fetchLogs();
                triggerToast("Console stdout logs refreshed", "success");
              }}
              onSendTestEmail={triggerTestEmail}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;