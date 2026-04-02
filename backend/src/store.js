// ================================================================
//  src/store.js
//  Simple in-memory state store.
//  Persists across cron runs within the same process.
//  (For multi-day dedup, use a JSON file or SQLite.)
// ================================================================

const state = {
  lastRun          : null,       // ISO timestamp of last cron run
  lastJobCount     : 0,          // how many jobs were found last run
  totalAlertsSent  : 0,          // cumulative alerts sent this session
  recentJobs       : [],         // last batch of jobs (for dashboard)
  alertedJobKeys   : new Set(),  // prevents re-alerting the same job
  runHistory       : [],         // last 10 run summaries
  isRunning        : false,      // guard against concurrent runs
};

function getState() {
  return {
    lastRun        : state.lastRun,
    lastJobCount   : state.lastJobCount,
    totalAlertsSent: state.totalAlertsSent,
    recentJobs     : state.recentJobs,
    runHistory     : state.runHistory,
    isRunning      : state.isRunning,
  };
}

function setLastRun(timestamp) {
  state.lastRun = timestamp;
}

function setRunning(flag) {
  state.isRunning = flag;
}

function saveJobs(jobs) {
  state.recentJobs    = jobs;
  state.lastJobCount  = jobs.length;
  state.totalAlertsSent += jobs.length;

  // Record run in history (keep last 10)
  state.runHistory.unshift({
    time     : new Date().toISOString(),
    found    : jobs.length,
    platforms: [...new Set(jobs.map(j => j.platform))],
  });
  if (state.runHistory.length > 10) state.runHistory.pop();
}

function isAlreadyAlerted(key) {
  return state.alertedJobKeys.has(key);
}

function markAlerted(key) {
  state.alertedJobKeys.add(key);
}

function resetAlertedJobs() {
  state.alertedJobKeys.clear();
}

module.exports = {
  getState,
  setLastRun,
  setRunning,
  saveJobs,
  isAlreadyAlerted,
  markAlerted,
  resetAlertedJobs,
};
