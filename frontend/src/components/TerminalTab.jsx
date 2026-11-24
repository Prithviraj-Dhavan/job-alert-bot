import React, { useState, useRef, useEffect } from "react";
import {
  Terminal as TerminalIcon, Send, RefreshCw, Radio,
  Download, Search, CheckCircle2, AlertCircle, Info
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

  const handleDownload = () => {
    const blob = new Blob([logs.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jobpulse-logs-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderLine = line => {
    let tag = null;
    if (line.includes("[INFO]")) tag = <span className="log-tag-info font-mono text-[11px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 mr-2">[INFO]</span>;
    else if (line.includes("[WARN]")) tag = <span className="log-tag-warn font-mono text-[11px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 mr-2">[WARN]</span>;
    else if (line.includes("[ERR]") || line.includes("[ERROR]"))
      tag = <span className="log-tag-error font-mono text-[11px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 mr-2">[ERR]</span>;
    return <>{tag} <span className="text-gray-300 font-mono">{line.replace(/\[(INFO|WARN|ERR|ERROR)\]/, "")}</span></>;
  };

  const infoCount = logs.filter(l => l.includes("[INFO]")).length;
  const warnCount = logs.filter(l => l.includes("[WARN]")).length;
  const errorCount = logs.filter(l => l.includes("[ERR]")).length;

  return (
    <div
      className="max-w-4xl mx-auto py-8 px-4 sm:px-6"
      style={{
        animation: "smoothFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        color: "var(--text-primary)"
      }}
    >
      {/* ── Page Header (Editorial Serif) ── */}
      <div className="mb-8 pb-6 border-b border-[var(--border-subtle)]">
        <p className="font-label-sm text-[12px] uppercase tracking-widest text-[var(--text-secondary)] mb-2 flex items-center gap-2">
          <span className="w-4 h-[1px] bg-[var(--accent)]"></span>
          System Runtime &amp; Verification
        </p>
        <h1 className="font-display text-[2rem] sm:text-[2.5rem] text-[var(--text-primary)] font-normal tracking-tight mb-3">
          Daemon Live Logs
        </h1>
        <p className="font-body-md text-[15px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Inspect stdout execution streams from the background cron scheduler, Remotive API requests, and Nodemailer digest transmissions.
        </p>
      </div>

      {/* ── Control Strip ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-label-md text-[13px] text-[var(--text-primary)] flex items-center gap-2 mr-2">
            <TerminalIcon size={16} className="text-[var(--accent)]" />
            <span>Telemetry</span>
          </span>
          <span
            className="px-3 py-1 rounded-full text-[12px] font-medium"
            style={{
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-default)"
            }}
          >
            {logs.length} Events
          </span>
          {errorCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[12px] font-medium">
              {errorCount} Errors
            </span>
          )}
          {warnCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[12px] font-medium">
              {warnCount} Warnings
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="btn-secondary text-[12px] py-2 px-3.5"
            onClick={onSendTestEmail}
          >
            <Send size={13} />
            <span>Test Alert Email</span>
          </button>
          <button
            type="button"
            className="btn-secondary text-[12px] py-2 px-3.5"
            onClick={onRefreshLogs}
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            className={isPolledLogsActive ? "btn-join-now text-[12px] py-2 px-4" : "btn-secondary text-[12px] py-2 px-3.5"}
            onClick={() => setIsPolledLogsActive(!isPolledLogsActive)}
          >
            <Radio size={13} />
            <span>{isPolledLogsActive ? "Live Poll Active" : "Start Live Poll"}</span>
          </button>
          <button
            type="button"
            className="btn-secondary text-[12px] py-2 px-3.5"
            onClick={handleDownload}
          >
            <Download size={13} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* ── Terminal Window ── */}
      <section className="rounded-xl overflow-hidden border border-[var(--border-default)] shadow-sm bg-[#090d14] text-gray-100">
        <div className="flex items-center justify-between px-4 py-3 bg-[#0d121c] border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block"></span>
            <span className="font-mono text-xs text-gray-400 ml-2">stdout:jobpulse-daemon</span>
          </div>
          <div className="flex items-center gap-2">
            <Search size={14} className="text-gray-400" />
            <input
              type="text"
              placeholder="Filter log stream…"
              className="bg-transparent border-none text-xs text-gray-200 focus:outline-none placeholder-gray-500 w-36 sm:w-48"
              value={logFilter}
              onChange={e => setLogFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="p-4 sm:p-6 font-mono text-xs sm:text-sm leading-relaxed overflow-y-auto max-h-[480px] space-y-2">
          {filteredLogs.length === 0 ? (
            <p className="text-gray-500 italic py-8 text-center">
              No matching log output. Trigger a scrape or refresh to view engine telemetry.
            </p>
          ) : (
            filteredLogs.map((line, idx) => (
              <div key={idx} className="hover:bg-white/5 px-2 py-1 rounded transition-colors break-words">
                <span className="text-gray-600 select-none mr-3">{idx + 1}</span>
                {renderLine(line)}
              </div>
            ))
          )}
          <div ref={terminalEndRef} />
        </div>
      </section>

    </div>
  );
}
