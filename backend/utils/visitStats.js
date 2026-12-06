const crypto = require('crypto');

/** Today's date in India, as "YYYY-MM-DD". */
function dayOf(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(date);
}

/** The day `n` days before `day`, as "YYYY-MM-DD". */
function daysBefore(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

/**
 * A short code for "this browser, today". Built from the address and browser
 * name, mixed with a secret and the date, then cut short. It cannot be turned
 * back into an address, and it changes every day.
 */
function visitorCode({ ip, userAgent, day, secret }) {
  return crypto
    .createHmac('sha256', `${secret}:${day}`)
    .update(`${ip}|${userAgent}`)
    .digest('hex')
    .slice(0, 16);
}

const BOT_RE = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http/i;
const isBot = (userAgent) => !userAgent || BOT_RE.test(userAgent);

function deviceOf(userAgent = '') {
  if (/ipad|tablet|playbook|silk|android(?!.*mobile)/i.test(userAgent)) return 'tablet';
  if (/mobi|iphone|ipod|android/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

/** "/privacy?x=1#top" becomes "/privacy". Returns null for anything we do not count. */
function cleanPath(raw) {
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.length > 200) return null;
  let path = raw.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (!/^[A-Za-z0-9/_\-.]+$/.test(path)) return null;
  if (path.startsWith('/admin')) return null;
  return path;
}

/** Keeps only the site name of where someone came from. Our own site counts as "Direct". */
function cleanSource(raw, ownHosts = ['trikshahealth.com', 'www.trikshahealth.com']) {
  if (typeof raw !== 'string' || !raw) return 'Direct';
  try {
    const host = new URL(raw).hostname.toLowerCase().replace(/^www\./, '');
    if (!host || ownHosts.includes(host) || ownHosts.includes(`www.${host}`)) return 'Direct';
    if (host === 'localhost' || host.length > 80) return 'Direct';
    return host;
  } catch {
    return 'Direct';
  }
}

const top = (map, limit) =>
  [...map.entries()]
    .map(([name, set]) => ({ name, visitors: set.size }))
    .sort((a, b) => b.visitors - a.visitors || a.name.localeCompare(b.name))
    .slice(0, limit);

/**
 * Turns page-view rows into the numbers shown on the team dashboard.
 * A "visitor" is one browser on one day; someone who comes back the next day
 * counts again, because the code that tells browsers apart changes daily.
 */
function summarise(rows, { today, days }) {
  const from = daysBefore(today, days - 1);
  const perDay = new Map();
  for (let i = days - 1; i >= 0; i--) perDay.set(daysBefore(today, i), { visitors: new Set(), views: 0 });

  const pages = new Map();
  const sources = new Map();
  const devices = new Map();
  let views = 0;

  for (const row of rows) {
    if (row.day < from || row.day > today) continue;
    const bucket = perDay.get(row.day);
    if (!bucket) continue;
    const key = `${row.day}:${row.visitor}`;
    bucket.visitors.add(row.visitor);
    bucket.views++;
    views++;
    for (const [map, name] of [[pages, row.path], [sources, row.source || 'Direct'], [devices, row.device || 'desktop']]) {
      if (!map.has(name)) map.set(name, new Set());
      map.get(name).add(key);
    }
  }

  const daily = [...perDay.entries()].map(([day, b]) => ({ day, visitors: b.visitors.size, views: b.views }));
  const visitors = daily.reduce((sum, d) => sum + d.visitors, 0);

  return {
    days,
    from,
    to: today,
    visitors,
    views,
    today: daily[daily.length - 1],
    daily,
    pages: top(pages, 8),
    sources: top(sources, 8),
    devices: top(devices, 3),
  };
}

module.exports = { dayOf, daysBefore, visitorCode, isBot, deviceOf, cleanPath, cleanSource, summarise };
