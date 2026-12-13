const { ipKeyGenerator } = require('express-rate-limit');

/**
 * The visitor's address with any port removed.
 *
 * Azure's front end can report an address as "203.0.113.7:51234". The port
 * changes with every connection, so counting by the raw value would give each
 * connection its own allowance and no limit would ever be reached.
 */
function clientIp(req) {
  const raw = String(req.ip || (req.socket && req.socket.remoteAddress) || '').trim();
  const v4 = raw.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/); // 203.0.113.7:51234
  if (v4) return v4[1];
  const v6 = raw.match(/^\[([^\]]+)\](?::\d+)?$/); // [2001:db8::1]:51234
  if (v6) return v6[1];
  return raw;
}

/** What every rate limiter counts by. */
function clientKey(req) {
  return ipKeyGenerator(clientIp(req) || 'unknown');
}

module.exports = { clientIp, clientKey };
