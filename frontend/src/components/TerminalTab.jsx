import React, { useState, useRef, useEffect } from "react";
import { 
  Terminal as TerminalIcon, 
  Send, 
  RefreshCw, 
  Radio, 
  Download, 
  Trash2, 
  Search,
  CheckCircle2,
  AlertTriangle,
  Flame
} from "lucide-react";

export default function TerminalTab({ 
  logs, 
  isPolledLogsActive, 
  setIsPolledLogsActive, 
  onRefreshLogs, 
  onSendTestEmail 
}) {
  const [logFilter, setLogFilter] = useState("");
  const terminalEndRef = useRef(null);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  const filteredLogs = logs.filter(line => 
    !logFilter || line.toLowerCase().includes(logFilter.toLowerCase())
  );

  const handleDownloadLogs = () => {
    const blob = new Blob([logs.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jobpulse-logs-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Helper to format line with colored tags
  const renderFormattedLine = (line) => {
    let tagElement = null;
    if (line.includes("[INFO]")) {
      tagElement = <span className="log-tag-info">[INFO]</span>;
    } else if (line.includes("[WARN]")) {
      tagElement = <span className="log-tag-warn">[WARN]</span>;
    } else if (line.includes("[ERR]") || line.includes("[ERROR]")) {
      tagElement = <span className="log-tag-error">[ERR]</span>;
    }

    return (
      <>
        {tagElement} {line.replace(/\[(INFO|WARN|ERR|ERROR)\]/, "")}
      </>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* ── Diagnostic Quick Actions ──────────────────────────────────────── */}
      <section className="glass-panel">
        <div className="glass-panel-header">
          <div className="panel-title-group">
            <TerminalIcon size={18} color="var(--violet)" />
            <h2 className="panel-title">Diagnostic Triggers & Operations</h2>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Engine communication utilities
          </span>
        </div>

        <div className="glass-panel-body">
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button 
              type="button" 
              className="btn-secondary" 
              onClick={onSendTestEmail}
            >
              <Send size={14} />
              <span>Send Test Email Digest</span>
            </button>

            <button 
              type="button" 
              className="btn-secondary" 
              onClick={onRefreshLogs}
            >
              <RefreshCw size={14} />
              <span>Refresh Log Stream</span>
            </button>

            <button 
              type="button" 
              className={`btn-secondary ${isPolledLogsActive ? "btn-primary" : ""}`}
              onClick={() => setIsPolledLogsActive(!isPolledLogsActive)}
            >
              <Radio size={14} />
              <span>{isPolledLogsActive ? "Live Autorefresh Active" : "Enable Live Polling"}</span>
            </button>

            <button 
              type="button" 
              className="btn-secondary" 
              onClick={handleDownloadLogs}
            >
              <Download size={14} />
              <span>Download Logs</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Terminal Window ───────────────────────────────────────────────── */}
      <section className="terminal-window">
        {/* macOS Top Bar */}
        <div className="terminal-top-bar">
          <div className="window-dots">
            <div className="window-dot red" />
            <div className="window-dot yellow" />
            <div className="window-dot green" />
          </div>

          <span className="terminal-title-text">
            jobpulse-daemon stdout / stderr — {logs.length} events
          </span>

          {/* Search Logs Filter */}
          <div style={{ position: "relative", width: 220 }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input 
              type="text" 
              placeholder="Filter console log..." 
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              style={{
                width: "100%",
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: 6,
                padding: "4px 8px 4px 28px",
                color: "white",
                fontSize: 11,
                fontFamily: "var(--font-mono)",
                outline: "none"
              }}
            />
          </div>
        </div>

        {/* Screen */}
        <div className="terminal-screen">
          {filteredLogs.length === 0 ? (
            <div style={{ color: "var(--text-muted)", fontStyle: "italic", padding: "10px 0" }}>
              [SYSTEM] Waiting for daemon output... Run a scrape or trigger test email to see logs.
            </div>
          ) : (
            filteredLogs.map((line, idx) => (
              <div key={idx} className="log-row">
                <span className="log-line-num">{idx + 1}</span>
                <span style={{ flex: 1 }}>{renderFormattedLine(line)}</span>
              </div>
            ))
          )}
          <div ref={terminalEndRef} />
        </div>
      </section>
    </div>
  );
}
