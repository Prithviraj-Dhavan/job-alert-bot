import React, { useState } from "react";
import axios from "axios";
import { X, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  apiBase = "http://localhost:3000/api"
}) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) return setError("Please fill in all required fields.");
    if (mode === "register" && password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      const endpoint = mode === "register" ? `${apiBase}/auth/register` : `${apiBase}/auth/login`;
      const payload = mode === "register"
        ? { email: email.trim(), password, name: name.trim() }
        : { email: email.trim(), password };
      const res = await axios.post(endpoint, payload);
      if (res.data?.token) {
        localStorage.setItem("jobpulse_token", res.data.token);
        if (onAuthSuccess) onAuthSuccess(res.data.user, res.data.token);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.error || "Authentication failed. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(0,0,0,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        padding: "16px"
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: 420,
          background: "var(--bg-elevated)",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 32px 80px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.08)",
          border: "1px solid var(--border-subtle)",
          fontFamily: "var(--font-sans)"
        }}
      >
        {/* Top bar: logo + close */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "20px 24px 0"
        }}>
          <span style={{
            fontFamily: "var(--font-display)",
            fontSize: 17, fontWeight: 700,
            letterSpacing: "-0.04em",
            color: "var(--text-primary)"
          }}>
            jobpulse
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "50%",
              width: 32, height: 32,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
              color: "var(--text-muted)",
              transition: "all 0.15s ease"
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "var(--border-default)"; e.currentTarget.style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-surface)"; e.currentTarget.style.color = "var(--text-muted)"; }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Headline */}
        <div style={{ padding: "18px 24px 0" }}>
          <h2 style={{
            fontSize: 26, fontWeight: 800, letterSpacing: "-0.04em",
            color: "var(--text-primary)", marginBottom: 6,
            fontFamily: "var(--font-display)"
          }}>
            {mode === "login" ? "Welcome back" : "Create account"}
          </h2>
          <p style={{ fontSize: 13.5, color: "var(--text-muted)", lineHeight: 1.55 }}>
            {mode === "login"
              ? "Sign in to access your radar, skills & scheduled digests."
              : "Register to receive precision-targeted job alerts on schedule."}
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{
          display: "flex", gap: 0,
          margin: "20px 24px 0",
          borderRadius: 10,
          background: "var(--bg-surface)",
          padding: 4,
          border: "1px solid var(--border-subtle)"
        }}>
          {["login", "register"].map(m => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError(""); }}
              style={{
                flex: 1, padding: "8px 0",
                borderRadius: 7,
                background: mode === m ? "var(--bg-elevated)" : "transparent",
                border: mode === m ? "1px solid var(--border-default)" : "1px solid transparent",
                color: mode === m ? "var(--text-primary)" : "var(--text-muted)",
                fontWeight: mode === m ? 700 : 500,
                fontSize: 13.5, cursor: "pointer",
                transition: "all 0.18s ease",
                fontFamily: "var(--font-sans)",
                boxShadow: mode === m ? "0 1px 4px rgba(0,0,0,0.08)" : "none"
              }}
            >
              {m === "login" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: "20px 24px 24px" }}>
          {error && (
            <div style={{
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.25)",
              color: "#dc2626",
              borderRadius: 10,
              padding: "10px 14px", fontSize: 13, marginBottom: 16, lineHeight: 1.4
            }}>
              {error}
            </div>
          )}

          {mode === "register" && (
            <div style={{ marginBottom: 14 }}>
              <label style={{
                display: "block", fontSize: 11.5, fontWeight: 700,
                letterSpacing: "0.07em", textTransform: "uppercase",
                color: "var(--text-muted)", marginBottom: 7
              }}>
                Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. Prithviraj Dhavan"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 10, padding: "11px 14px",
                  color: "var(--text-primary)", fontSize: 14,
                  fontFamily: "var(--font-sans)", outline: "none",
                  transition: "border-color 0.15s ease"
                }}
                onFocus={e => { e.target.style.borderColor = "var(--accent)"; }}
                onBlur={e => { e.target.style.borderColor = "var(--border-default)"; }}
              />
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label style={{
              display: "block", fontSize: 11.5, fontWeight: 700,
              letterSpacing: "0.07em", textTransform: "uppercase",
              color: "var(--text-muted)", marginBottom: 7
            }}>
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="yourname@gmail.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{
                width: "100%", boxSizing: "border-box",
                background: "var(--bg-input)",
                border: "1px solid var(--border-default)",
                borderRadius: 10, padding: "11px 14px",
                color: "var(--text-primary)", fontSize: 14,
                fontFamily: "var(--font-sans)", outline: "none",
                transition: "border-color 0.15s ease"
              }}
              onFocus={e => { e.target.style.borderColor = "var(--accent)"; }}
              onBlur={e => { e.target.style.borderColor = "var(--border-default)"; }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{
              display: "block", fontSize: 11.5, fontWeight: 700,
              letterSpacing: "0.07em", textTransform: "uppercase",
              color: "var(--text-muted)", marginBottom: 7
            }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder={mode === "register" ? "Min. 6 characters" : "Enter your password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 10, padding: "11px 42px 11px 14px",
                  color: "var(--text-primary)", fontSize: 14,
                  fontFamily: "var(--font-sans)", outline: "none",
                  transition: "border-color 0.15s ease"
                }}
                onFocus={e => { e.target.style.borderColor = "var(--accent)"; }}
                onBlur={e => { e.target.style.borderColor = "var(--border-default)"; }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute", right: 13, top: "50%",
                  transform: "translateY(-50%)",
                  background: "none", border: "none",
                  color: "var(--text-muted)", cursor: "pointer",
                  display: "flex", alignItems: "center", padding: 0
                }}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "13px",
              background: "var(--text-primary)",
              color: "var(--bg-elevated)",
              border: "none", borderRadius: 10,
              fontSize: 13.5, fontWeight: 700,
              letterSpacing: "0.06em", textTransform: "uppercase",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              fontFamily: "var(--font-sans)",
              transition: "opacity 0.15s ease, transform 0.1s ease"
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = "0.88"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = loading ? "0.7" : "1"; }}
          >
            {loading ? (
              <><Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> Authenticating…</>
            ) : (
              <>{mode === "login" ? "Sign In" : "Create Account"} <ArrowRight size={15} /></>
            )}
          </button>

          <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-muted)", marginTop: 18 }}>
            {mode === "login" ? "Don't have an account? " : "Already registered? "}
            <span
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
              style={{
                color: "var(--text-primary)", cursor: "pointer",
                fontWeight: 700, textDecoration: "underline",
                textUnderlineOffset: 3, textDecorationColor: "var(--border-default)"
              }}
            >
              {mode === "login" ? "Create one" : "Sign in"}
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
