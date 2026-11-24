// ================================================================
//  src/auth.js
//  JWT token generation and verification middleware
// ================================================================

const jwt = require("jsonwebtoken");
const { getUserByEmail, sanitizeUser } = require("./userStore");
const logger = require("./logger");

const JWT_SECRET = process.env.JWT_SECRET || "jobpulse_jwt_secret_dev_2026_secure";
const JWT_EXPIRES_IN = "14d";

// ── Generate JWT Token ───────────────────────────────────────────
function generateToken(user) {
  if (!user || !user.email) {
    throw new Error("Cannot generate token: user email is missing");
  }
  return jwt.sign(
    {
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// ── Strict Auth Middleware ───────────────────────────────────────
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required. Please log in to continue.",
      code: "NO_AUTH_TOKEN",
    });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = getUserByEmail(decoded.email);

    if (!user) {
      return res.status(401).json({
        error: "User account no longer exists. Please re-authenticate.",
        code: "USER_NOT_FOUND",
      });
    }

    req.user = sanitizeUser(user);
    next();
  } catch (err) {
    logger.warn(`[Auth] Invalid token attempt: ${err.message}`);
    return res.status(401).json({
      error: "Session expired or invalid token. Please log in again.",
      code: "INVALID_TOKEN",
    });
  }
}

// ── Optional Auth Middleware (allows public or token-based) ──────
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = getUserByEmail(decoded.email);
      if (user) {
        req.user = sanitizeUser(user);
      }
    } catch (err) {
      // Ignore token error in optional auth
    }
  }
  next();
}

module.exports = {
  JWT_SECRET,
  generateToken,
  requireAuth,
  optionalAuth,
};
