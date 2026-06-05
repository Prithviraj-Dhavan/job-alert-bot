// ================================================================
//  STORE (FINAL FIXED)
// ================================================================

let state = {
  alertedJobs: [],
  lastRun: null,
  totalAlertsSent: 0,
};

// ── Get state ───────────────────────────────────────────────────
function getState() {
  return state;
}

// ── Save state ──────────────────────────────────────────────────
function saveState(newState) {
  state = {
    alertedJobs: newState.alertedJobs || [],
    lastRun: newState.lastRun || new Date().toISOString(),
    totalAlertsSent: newState.totalAlertsSent || 0,
  };
}

// ── Reset weekly ────────────────────────────────────────────────
function resetAlertedJobs() {
  state.alertedJobs = [];
}

module.exports = {
  getState,
  saveState,
  resetAlertedJobs,
};