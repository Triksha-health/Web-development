const mongoose = require('mongoose');

// One page view on the website. Nothing here can identify a person: no IP
// address, no cookie, no account. "visitor" is a short code that is the same
// for one browser during one day and different the next day, so we can count
// how many people came without being able to follow anyone.
const visitSchema = new mongoose.Schema({
  day: { type: String, required: true, index: true }, // "2026-12-07", India time
  visitor: { type: String, required: true },
  path: { type: String, required: true },
  source: { type: String, default: 'Direct' }, // the site they came from, e.g. "google.com"
  campaign: { type: String }, // from a tagged link, e.g. "founder-post"
  device: { type: String, enum: ['mobile', 'tablet', 'desktop'], default: 'desktop' },
  // Removed automatically after 13 months.
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 400 },
});

module.exports = mongoose.model('Visit', visitSchema);
