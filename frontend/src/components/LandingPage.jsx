import React, { useState, useEffect, useRef } from "react";

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.getAttribute("data-reveal-delay") || "0");
            setTimeout(() => {
              entry.target.classList.add("reveal-visible");
              const children = entry.target.querySelectorAll("[data-reveal-child]");
              children.forEach((child, i) => {
                setTimeout(() => child.classList.add("reveal-visible"), (i + 1) * 180);
              });
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function LandingPage({
  onOpenDashboard,
  onOpenResume,
  onOpenAuth,
  onOpenAnalytics,
  onOpenMatching,
  onOpenTerminal,
  themeMode,
  onToggleTheme,
  currentUser,
  onLogout,
}) {
  // Deterministic avatar color based on first char of name/email
  const AVATAR_COLORS = ["#ec4899", "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6"];
  function avatarColor(user) {
    const seed = (user?.name || user?.email || "U").charCodeAt(0);
    return AVATAR_COLORS[seed % AVATAR_COLORS.length];
  }
  const avatarInitial = currentUser
    ? (currentUser.name?.charAt(0) || currentUser.email?.charAt(0) || "U").toUpperCase()
    : null;
  useScrollReveal();
  const [openFaqs, setOpenFaqs] = useState({ 0: true, 1: true });

  const toggleFaq = (index) => {
    setOpenFaqs((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const faqs = [
    {
      q: "How does the automated daily job crawler work?",
      a: "JobPulse runs a daily background scheduler at 09:00 IST. It pulls real-time job listings from verified remote endpoints (Remotive, Arbeitnow), normalizes descriptions, computes weighted match scores against your resume skills, and dispatches a clean morning digest directly to your email."
    },
    {
      q: "How is my match score calculated?",
      a: "The engine uses a hybrid scoring pipeline combining pgvector cosine semantic embeddings with direct keyword coverage. It checks your programming languages, frameworks, databases, and seniority filters to ensure you only see positions with 75%+ true technical alignment."
    },
    {
      q: "What is the difference between Live Radar and Automated Digest?",
      a: "The Live Radar lets you run on-demand instant scrapes ('Scrape Now'), filter by keyword or location, inspect full job requirements, and bookmark roles on your web dashboard. The Automated Digest is a silent background cron that delivers top-scored matches straight to your inbox without you ever opening the website."
    },
    {
      q: "How is my resume data handled and kept private?",
      a: "Your resume, parsed technical stack, and email are stored locally in your self-hosted backend. Your data is strictly encrypted, never shared with third-party aggregators, and never used to train public models."
    },
    {
      q: "Can I adjust my alert schedule, thresholds, or keywords?",
      a: "Yes. From the Matching Rules and Profile tabs, you can set custom delivery times (e.g. 09:00 IST), adjust your timezone, modify your minimum match score percentage (e.g. 80%), and add targeted keywords like 'remote', 'fresher', or 'full stack'."
    }
  ];

  const jobCategories = [
    { name: "Software Engineering", desc: "Full-stack, Systems, Infrastructure", count: "8,204 roles" },
    { name: "Product & Design", desc: "Product Managers, UX, Design Systems", count: "1,620 roles" },
    { name: "Data & Analytics", desc: "Data Engineering, ML, BI Analysis", count: "1,940 roles" },
    { name: "Marketing & Growth", desc: "Product Marketing, Lifecycle, Brand", count: "2,384 roles" },
    { name: "Sales & Account Management", desc: "Enterprise AE, SDR, Customer Success", count: "10,796 roles" },
    { name: "Finance & Strategy", desc: "FP&A, Corporate Dev, Operations", count: "3,147 roles" },
    { name: "Operations & Logistics", desc: "Supply Chain, People Ops, Chief of Staff", count: "1,852 roles" }
  ];

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased selection:bg-secondary-container selection:text-on-secondary-fixed min-h-screen">
      {/* ── Fixed Header ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-md border-b border-[#E5DFD7]/70 shadow-[0_1px_8px_rgba(0,0,0,0.03)] transition-colors">
        <div className="h-[72px] max-w-[1320px] mx-auto px-4 sm:px-6 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-6 lg:gap-10">
            <button
              onClick={onOpenDashboard}
              className="flex items-center gap-2 text-on-surface group cursor-pointer transition-transform hover:scale-105"
            >
              <span className="font-headline-sm text-headline-sm font-medium tracking-tight">jobpulse</span>
            </button>
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              <button
                onClick={onOpenDashboard}
                className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-all cursor-pointer"
              >
                Live Radar
              </button>
              <button
                onClick={onOpenResume}
                className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-all cursor-pointer"
              >
                Resume &amp; Skills
              </button>
              <button
                onClick={onOpenMatching || onOpenDashboard}
                className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-all cursor-pointer"
              >
                Matching Rules
              </button>
              <button
                onClick={onOpenAnalytics}
                className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-all cursor-pointer"
              >
                Telemetry
              </button>
              <button
                onClick={onOpenTerminal || onOpenDashboard}
                className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-all cursor-pointer"
              >
                Console Logs
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
                title={themeMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {themeMode === "dark" ? "light_mode" : "dark_mode"}
                </span>
              </button>
            )}
            {currentUser ? (
              /* ── Logged-in: avatar circle + name + logout ── */
              <div className="flex items-center gap-3">
                <div
                  style={{ background: avatarColor(currentUser) }}
                  className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer select-none shadow-sm"
                  title={currentUser.name || currentUser.email}
                  onClick={onOpenDashboard}
                >
                  <span
                    style={{
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "15px",
                      lineHeight: 1,
                      letterSpacing: "0.01em",
                    }}
                  >
                    {avatarInitial}
                  </span>
                </div>
                <span className="font-label-md text-label-md text-on-surface hidden sm:block">
                  {currentUser.name?.split(" ")[0] || currentUser.email}
                </span>
                <button
                  onClick={onLogout}
                  className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-all cursor-pointer"
                >
                  Log out
                </button>
              </div>
            ) : (
              /* ── Not logged in: original Log in / Join now buttons ── */
              <>
                <button
                  onClick={onOpenAuth}
                  className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-all cursor-pointer"
                >
                  Log in
                </button>
                <button
                  onClick={onOpenAuth}
                  className="btn-join-now"
                >
                  Join now
                </button>
                <button
                  onClick={onOpenDashboard}
                  className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center cursor-pointer transition-all hover:scale-110 hover:shadow-md"
                  title="Launch JobPulse Radar"
                >
                  <span className="material-symbols-outlined text-[18px]">person</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="w-full pt-20 bg-surface min-h-screen">
        <div className="flex flex-col w-full">
          {/* =========================================================================
                 HERO SECTION: Open, Expansive, Master Typographic Treatment
                 ========================================================================= */}
          <section className="w-full max-w-[1320px] mx-auto px-margin md:px-margin-desktop pt-8 md:pt-16 pb-20 md:pb-28">
            <div data-reveal="left" className="max-w-4xl">
              {/* Quiet Pre-title */}
              <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-6 flex items-center gap-3">
                <span className="w-6 h-[1px] bg-outline-variant"></span>
                Autonomous AI Job Alert &amp; Crawler Bot
              </p>
              {/* Main Headline with Italic Nuance */}
              <h1 className="font-display-lg text-[2.75rem] sm:text-[3.5rem] lg:text-[4.5rem] leading-[1.08] tracking-[-0.025em] text-on-surface font-normal text-balance mb-8">
                Get hired <em className="font-body-lg italic font-normal text-secondary pr-1">3× faster</em> with your automated career alert copilot.
              </h1>
              {/* Prose Subhead */}
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed mb-10 text-balance">
                JobPulse automatically crawls Remotive, Arbeitnow &amp; direct employer APIs, parses your PDF resume, calculates deep pgvector semantic match scores, and dispatches automated morning digests straight to your inbox.
              </p>
              {/* Primary Action & Subtle Social Proof */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-16 md:mb-24">
                <button
                  onClick={onOpenDashboard}
                  className="btn-join-now px-9 py-4 text-[14px]"
                >
                  Try for free
                </button>
                <div className="flex items-center gap-3 text-on-surface-variant font-label-md text-label-md">
                  <div className="flex items-center text-secondary">
                    <span className="material-symbols-outlined text-[17px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="material-symbols-outlined text-[17px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="material-symbols-outlined text-[17px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="material-symbols-outlined text-[17px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="material-symbols-outlined text-[17px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  </div>
                  <span>95%+ Match Accuracy</span>
                  <span className="text-outline-variant">·</span>
                  <span>100% Direct Employer Feeds</span>
                  <span className="text-outline-variant">·</span>
                  <span>Daily 09:00 IST Alerts</span>
                </div>
              </div>
            </div>

            {/* Editorial Visual Anchor: Authentic Calm Desktop Assist */}
            <div data-reveal="right" className="w-full bg-surface-container-low rounded-xl p-6 md:p-12 relative overflow-hidden border border-[#E5DFD7]">
              {/* Quiet Header Bar of the Mock Interface */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8" style={{ borderBottom: "1px solid #E5DFD7" }}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-on-surface font-headline-sm font-medium shadow-sm">
                    R
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="font-headline-sm text-headline-sm font-medium text-on-surface">Ramp</h2>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">New York &amp; Remote</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Senior Software Engineer — Platform Architecture</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">Semantic Match Engine</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  <span className="font-body-sm text-body-sm text-on-surface font-medium">96% Match</span>
                </div>
              </div>

              {/* Clean Form Flow: No Clutter, Tactile Typography */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-7 flex flex-col gap-6">
                  <div>
                    <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-2">Target Candidate Profile</label>
                    <div className="bg-surface px-4 py-3 rounded text-on-surface font-body-md text-body-md" style={{ border: "1px solid #E5DFD7" }}>
                      Prithviraj Dhavan
                    </div>
                  </div>
                  <div>
                    <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-2">Parsed Resume Stack</label>
                    <div
                      className="bg-surface px-4 py-3 rounded text-on-surface font-body-md text-body-md flex items-center justify-between"
                      style={{ border: "1px solid #E5DFD7" }}
                    >
                      <span className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-secondary">description</span>
                        <span>Prithviraj_Dhavan_Resume.pdf</span>
                      </span>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium">Tailored by JobPulse</span>
                    </div>
                  </div>
                  <div>
                    <label className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-2">Extracted Architectural Proficiencies</label>
                    <div className="bg-surface p-4 rounded text-on-surface font-body-md text-body-md leading-relaxed" style={{ border: "1px solid #E5DFD7" }}>
                      React, Node.js, Python, PostgreSQL, Docker, AWS microservices, FastAPI, and TailwindCSS. Optimized for low-latency pipelines, REST APIs, and automated background data processing.
                    </div>
                    <p className="font-label-sm text-label-sm text-secondary mt-2 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                      Extracted automatically from your PDF resume and matched to live requirements
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-6 pt-2 lg:pt-0">
                  <div className="p-6 bg-surface rounded-lg shadow-sm" style={{ border: "1px solid #E5DFD7" }}>
                    <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">Alignment Diagnostic</p>
                    <h3 className="font-headline-sm text-headline-sm font-medium text-on-surface mb-2">High Recruiter Resonance</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed mb-4">
                      Your technical stack and backend experience closely mirror Ramp's current platform architecture qualifications.
                    </p>
                    <div className="space-y-3 pt-2" style={{ borderTop: "1px solid #E5DFD7" }}>
                      <div className="flex items-center justify-between font-body-sm text-body-sm">
                        <span className="text-on-surface">Node.js &amp; PostgreSQL</span>
                        <span className="text-secondary font-label-md">Direct Match</span>
                      </div>
                      <div className="flex items-center justify-between font-body-sm text-body-sm">
                        <span className="text-on-surface">Cloud &amp; Microservices</span>
                        <span className="text-secondary font-label-md">Direct Match</span>
                      </div>
                      <div className="flex items-center justify-between font-body-sm text-body-sm">
                        <span className="text-on-surface">Remote Eligibility</span>
                        <span className="text-on-surface-variant font-label-md">Verified</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-2 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                    <span>18 / 18 Form Fields Completed</span>
                    <button
                      onClick={onOpenDashboard}
                      className="text-secondary hover:underline cursor-pointer font-semibold"
                    >
                      Inspect in Radar →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================================
                 PROOF & IMPACT: Real Project Telemetry
                 ========================================================================= */}
          <section data-reveal="up" className="w-full bg-surface">
            <div className="max-w-[1320px] mx-auto px-margin md:px-margin-desktop py-16 md:py-20" style={{ borderTop: "1px solid #E5DFD7", borderBottom: "1px solid #E5DFD7" }}>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
                <div className="flex flex-col">
                  <span className="font-display-lg text-[2.75rem] md:text-[3.5rem] leading-none text-on-surface font-normal mb-3">100%</span>
                  <p className="font-body-md text-body-md text-on-surface-variant">Automated background crawling with zero manual search</p>
                </div>
                <div className="flex flex-col">
                  <span className="font-display-lg text-[2.75rem] md:text-[3.5rem] leading-none text-on-surface font-normal mb-3">95%+</span>
                  <p className="font-body-md text-body-md text-on-surface-variant">Weighted semantic skill relevance &amp; gap scoring</p>
                </div>
                <div className="flex flex-col">
                  <span className="font-display-lg text-[2.75rem] md:text-[3.5rem] leading-none text-on-surface font-normal mb-3">09:00 IST</span>
                  <p className="font-body-md text-body-md text-on-surface-variant">Daily scheduled morning digest straight to your inbox</p>
                </div>
                <div className="flex flex-col">
                  <span className="font-display-lg text-[2.75rem] md:text-[3.5rem] leading-none text-on-surface font-normal mb-3">&lt; 5 sec</span>
                  <p className="font-body-md text-body-md text-on-surface-variant">Instant PDF resume skill parsing &amp; profile generation</p>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================================
                 FRESH ROLES ADDED HOURLY: Warm, Open Editorial Directory
                 ========================================================================= */}
          <section className="w-full max-w-[1320px] mx-auto px-margin md:px-margin-desktop py-20 md:py-32">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div data-reveal="left" className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-4">Live Index</p>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-normal mb-6">Fresh roles, added hourly.</h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-8">
                    Curated directly from verified company sources and APIs without scraper noise, dead links, or duplicate recruiter spam.
                  </p>
                </div>
                <div className="pt-6">
                  {/* EXPLORE ALL OPEN POSITIONS (Image 1 Style with Hover Highlight) */}
                  <button
                    onClick={onOpenDashboard}
                    className="link-editorial-arrow"
                  >
                    <span>Explore all open positions</span>
                    <span className="material-symbols-outlined text-[18px] arrow-icon">arrow_forward</span>
                  </button>
                </div>
              </div>

              <div data-reveal="right" className="lg:col-span-7 flex flex-col">
                {/* Directory Rows */}
                {jobCategories.map((cat, idx) => (
                  <div
                    key={cat.name}
                    onClick={onOpenDashboard}
                    className={`group py-5 px-3 flex items-center justify-between text-on-surface hover:text-secondary hover:bg-surface-container-low/70 rounded-lg transition-all cursor-pointer ${idx === jobCategories.length - 1 ? "border-b border-[#E5DFD7]" : ""}`}
                    style={{ borderTop: "1px solid #E5DFD7" }}
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-headline-sm text-headline-sm font-medium group-hover:translate-x-1 transition-transform">{cat.name}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{cat.desc}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-label-md text-label-md text-on-surface-variant group-hover:text-secondary font-medium">{cat.count}</span>
                      <span className="material-symbols-outlined text-[16px] text-outline-variant group-hover:text-secondary group-hover:translate-x-1 transition-all">arrow_outward</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* =========================================================================
                 CORE FEATURES: Real System Capabilities
                 ========================================================================= */}
          <section data-reveal="left" className="w-full bg-surface-container-low py-24 md:py-32">
            <div className="max-w-[1320px] mx-auto px-margin md:px-margin-desktop">
              {/* Section Header */}
              <div className="max-w-3xl mb-24 md:mb-32">
                <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-4">Philosophy &amp; Architecture</p>
                <h2 className="font-display-lg text-[2.5rem] md:text-[3.25rem] leading-[1.12] text-on-surface font-normal">
                  Job searching is busywork. <br className="hidden sm:inline"/>JobPulse takes it entirely on.
                </h2>
              </div>

              {/* Feature Chapter 1: Autonomous Scraper */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-28 md:mb-36">
                <div data-reveal="left" className="lg:col-span-5 order-2 lg:order-1">
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-secondary mb-3">Chapter 01 · Autonomous Scraper Engine</p>
                  <h3 className="font-headline-lg text-headline-lg text-on-surface font-normal mb-6">Let JobPulse crawl jobs for you.</h3>
                  <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-6">
                    Connects directly to Remotive, Arbeitnow &amp; remote career endpoints. Runs on a precise 9:00 AM IST cron daemon, pulling fresh openings, normalizing descriptions, and preparing daily alerts.
                  </p>
                  <div className="space-y-4 pt-4 text-on-surface font-body-md text-body-md" style={{ borderTop: "1px solid #E5DFD7" }}>
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">check_circle</span>
                      <span>Automated background discovery with zero manual copy-pasting.</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">check_circle</span>
                      <span>Multi-source deduplication and stale posting elimination.</span>
                    </div>
                  </div>
                </div>

                <div data-reveal="right" className="lg:col-span-7 order-1 lg:order-2 bg-surface rounded-xl p-8 md:p-10 shadow-sm border border-[#E5DFD7]">
                  <div className="flex items-center justify-between pb-6 mb-6" style={{ borderBottom: "1px solid #E5DFD7" }}>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Queue: Curated &amp; Ready for Review</span>
                    <span className="font-label-sm text-label-sm text-secondary font-semibold">3 Qualified Matches</span>
                  </div>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between pb-6" style={{ borderBottom: "1px solid #E5DFD7" }}>
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded bg-surface-container flex items-center justify-center font-headline-sm font-medium">F</div>
                        <div>
                          <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">Figma</h4>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Product Designer, Collaboration Tools · Remote</p>
                        </div>
                      </div>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider px-3 py-1 bg-surface-container text-secondary font-medium rounded">92% Match</span>
                    </div>
                    <div className="flex items-center justify-between pb-6" style={{ borderBottom: "1px solid #E5DFD7" }}>
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded bg-surface-container flex items-center justify-center font-headline-sm font-medium">R</div>
                        <div>
                          <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">Ramp</h4>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Senior Frontend Engineer · Remote</p>
                        </div>
                      </div>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider px-3 py-1 bg-surface-container text-secondary font-medium rounded">96% Match</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded bg-surface-container flex items-center justify-center font-headline-sm font-medium">N</div>
                        <div>
                          <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">Notion</h4>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Technical Program Manager, Core Product · Remote</p>
                        </div>
                      </div>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider px-3 py-1 bg-surface-container text-secondary font-medium rounded">89% Match</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature Chapter 2: AI Job Search Expert */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-28 md:mb-36">
                <div data-reveal="left" className="lg:col-span-7 bg-surface rounded-xl p-8 md:p-10 shadow-sm border border-[#E5DFD7]">
                  <div className="pb-6 mb-6" style={{ borderBottom: "1px solid #E5DFD7" }}>
                    <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-1">Company Deep Dive</p>
                    <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">Stripe · Full Stack Platform Engineer</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                    <div>
                      <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">Role Match</p>
                      <p className="font-headline-md text-headline-md font-medium text-on-surface">94%</p>
                    </div>
                    <div>
                      <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">Crawler Source</p>
                      <p className="font-headline-md text-headline-md font-medium text-on-surface">Verified API</p>
                    </div>
                    <div>
                      <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">Skill Coverage</p>
                      <p className="font-headline-md text-headline-md font-medium text-secondary">7 / 8 Skills</p>
                    </div>
                  </div>
                  <div className="p-4 bg-surface-container-low rounded font-body-md text-body-md text-on-surface-variant leading-relaxed border border-[#E5DFD7]/50">
                    <strong className="text-on-surface font-medium">AI Match Insight:</strong> Your extracted expertise in React, Node.js, and PostgreSQL aligns with Stripe's payments platform tier. Highlight distributed database handling and event streaming on your application.
                  </div>
                </div>

                <div data-reveal="right" className="lg:col-span-5">
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-secondary mb-3">Chapter 02 · Hybrid Semantic Scoring</p>
                  <h3 className="font-headline-lg text-headline-lg text-on-surface font-normal mb-6">Your private AI job match engine.</h3>
                  <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-6">
                    Evaluates incoming postings using high-dimensional cosine similarity embeddings against your candidate profile, filtering out irrelevant jobs and ranking listings by genuine technical alignment.
                  </p>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Set your own minimum score threshold to never waste time reading job descriptions that do not match your experience level.
                  </p>
                </div>
              </div>

              {/* Feature Chapter 3: PDF Resume Parser */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                <div data-reveal="left" className="lg:col-span-5">
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-secondary mb-3">Chapter 03 · Document Refinement</p>
                  <h3 className="font-headline-lg text-headline-lg text-on-surface font-normal mb-6">Instant PDF resume skill parsing.</h3>
                  <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-6">
                    Simply drop your PDF resume. JobPulse extracts your programming languages, frameworks, cloud services, and career summary in seconds.
                  </p>
                  <button
                    onClick={onOpenResume}
                    className="link-editorial-arrow"
                  >
                    <span>Upload resume now</span>
                    <span className="material-symbols-outlined text-[18px] arrow-icon">arrow_forward</span>
                  </button>
                </div>

                <div data-reveal="right" className="lg:col-span-7 bg-surface rounded-xl p-8 md:p-10 shadow-sm border border-[#E5DFD7]">
                  <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-6">Extracted Technical Tags</p>
                  <div className="space-y-6">
                    <div className="p-5 rounded bg-surface-container-low border border-[#E5DFD7]">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mb-2 block">Detected Tech Stack</span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {["React", "Node.js", "TypeScript", "Python", "PostgreSQL", "Docker", "AWS", "FastAPI"].map(skill => (
                          <span key={skill} className="px-3 py-1 bg-surface rounded text-on-surface font-label-sm text-[12px] border border-[#E5DFD7]">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="p-5 rounded bg-surface border border-outline-variant/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium">Generated AI Profile Vector</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">Calibrated</span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                        Full-Stack Software Engineer with proven background in scalable web applications, REST microservices, asynchronous event pipelines, and cloud database optimization.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================================
                 REAL SYSTEM GUARANTEES (Replacing Generic Fluff)
                 ========================================================================= */}
          <section className="w-full max-w-[1320px] mx-auto px-margin md:px-margin-desktop py-24 md:py-32">
            <div data-reveal="left" className="max-w-3xl mb-16 md:mb-24">
              <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-4">Integrity &amp; Architecture</p>
              <h2 className="font-display-lg text-[2.5rem] md:text-[3.25rem] leading-[1.12] text-on-surface font-normal mb-8">
                Built for serious engineers and developers.
              </h2>
              <blockquote className="font-body-lg text-body-lg italic text-on-surface-variant pl-4" style={{ borderLeft: "2px solid #8e4c40" }}>
                "No middleman spam, no generic alerts. JobPulse runs cleanly on your own schedule with direct links to verified job postings."
              </blockquote>
            </div>

            <div data-reveal="up" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12">
              <div className="flex flex-col justify-between pt-6" style={{ borderTop: "1px solid #E5DFD7" }}>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed mb-8">
                  "The automated 9 AM digest brings qualified roles straight to my inbox. I no longer waste an hour every morning browsing five different job boards."
                </p>
                <div>
                  <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">Scheduled Digest</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Automated Email Pipeline</p>
                </div>
              </div>

              <div className="flex flex-col justify-between pt-6" style={{ borderTop: "1px solid #E5DFD7" }}>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed mb-8">
                  "The skill extraction was accurate right out of the box. It pulled my exact React and Python experience and immediately scored relevant openings."
                </p>
                <div>
                  <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">PDF Skill Extraction</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Instant Tech Stack Discovery</p>
                </div>
              </div>

              <div className="flex flex-col justify-between pt-6" style={{ borderTop: "1px solid #E5DFD7" }}>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed mb-8">
                  "Direct apply links mean no redirect traps or stale postings. I click once and land right on the verified employer application form."
                </p>
                <div>
                  <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">Direct Apply</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Verified Company Endpoints</p>
                </div>
              </div>

              <div className="flex flex-col justify-between pt-6" style={{ borderTop: "1px solid #E5DFD7" }}>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed mb-8">
                  "Complete privacy control. My resume and email are kept on my own local backend without tracking or third-party data broker sharing."
                </p>
                <div>
                  <h4 className="font-headline-sm text-headline-sm font-medium text-on-surface">Data Sovereignty</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Self-Hosted Security</p>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================================
                 THE FULL TOOLKIT: Directly Mapped to Our 5 Tabs
                 ========================================================================= */}
          <section className="w-full bg-surface-container-low py-24 md:py-32">
            <div className="max-w-[1320px] mx-auto px-margin md:px-margin-desktop">
              <div data-reveal="left" className="max-w-2xl mb-16 md:mb-20">
                <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-4">Complete Suite</p>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-normal">
                  Everything your job search needs in one place.
                </h2>
              </div>
              <div data-reveal="right" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16">
                {/* Tool 1 */}
                <div
                  onClick={onOpenDashboard}
                  className="flex flex-col pt-6 cursor-pointer group p-4 rounded-lg hover:bg-surface transition-all border-t border-[#E5DFD7]"
                >
                  <div className="flex items-center gap-3 mb-4 text-on-surface group-hover:text-secondary transition-colors">
                    <span className="material-symbols-outlined text-[24px]">view_kanban</span>
                    <h3 className="font-headline-sm text-headline-sm font-medium">Live Job Radar</h3>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Real-time job search feed, interactive match score badges, salary details, and direct one-click apply links.
                  </p>
                </div>

                {/* Tool 2 */}
                <div
                  onClick={onOpenResume}
                  className="flex flex-col pt-6 cursor-pointer group p-4 rounded-lg hover:bg-surface transition-all border-t border-[#E5DFD7]"
                >
                  <div className="flex items-center gap-3 mb-4 text-on-surface group-hover:text-secondary transition-colors">
                    <span className="material-symbols-outlined text-[24px]">speed</span>
                    <h3 className="font-headline-sm text-headline-sm font-medium">Resume &amp; Skills Hub</h3>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Drag-and-drop PDF resume parser, automated skill extraction, and interactive tag management.
                  </p>
                </div>

                {/* Tool 3 */}
                <div
                  onClick={onOpenDashboard}
                  className="flex flex-col pt-6 cursor-pointer group p-4 rounded-lg hover:bg-surface transition-all border-t border-[#E5DFD7]"
                >
                  <div className="flex items-center gap-3 mb-4 text-on-surface group-hover:text-secondary transition-colors">
                    <span className="material-symbols-outlined text-[24px]">filter_list</span>
                    <h3 className="font-headline-sm text-headline-sm font-medium">Matching Rules</h3>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Customizable score thresholds, keyword inclusions (intern, fresher), country targeting, and alert rules.
                  </p>
                </div>

                {/* Tool 4 */}
                <div
                  onClick={onOpenAnalytics}
                  className="flex flex-col pt-6 cursor-pointer group p-4 rounded-lg hover:bg-surface transition-all border-t border-[#E5DFD7]"
                >
                  <div className="flex items-center gap-3 mb-4 text-on-surface group-hover:text-secondary transition-colors">
                    <span className="material-symbols-outlined text-[24px]">query_stats</span>
                    <h3 className="font-headline-sm text-headline-sm font-medium">Telemetry &amp; Analytics</h3>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Platform match yield, platform breakdown (Remotive, Arbeitnow), and semantic score distributions.
                  </p>
                </div>

                {/* Tool 5 */}
                <div
                  onClick={onOpenDashboard}
                  className="flex flex-col pt-6 cursor-pointer group p-4 rounded-lg hover:bg-surface transition-all border-t border-[#E5DFD7]"
                >
                  <div className="flex items-center gap-3 mb-4 text-on-surface group-hover:text-secondary transition-colors">
                    <span className="material-symbols-outlined text-[24px]">terminal</span>
                    <h3 className="font-headline-sm text-headline-sm font-medium">Console Live Logs</h3>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Daemon stdout execution stream, verification diagnostics, and real-time email delivery status.
                  </p>
                </div>

                {/* Tool 6 */}
                <div
                  onClick={onOpenDashboard}
                  className="flex flex-col pt-6 cursor-pointer group p-4 rounded-lg hover:bg-surface transition-all border-t border-[#E5DFD7]"
                >
                  <div className="flex items-center gap-3 mb-4 text-on-surface group-hover:text-secondary transition-colors">
                    <span className="material-symbols-outlined text-[24px]">mail</span>
                    <h3 className="font-headline-sm text-headline-sm font-medium">Automated Email Alerts</h3>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Nodemailer morning digests delivered sharp at 09:00 IST with formatted job cards and direct links.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================================
                 FREQUENTLY ASKED QUESTIONS: Clean Editorial Accordion
                 ========================================================================= */}
          <section className="w-full bg-surface-container-low py-24 md:py-32">
            <div data-reveal="up" className="max-w-[880px] mx-auto px-margin md:px-margin-desktop">
              <div className="mb-16 md:mb-20 text-center">
                <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-4">Clarity &amp; Stewardship</p>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-normal">
                  Got questions? Clear answers on how JobPulse works.
                </h2>
              </div>
              <div className="space-y-0" style={{ borderBottom: "1px solid #E5DFD7" }}>
                {faqs.map((faq, idx) => (
                  <div key={idx} className="py-6" style={{ borderTop: "1px solid #E5DFD7" }}>
                    <div
                      onClick={() => toggleFaq(idx)}
                      className="flex items-center justify-between cursor-pointer group select-none p-2 rounded hover:bg-surface/50 transition-colors"
                    >
                      <h3 className="font-headline-sm text-headline-sm font-medium text-on-surface group-hover:text-secondary transition-colors">
                        {faq.q}
                      </h3>
                      <span className="material-symbols-outlined text-[20px] text-on-surface-variant group-hover:text-secondary transition-transform duration-200">
                        {openFaqs[idx] ? "expand_less" : "expand_more"}
                      </span>
                    </div>
                    {openFaqs[idx] && (
                      <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mt-3 px-2">
                        {faq.a}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* =========================================================================
                 FINAL INVITATION: Literary Dignity
                 ========================================================================= */}
          <section className="w-full max-w-[1320px] mx-auto px-margin md:px-margin-desktop py-28 md:py-36 text-center">
            <div data-reveal="up" className="max-w-2xl mx-auto flex flex-col items-center">
              <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-6">Begin Your Journey</p>
              <h2 className="font-display-lg text-[2.5rem] md:text-[3.5rem] leading-[1.12] text-on-surface font-normal mb-8">
                Get hired 3× faster with your automated career alert copilot.
              </h2>
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
                <button
                  onClick={onOpenDashboard}
                  className="btn-join-now px-9 py-4 text-[14px]"
                >
                  Try for free
                </button>
              </div>
              <p className="font-label-sm text-label-sm text-on-surface-variant tracking-wider uppercase">
                100% Free · No credit card required · Runs locally
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="w-full bg-surface-container-low mt-space-xl border-t border-[#E5DFD7]">
        <div className="max-w-[1320px] mx-auto px-margin md:px-margin-desktop pt-space-xl pb-space-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-desktop mb-space-xl">
            <div className="flex flex-col gap-space-sm">
              <h3 className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Features</h3>
              <div className="flex flex-col gap-space-xs">
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Live Job Radar</button>
                <button onClick={onOpenResume} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">AI Resume &amp; Skills</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Matching Rules</button>
                <button onClick={onOpenAnalytics} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Performance Telemetry</button>
              </div>
            </div>
            <div className="flex flex-col gap-space-sm">
              <h3 className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Sources</h3>
              <div className="flex flex-col gap-space-xs">
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Remotive Remote API</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Arbeitnow Verified Feed</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Direct Employer Portals</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Engineering &amp; Fresher Roles</button>
              </div>
            </div>
            <div className="flex flex-col gap-space-sm">
              <h3 className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Toolkit</h3>
              <div className="flex flex-col gap-space-xs">
                <button onClick={onOpenResume} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">PDF Resume Parser</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">pgvector Match Engine</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Nodemailer Alert Digest</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Local State &amp; Privacy</button>
              </div>
            </div>
            <div className="flex flex-col gap-space-sm">
              <h3 className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Project</h3>
              <div className="flex flex-col gap-space-xs">
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">JobPulse Architecture</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">System Logs</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Data Privacy</button>
                <button onClick={onOpenDashboard} className="font-body-sm text-body-sm text-left text-on-surface hover:text-secondary transition-colors cursor-pointer">Local Node.js &amp; Python</button>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-space-md pt-space-md border-t border-[#E5DFD7]">
            <div className="flex items-center gap-space-sm">
              <span className="font-headline-sm text-headline-sm text-on-surface font-medium">jobpulse</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">— © 2025 JobPulse. Autonomous career alert bot &amp; crawler.</span>
            </div>
            <div className="flex items-center gap-space-md">
              <button onClick={onOpenDashboard} className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">Privacy</button>
              <button onClick={onOpenDashboard} className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">Terms</button>
              <button onClick={onOpenDashboard} className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">Colophon</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
