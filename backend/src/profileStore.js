const fs = require("fs");
const path = require("path");
const BASE_PROFILE = require("./profile");

const FILE = path.join(__dirname, "profile.json");

// Load saved profile OR fallback to default profile.js
let userProfile = { ...BASE_PROFILE };

if (fs.existsSync(FILE)) {
    try {
        const saved = JSON.parse(fs.readFileSync(FILE));
        userProfile = { ...BASE_PROFILE, ...saved };
    } catch (err) {
        console.log("Error loading saved profile");
    }
}

// ── GET PROFILE ─────────────────────────────
function getProfile() {
    return userProfile;
}

// ── UPDATE PROFILE (after resume upload) ───
function updateProfile(newData) {
    userProfile = { ...userProfile, ...newData };
    fs.writeFileSync(FILE, JSON.stringify(userProfile, null, 2));
}

module.exports = { getProfile, updateProfile };