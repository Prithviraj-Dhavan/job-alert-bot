// ================================================================
//  src/profile.js
//  Bridge for active profile compatibility with userStore
// ================================================================

const {
  getActiveUser,
  getUserByEmail,
  saveOrUpdateUser,
} = require("./userStore");

// Proxy for PROFILE so any access to PROFILE.property dynamically gets current active user
const PROFILE = new Proxy({}, {
  get(target, prop) {
    const active = getActiveUser();
    return active[prop];
  },
  set(target, prop, value) {
    const active = getActiveUser();
    active[prop] = value;
    saveOrUpdateUser(active);
    return true;
  },
  ownKeys() {
    return Reflect.ownKeys(getActiveUser());
  },
  getOwnPropertyDescriptor(target, prop) {
    return Reflect.getOwnPropertyDescriptor(getActiveUser(), prop);
  }
});

function getProfile(email) {
  if (email) {
    const user = getUserByEmail(email);
    if (user) return user;
  }
  return getActiveUser();
}

function updateSkills(newSkills, email) {
  const current = email ? (getUserByEmail(email) || getActiveUser()) : getActiveUser();
  const updated = {
    ...current,
    skills: newSkills,
  };
  return saveOrUpdateUser(updated);
}

function updateProfile(newData) {
  const current = getActiveUser();
  const merged = {
    ...current,
    ...newData,
  };
  return saveOrUpdateUser(merged);
}

module.exports = {
  PROFILE,
  getProfile,
  updateSkills,
  updateProfile,
};
