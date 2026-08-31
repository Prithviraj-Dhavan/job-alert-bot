// ================================================================
//  STORE (PERSISTENT)
// ================================================================

const fs = require("fs");
const path = require("path");

const FILE_PATH = path.join(__dirname, "state.json");

let state = {
  alertedJobs: [],
  lastRun: null,
  totalAlertsSent: 0,
  latestMatchedJobs: []
};

if (fs.existsSync(FILE_PATH)) {
  try {
    const data = JSON.parse(fs.readFileSync(FILE_PATH, "utf8"));
    state = { ...state, ...data };
    console.log("✅ Loaded store state from disk");
  } catch (err) {
    console.error("❌ Failed to load store state:", err.message);
  }
}

function saveStateToDisk() {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(state, null, 2), "utf8");
  } catch (err) {
    console.error("❌ Failed to save store state:", err.message);
  }
}

// ── Get state ───────────────────────────────────────────────────
function getState() {
  return state;
}

// ── Save state ──────────────────────────────────────────────────
function saveState(newState) {
  state = {
    alertedJobs: newState.alertedJobs || state.alertedJobs || [],
    lastRun: newState.lastRun || new Date().toISOString(),
    totalAlertsSent: newState.totalAlertsSent || 0,
    latestMatchedJobs: newState.latestMatchedJobs || [],
  };
  saveStateToDisk();
}

// ── Reset weekly ────────────────────────────────────────────────
function resetAlertedJobs() {
  state.alertedJobs = [];
  saveStateToDisk();
}

module.exports = {
  getState,
  saveState,
  resetAlertedJobs,
};