// ================================================================
//  src/userStore.js
//  Multi-user persistent store for subscribers, profiles, & auth
// ================================================================

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const logger = require("./logger");

const USERS_FILE = path.join(__dirname, "users.json");
const LEGACY_PROFILE_FILE = path.join(__dirname, "profile.json");

// Default profile prototype
const DEFAULT_PROFILE = {
  name: "Job Seeker",
  email: process.env.ALERT_TO || "",
  skills: [
    "React",
    "Node.js",
    "JavaScript",
    "TypeScript",
    "Express.js",
    "MongoDB",
    "REST API",
    "Git"
  ],
  minMatchScore: 20,
  maxJobsPerEmail: 15,
  jobTypeKeywords: ["intern", "internship", "fresher", "junior", "full-time"],
  locationKeywords: ["remote", "india"],
  alertTime: "09:00", // 24-hr format (HH:mm)
  timezone: "Asia/Kolkata",
  alertsEnabled: true,
  lastAlertSentDate: null,
};

let users = [];
let activeUserEmail = null;

// Strip sensitive fields (like passwordHash) before returning to client
function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

// Load users from users.json, or migrate legacy profile.json
function loadUsersFromDisk() {
  if (fs.existsSync(USERS_FILE)) {
    try {
      const content = fs.readFileSync(USERS_FILE, "utf8");
      const data = JSON.parse(content);
      users = Array.isArray(data.users) ? data.users : [];
      activeUserEmail = data.activeUserEmail || (users[0]?.email || null);
      logger.info(`👥 Loaded ${users.length} registered user profiles from disk`);
      return;
    } catch (err) {
      logger.error("❌ Failed to parse users.json:", err.message);
      users = [];
    }
  }

  // Fallback: migrate legacy profile.json
  if (fs.existsSync(LEGACY_PROFILE_FILE)) {
    try {
      const legacy = JSON.parse(fs.readFileSync(LEGACY_PROFILE_FILE, "utf8"));
      const initialUser = {
        ...DEFAULT_PROFILE,
        ...legacy,
        email: (legacy.email || process.env.ALERT_TO || "").trim().toLowerCase(),
        alertTime: legacy.alertTime || "09:00",
        timezone: legacy.timezone || "Asia/Kolkata",
        alertsEnabled: legacy.alertsEnabled !== false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (initialUser.email) {
        users = [initialUser];
        activeUserEmail = initialUser.email;
        saveUsersToDisk();
        logger.info(`✨ Migrated existing profile to users store: ${initialUser.email}`);
        return;
      }
    } catch (err) {
      logger.error("Failed to migrate legacy profile.json:", err.message);
    }
  }

  // Fallback if completely empty
  const fallbackEmail = (process.env.ALERT_TO || "").trim().toLowerCase();
  const defaultUser = {
    ...DEFAULT_PROFILE,
    email: fallbackEmail,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  users = fallbackEmail ? [defaultUser] : [];
  activeUserEmail = fallbackEmail || null;
  saveUsersToDisk();
}

function saveUsersToDisk() {
  try {
    const payload = {
      activeUserEmail,
      updatedAt: new Date().toISOString(),
      users,
    };
    fs.writeFileSync(USERS_FILE, JSON.stringify(payload, null, 2), "utf8");
  } catch (err) {
    logger.error("❌ Failed to save users store to disk:", err.message);
  }
}

// Initialize on require
loadUsersFromDisk();

// ── User Operations ──────────────────────────────────────────────

function getAllUsers() {
  return [...users];
}

function getUserByEmail(email) {
  if (!email) return null;
  const clean = String(email).trim().toLowerCase();
  return users.find(u => u.email.toLowerCase() === clean) || null;
}

function getActiveUser() {
  if (activeUserEmail) {
    const found = getUserByEmail(activeUserEmail);
    if (found) return found;
  }
  if (users.length > 0) {
    return users[0];
  }
  return { ...DEFAULT_PROFILE };
}

function setActiveUserEmail(email) {
  if (!email) return;
  activeUserEmail = String(email).trim().toLowerCase();
  saveUsersToDisk();
}

// ── Auth Registration & Login ────────────────────────────────────

async function registerUser({ email, password, name }) {
  if (!email || !String(email).trim()) {
    throw new Error("Email address is required.");
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    throw new Error("Invalid email format.");
  }

  if (!password || String(password).length < 6) {
    throw new Error("Password must be at least 6 characters long.");
  }

  const existing = getUserByEmail(cleanEmail);
  if (existing && existing.passwordHash) {
    throw new Error("An account with this email already exists. Please log in.");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();

  if (existing) {
    // Existing profile created without password -> upgrade with passwordHash
    existing.passwordHash = passwordHash;
    if (name) existing.name = name;
    existing.updatedAt = now;
    activeUserEmail = cleanEmail;
    saveUsersToDisk();
    logger.info(`🔐 Upgraded existing user with password: ${cleanEmail}`);
    return sanitizeUser(existing);
  }

  const newUser = {
    ...DEFAULT_PROFILE,
    name: name || cleanEmail.split("@")[0] || "Job Seeker",
    email: cleanEmail,
    passwordHash,
    alertTime: "09:00",
    timezone: "Asia/Kolkata",
    alertsEnabled: true,
    lastAlertSentDate: null,
    createdAt: now,
    updatedAt: now,
  };

  users.push(newUser);
  activeUserEmail = cleanEmail;
  saveUsersToDisk();
  logger.info(`✨ Registered new user with auth: ${cleanEmail}`);
  return sanitizeUser(newUser);
}

async function authenticateUser({ email, password }) {
  if (!email || !password) {
    throw new Error("Email and password are required.");
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const user = getUserByEmail(cleanEmail);

  if (!user) {
    throw new Error("No account found with this email.");
  }

  // If user has no passwordHash (legacy migrated user), set it now
  if (!user.passwordHash) {
    user.passwordHash = await bcrypt.hash(password, 10);
    user.updatedAt = new Date().toISOString();
    saveUsersToDisk();
    logger.info(`🔐 Initialized password for legacy user: ${cleanEmail}`);
    activeUserEmail = cleanEmail;
    return sanitizeUser(user);
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new Error("Incorrect password. Please try again.");
  }

  activeUserEmail = cleanEmail;
  saveUsersToDisk();
  logger.info(`🔓 User logged in successfully: ${cleanEmail}`);
  return sanitizeUser(user);
}

function saveOrUpdateUser(data) {
  if (!data || !data.email) {
    throw new Error("A valid email address is required to save profile & alerts.");
  }

  const cleanEmail = String(data.email).trim().toLowerCase();
  const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail);

  const now = new Date().toISOString();

  if (existingIdx >= 0) {
    // Update existing user, preserve passwordHash
    users[existingIdx] = {
      ...users[existingIdx],
      ...data,
      email: cleanEmail,
      passwordHash: users[existingIdx].passwordHash, // preserve password
      alertTime: data.alertTime || users[existingIdx].alertTime || "09:00",
      timezone: data.timezone || users[existingIdx].timezone || "Asia/Kolkata",
      alertsEnabled: data.alertsEnabled !== undefined ? Boolean(data.alertsEnabled) : users[existingIdx].alertsEnabled,
      skills: Array.isArray(data.skills) ? data.skills : users[existingIdx].skills,
      updatedAt: now,
    };
    activeUserEmail = cleanEmail;
    saveUsersToDisk();
    logger.info(`💾 Updated profile for: ${cleanEmail} (Alert time: ${users[existingIdx].alertTime})`);
    return sanitizeUser(users[existingIdx]);
  } else {
    // Create new user profile
    const newUser = {
      ...DEFAULT_PROFILE,
      ...data,
      email: cleanEmail,
      alertTime: data.alertTime || "09:00",
      timezone: data.timezone || "Asia/Kolkata",
      alertsEnabled: data.alertsEnabled !== undefined ? Boolean(data.alertsEnabled) : true,
      lastAlertSentDate: null,
      createdAt: now,
      updatedAt: now,
    };
    users.push(newUser);
    activeUserEmail = cleanEmail;
    saveUsersToDisk();
    logger.info(`✨ Registered new subscriber: ${cleanEmail} (Alert time: ${newUser.alertTime})`);
    return sanitizeUser(newUser);
  }
}

function updateLastAlertSent(email, dateStr) {
  const user = getUserByEmail(email);
  if (user) {
    user.lastAlertSentDate = dateStr;
    user.updatedAt = new Date().toISOString();
    saveUsersToDisk();
    logger.info(`📅 Marked alert sent for ${email} on ${dateStr}`);
  }
}

module.exports = {
  DEFAULT_PROFILE,
  sanitizeUser,
  getAllUsers,
  getUserByEmail,
  getActiveUser,
  setActiveUserEmail,
  registerUser,
  authenticateUser,
  saveOrUpdateUser,
  updateLastAlertSent,
};
