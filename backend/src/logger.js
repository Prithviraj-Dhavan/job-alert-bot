// ================================================================
//  src/logger.js — Simple timestamped console logger
// ================================================================

const levels = { info: "INFO", warn: "WARN", error: "ERR " };

function log(level, ...args) {
  const ts  = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const tag = levels[level] || "LOG";
  console[level === "error" ? "error" : "log"](`[${ts} IST] [${tag}]`, ...args);
}

module.exports = {
  info : (...a) => log("info",  ...a),
  warn : (...a) => log("warn",  ...a),
  error: (...a) => log("error", ...a),
};
