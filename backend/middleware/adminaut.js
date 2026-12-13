const jwt = require("jsonwebtoken");
const { isConfigured, credentialStamp } = require("../utils/adminAuth");
const { currentVersion } = require("../models/AdminSession");

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }
  if (!isConfigured()) {
    return res.status(401).json({ message: "Invalid token" });
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }

  if (decoded.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }

  // Issued under an older password, or before the last sign-out.
  if (decoded.cs !== credentialStamp()) {
    return res.status(401).json({ message: "Invalid token" });
  }
  try {
    if (decoded.sv !== (await currentVersion())) {
      return res.status(401).json({ message: "Invalid token" });
    }
  } catch (err) {
    console.error("Admin session check failed:", err && err.message);
    return res.status(503).json({ message: "Please try again" });
  }

  req.user = decoded;
  next();
};
