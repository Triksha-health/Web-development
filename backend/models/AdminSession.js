const mongoose = require('mongoose');

// One record for the team sign-in. "version" goes up by one every time
// someone signs out. A sign-in token carries the version it was issued
// under, and a token from an older version is refused. That is what makes
// "Sign out" end access on the server and not only in the browser.
const adminSessionSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  version: { type: Number, default: 0 },
});

const AdminSession = mongoose.model('AdminSession', adminSessionSchema);

const KEY = 'admin';

async function currentVersion() {
  const doc = await AdminSession.findOne({ key: KEY }).lean();
  return doc ? doc.version : 0;
}

async function endAllSessions() {
  await AdminSession.updateOne({ key: KEY }, { $inc: { version: 1 } }, { upsert: true });
}

module.exports = { currentVersion, endAllSessions };
