// Plain address characters only, on both sides of the "@".
//
// Anything looser is unsafe. Mail programs read "a<someone@x.com>" and
// "someone@x.com,b" as the address "someone@x.com", so a loose check would let
// one person be signed up, and emailed, again and again under "different"
// addresses. Characters such as "?" and "&" could also add hidden recipients
// to the reply links on the team dashboard.
const EMAIL_RE = /^[a-z0-9._+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** The address in lower case, or null when it is not a plain email address. */
function cleanEmail(raw) {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : null;
}

module.exports = { cleanEmail };
