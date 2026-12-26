const Visit = require('../models/Visit');
const Newsletter = require('../models/Newsletter');
const { clientIp } = require('../utils/clientKey');
const { dayOf, daysBefore, visitorCode, isBot, deviceOf, cleanPath, cleanCampaign, sourceOf, summarise } = require('../utils/visitStats');

const RANGES = [7, 30, 90];

/**
 * Called by the website each time a page is opened. Always answers quickly
 * with "no content": the visitor never waits on it and never sees an error.
 */
exports.recordVisit = async (req, res) => {
  res.status(204).end();
  try {
    const userAgent = String(req.headers['user-agent'] || '').slice(0, 300);
    if (isBot(userAgent)) return;
    const path = cleanPath(req.body && req.body.path);
    if (!path) return;
    const day = dayOf();
    await Visit.create({
      day,
      // Without the port: Azure adds one that changes with every connection,
      // which would count one person as several.
      visitor: visitorCode({ ip: clientIp(req), userAgent, day, secret: process.env.JWT_SECRET }),
      path,
      source: sourceOf({ referrer: req.body.referrer, utmSource: req.body.utmSource }),
      campaign: cleanCampaign(req.body.utmCampaign),
      device: deviceOf(userAgent),
    });
  } catch (err) {
    console.error('Visit could not be recorded:', err && err.message);
  }
};

/** Visitor numbers for the team dashboard. ?days=7, 30 or 90. */
exports.getAnalytics = async (req, res) => {
  try {
    const days = RANGES.includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const today = dayOf();
    const from = daysBefore(today, days - 1);
    // Twice the period is read, so the period before can be shown for comparison.
    const prevTo = daysBefore(today, days);
    const prevFrom = daysBefore(today, days * 2 - 1);
    const rows = await Visit.find({ day: { $gte: prevFrom, $lte: today } }, { day: 1, visitor: 1, path: 1, source: 1, campaign: 1, device: 1, _id: 0 })
      .limit(400000)
      .lean();
    // Sign-ups in the same period, to show how many visitors joined and from where.
    const since = new Date(`${from}T00:00:00+05:30`);
    const prevSince = new Date(`${prevFrom}T00:00:00+05:30`);
    const joined = await Newsletter.find({ subscribedAt: { $gte: since } }, { source: 1, campaign: 1, _id: 0 }).lean();
    const summary = summarise(rows, { today, days, signups: joined });
    summary.signups = joined.length;

    const first = await Visit.findOne({}, { day: 1, _id: 0 }).sort({ createdAt: 1 }).lean();
    summary.countingSince = first ? first.day : null;

    // Only compare when counting had already started before the earlier period;
    // otherwise the comparison would be against an empty or partial stretch.
    if (first && first.day <= prevFrom) {
      const before = summarise(rows, { today: prevTo, days });
      summary.previous = {
        visitors: before.visitors,
        views: before.views,
        signups: await Newsletter.countDocuments({ subscribedAt: { $gte: prevSince, $lt: since } }),
      };
    } else {
      summary.previous = null;
    }

    res.json(summary);
  } catch (err) {
    console.error('Analytics error:', err && err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
