// ================================================================
//  src/logger.js — Simple timestamped console logger with memory buffer
// ================================================================

const levels = { info: "INFO", warn: "WARN", error: "ERR " };
const logs = [];

function log(level, ...args) {
  const ts  = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const tag = levels[level] || "LOG";
  const content = args.map(arg => typeof arg === "object" ? JSON.stringify(arg) : arg).join(" ");
  const message = `[${ts} IST] [${tag}] ${content}`;
  
  console[level === "error" ? "error" : "log"](message);
  
  logs.push(message);
  if (logs.length > 150) {
    logs.shift();
  }
}

function getLogs() {
  return logs;
}

module.exports = {
  info : (...a) => log("info",  ...a),
  warn : (...a) => log("warn",  ...a),
  error: (...a) => log("error", ...a),
  getLogs
};
