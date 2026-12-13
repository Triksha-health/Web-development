const jwt = require("jsonwebtoken");
const { isConfigured, credentialsMatch, credentialStamp } = require("../utils/adminAuth");
const { currentVersion, endAllSessions } = require("../models/AdminSession");

exports.adminLogin = async (req, res) => {
  // Without the sign-in settings nobody can sign in. (Comparing against a
  // missing setting would otherwise let an empty request through.)
  if (!isConfigured()) {
    console.error("Admin sign-in refused: ADMIN_EMAIL, ADMIN_PASSWORD or JWT_SECRET is not set.");
    return res.status(503).json({ message: "Sign-in is not available" });
  }

  const { email, password } = req.body || {};
  if (!credentialsMatch(email, password)) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  try {
    const token = jwt.sign(
      { role: "admin", sv: await currentVersion(), cs: credentialStamp() },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.status(200).json({ token });
  } catch (err) {
    console.error("Admin sign-in failed:", err && err.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAdminProfile = (req, res) => {
  res.status(200).json({ role: "admin", message: "Admin profile accessed" });
};

// Signing out ends every existing sign-in, on the server. A copied token
// stops working at once instead of lasting until it expires.
exports.adminLogout = async (req, res) => {
  try {
    await endAllSessions();
    res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("Admin sign-out failed:", err && err.message);
    res.status(500).json({ message: "Server error" });
  }
};
