const crypto = require('crypto');

const isSet = (value) => typeof value === 'string' && value.length > 0;

/** Sign-in only works when all three settings exist. */
function isConfigured() {
  return (
    isSet(process.env.ADMIN_EMAIL) && isSet(process.env.ADMIN_PASSWORD) && isSet(process.env.JWT_SECRET)
  );
}

/** Compare two strings without leaking, through timing, how much matched. */
function sameString(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/** True only for the configured email and password. Never true when unset. */
function credentialsMatch(email, password) {
  if (!isConfigured()) return false;
  if (!isSet(email) || !isSet(password)) return false;
  const emailOk = sameString(email, process.env.ADMIN_EMAIL);
  const passwordOk = sameString(password, process.env.ADMIN_PASSWORD);
  return emailOk && passwordOk;
}

/**
 * A short code tied to the current email and password. It goes into each
 * token, so changing the password ends every existing sign-in.
 */
function credentialStamp() {
  return crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(`${process.env.ADMIN_EMAIL}\n${process.env.ADMIN_PASSWORD}`)
    .digest('hex')
    .slice(0, 16);
}

module.exports = { isConfigured, credentialsMatch, credentialStamp };
