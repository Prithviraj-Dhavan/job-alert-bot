import React, { useState, useRef } from "react";
import { 
  FileText, 
  UploadCloud, 
  Sparkles, 
  Plus, 
  X, 
  Check, 
  Save, 
  User, 
  Mail, 
  CheckCircle2, 
  Zap,
  Tag
} from "lucide-react";

const SUGGESTED_SKILLS = [
  "React", "Node.js", "TypeScript", "JavaScript", "Python", "Docker", 
  "AWS", "PostgreSQL", "MongoDB", "Next.js", "Express", "TailwindCSS", 
  "GraphQL", "FastAPI", "Java", "Kubernetes", "Git", "Redis"
];

export default function ResumeTab({ 
  profile, 
  setProfile, 
  onSaveProfile, 
  onUploadResume, 
  isUploading 
}) {
  const [dragActive, setDragActive] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUploadResume(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      onUploadResume(e.target.files[0]);
    }
  };

  const handleAddSkill = (e) => {
    if (e) e.preventDefault();
    const clean = skillInput.trim();
    if (clean && !profile.skills?.some(s => s.toLowerCase() === clean.toLowerCase())) {
      setProfile(prev => ({
        ...prev,
        skills: [...(prev.skills || []), clean]
      }));
      setSkillInput("");
    }
  };

  const handleAddSuggestedSkill = (skill) => {
    if (!profile.skills?.some(s => s.toLowerCase() === skill.toLowerCase())) {
      setProfile(prev => ({
        ...prev,
        skills: [...(prev.skills || []), skill]
      }));
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setProfile(prev => ({
      ...prev,
      skills: (prev.skills || []).filter(s => s !== skillToRemove)
    }));
  };

  return (
    <div className="skills-container">
      {/* ── 1. Futuristic Resume Dropzone ─────────────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <FileText size={18} color="var(--cyan)" />
            <h2 className="panel-title">AI Resume Parser & Skill Extraction</h2>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Supports PDF format
          </span>
        </div>

        <div className="glass-panel-body">
          <div 
            className={`resume-radar-dropzone ${dragActive ? "active" : ""}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: "none" }} 
              accept="application/pdf"
              onChange={handleFileSelect}
            />

            <div className="radar-circle-visual">
              {isUploading ? <Sparkles size={32} /> : <UploadCloud size={32} />}
            </div>

            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6, color: "var(--text-pure)" }}>
              {isUploading ? "Extracting skills with NLP Parser..." : "Drag & Drop your PDF Resume"}
            </h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 450, margin: "0 auto" }}>
              {isUploading 
                ? "Parsing text streams, extracting technical capabilities, and updating scoring profile..."
                : "Our background parser extracts your core tech stack and matches jobs automatically."}
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. Extracted Skills Management ────────────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <Sparkles size={18} color="var(--violet)" />
            <h2 className="panel-title">
              Target Skills & Technologies ({(profile.skills || []).length})
            </h2>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Used for weighted match scoring
          </span>
        </div>

        <div className="glass-panel-body">
          {/* Add custom skill input */}
          <form onSubmit={handleAddSkill} style={{ display: "flex", gap: 10, marginBottom: 18 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Tag size={15} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: 40 }}
                placeholder="Type a skill and press Enter (e.g. Docker, GraphQL, Kubernetes)..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-secondary" style={{ padding: "0 20px" }}>
              <Plus size={15} />
              <span>Add Skill</span>
            </button>
          </form>

          {/* Active Skills Cloud */}
          <div className="skills-tags-cloud">
            {(!profile.skills || profile.skills.length === 0) ? (
              <span style={{ fontSize: 13, color: "var(--text-muted)", fontStyle: "italic" }}>
                No skills configured yet. Upload a resume above or click popular technologies below.
              </span>
            ) : (
              profile.skills.map((skill, idx) => (
                <div key={idx} className="tag-badge-interactive">
                  <Check size={12} color="var(--emerald)" />
                  <span>{skill}</span>
                  <span 
                    className="tag-remove-btn" 
                    onClick={() => handleRemoveSkill(skill)}
                    title="Remove skill"
                  >
                    ×
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Quick-Add Suggestions */}
          <div style={{ marginTop: 18 }}>
            <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)" }}>
              ⚡ Quick-Add Popular Stacks:
            </span>
            <div className="quick-add-skills">
              {SUGGESTED_SKILLS.map((skill) => {
                const isAdded = profile.skills?.some(s => s.toLowerCase() === skill.toLowerCase());
                return (
                  <button
                    key={skill}
                    type="button"
                    className="skill-suggestion-pill"
                    onClick={() => handleAddSuggestedSkill(skill)}
                    style={{
                      opacity: isAdded ? 0.4 : 1,
                      cursor: isAdded ? "default" : "pointer"
                    }}
                    disabled={isAdded}
                  >
                    {isAdded ? "✓" : "+"} {skill}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Profile Information Card ───────────────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <User size={18} color="var(--emerald)" />
            <h2 className="panel-title">Profile & Notification Recipient</h2>
          </div>
        </div>

        <div className="glass-panel-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
            <div className="form-field">
              <label className="form-label">
                <User size={13} />
                Full Name
              </label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Prithviraj Dhavan"
                value={profile.name || ""}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">
                <Mail size={13} />
                Alerts Destination Email
              </label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="e.g. user@gmail.com"
                value={profile.email || ""}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button 
              type="button" 
              className="btn-primary" 
              onClick={onSaveProfile}
            >
              <Save size={15} />
              <span>Save Profile & Skills</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
