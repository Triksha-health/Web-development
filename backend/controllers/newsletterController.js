const crypto = require('crypto');
const Newsletter = require('../models/Newsletter');
const { sendMail } = require('../utils/mailer');
const { sourceOf, cleanCampaign } = require('../utils/visitStats');
const { cleanEmail } = require('../utils/email');

// Sent once, when someone joins. Plain text, no claims, and a way out.
const CONFIRMATION_SUBJECT = "You're on the Triksha waitlist";
const SITE_URL = (process.env.SITE_URL || 'https://trikshahealth.com').replace(/\/+$/, '');
const API_URL = (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '');

const confirmationText = (leaveUrl) => [
  'Thank you for joining the Triksha waitlist.',
  '',
  'We will email you once, when Triksha is ready for you. We will not send anything else in the meantime.',
  '',
  'Triksha is in development and is not a certified medical device. It does not diagnose, treat or prevent any disease.',
  '',
  'If you did not sign up, or you would like to leave the waitlist, open this link:',
  leaveUrl,
  'You can also reply to this email and we will take you off the list.',
  '',
  'Triksha',
  'VTY Triksha Health Tech Pvt Ltd',
  'https://trikshahealth.com',
].join('\n');

const AUDIENCES = ['self', 'family', 'clinician'];

exports.subscribeToNewsletter = async (req, res) => {
  const body = req.body || {};

  // "website" is a hidden field real visitors never see or fill in. Automated
  // form-fillers do. Answer as if it worked, and keep nothing.
  if (typeof body.website === 'string' && body.website.trim()) {
    return res.status(200).json({ success: true, message: 'Subscribed successfully!' });
  }

  const email = cleanEmail(body.email);
  if (!email) {
    return res.status(400).json({ success: false, message: 'Invalid email address' });
  }

  // Ignore anything that isn't one of the known options rather than failing the signup.
  const joiningFor = AUDIENCES.includes(body.joiningFor) ? body.joiningFor : undefined;

  try {
    // Same answer whether or not the address is already on the list, so
    // nobody can use this form to find out who has signed up. No second
    // email is sent.
    const existing = await Newsletter.findOne({ email });
    if (existing) {
      return res.status(200).json({ success: true, message: 'Subscribed successfully!' });
    }

    const unsubscribeToken = crypto.randomBytes(24).toString('base64url');
    await Newsletter.create({
      email,
      joiningFor,
      unsubscribeToken,
      // Site name and campaign tag only, never the full address of the page they came from.
      source: sourceOf({ referrer: body.referrer, utmSource: body.utmSource }),
      campaign: cleanCampaign(body.utmCampaign),
    });

    const leaveUrl = `${SITE_URL}/unsubscribe?t=${unsubscribeToken}`;
    // Lets mail apps show their own "Unsubscribe" button. Only added when
    // the public address of this backend is known.
    const headers = API_URL
      ? {
          'List-Unsubscribe': `<${API_URL}/api/newsletter/unsubscribe?t=${unsubscribeToken}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        }
      : undefined;

    // Confirmation email. Not awaited: the signup is already saved, and the
    // visitor should not wait on (or be failed by) the mail server.
    sendMail({ to: email, subject: CONFIRMATION_SUBJECT, text: confirmationText(leaveUrl), headers });

    res.status(200).json({ success: true, message: 'Subscribed successfully!' });
  } catch (err) {
    // Two requests for the same address at once: the unique index rejects the second.
    if (err && err.code === 11000) {
      return res.status(200).json({ success: true, message: 'Subscribed successfully!' });
    }
    console.error('Subscription error:', err && err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Leave the waitlist. Takes the code from the link in the confirmation email
 * and deletes that one address. The answer is the same whether or not the
 * code matched, so the address cannot be probed.
 */
exports.unsubscribe = async (req, res) => {
  const raw = (req.body && req.body.token) || (req.query && req.query.t);
  const token = typeof raw === 'string' ? raw.trim() : '';
  const done = { success: true, message: 'You have been removed from the waitlist.' };

  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return res.status(200).json(done);

  try {
    await Newsletter.deleteOne({ unsubscribeToken: token });
    res.status(200).json(done);
  } catch (err) {
    console.error('Unsubscribe error:', err && err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
