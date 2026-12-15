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

// Short names people put in tagged links, mapped to the same name the
// referrer would give, so "?utm_source=linkedin" and a click from
// linkedin.com are counted together.
const SOURCE_ALIASES = {
  linkedin: 'linkedin.com',
  google: 'google.com',
  bing: 'bing.com',
  twitter: 'x.com',
  x: 'x.com',
  facebook: 'facebook.com',
  instagram: 'instagram.com',
  youtube: 'youtube.com',
  chatgpt: 'chatgpt.com',
  perplexity: 'perplexity.ai',
};

/** The "utm_source" of a tagged link, as a tidy name. Undefined when missing or odd. */
function cleanTaggedSource(raw) {
  if (typeof raw !== 'string') return undefined;
  const name = raw.trim().toLowerCase().replace(/^www\./, '');
  if (!/^[a-z0-9][a-z0-9._-]{0,59}$/.test(name)) return undefined;
  return SOURCE_ALIASES[name] || name;
}

/** The "utm_campaign" of a tagged link, e.g. "founder-post". Undefined when missing or odd. */
function cleanCampaign(raw) {
  if (typeof raw !== 'string') return undefined;
  const name = raw.trim().toLowerCase().replace(/\s+/g, '-');
  return /^[a-z0-9][a-z0-9._-]{0,39}$/.test(name) ? name : undefined;
}

/**
 * Where a visit came from. The site the browser reports wins; when it reports
 * none (apps and email usually do not), the tag on the link is used.
 */
function sourceOf({ referrer, utmSource } = {}) {
  const fromReferrer = cleanSource(referrer);
  if (fromReferrer !== 'Direct') return fromReferrer;
  return cleanTaggedSource(utmSource) || 'Direct';
}

// AI assistants that send people to websites. Shown as one group on the dashboard.
const AI_HOSTS = [
  'chatgpt.com',
  'chat.openai.com',
  'perplexity.ai',
  'gemini.google.com',
  'copilot.microsoft.com',
  'claude.ai',
  'meta.ai',
  'grok.com',
  'chat.deepseek.com',
  'chat.mistral.ai',
  'you.com',
  'phind.com',
  'poe.com',
];
const isAiSource = (name) =>
  typeof name === 'string' && AI_HOSTS.some((host) => name === host || name.endsWith(`.${host}`));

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
function summarise(rows, { today, days, signups = [] }) {
  const from = daysBefore(today, days - 1);
  const perDay = new Map();
  for (let i = days - 1; i >= 0; i--) perDay.set(daysBefore(today, i), { visitors: new Set(), views: 0 });

  const pages = new Map();
  const sources = new Map();
  const devices = new Map();
  const campaigns = new Map();
  const aiVisitors = new Set();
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
    if (row.campaign) {
      if (!campaigns.has(row.campaign)) campaigns.set(row.campaign, new Set());
      campaigns.get(row.campaign).add(key);
    }
    if (isAiSource(row.source)) aiVisitors.add(key);
  }

  // Sign-ups in the period, set against the visitors from the same place.
  // Entries made before the source was recorded are listed as "Not recorded".
  const joinedBySource = new Map();
  const joinedByCampaign = new Map();
  let aiSignups = 0;
  for (const s of signups) {
    const source = s.source || 'Not recorded';
    joinedBySource.set(source, (joinedBySource.get(source) || 0) + 1);
    if (s.campaign) joinedByCampaign.set(s.campaign, (joinedByCampaign.get(s.campaign) || 0) + 1);
    if (isAiSource(s.source)) aiSignups++;
  }
  const withSignups = (visitorMap, joined, limit) => {
    const names = new Set([...visitorMap.keys(), ...joined.keys()]);
    return [...names]
      .map((name) => ({ name, visitors: visitorMap.has(name) ? visitorMap.get(name).size : 0, signups: joined.get(name) || 0 }))
      .sort((a, b) => b.signups - a.signups || b.visitors - a.visitors || a.name.localeCompare(b.name))
      .slice(0, limit);
  };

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
    signupSources: withSignups(sources, joinedBySource, 10),
    campaigns: withSignups(campaigns, joinedByCampaign, 10),
    ai: {
      visitors: aiVisitors.size,
      signups: aiSignups,
      sources: top(new Map([...sources.entries()].filter(([name]) => isAiSource(name))), 6),
    },
  };
}

module.exports = { dayOf, daysBefore, visitorCode, isBot, deviceOf, cleanPath, cleanSource, cleanCampaign, sourceOf, isAiSource, summarise };
