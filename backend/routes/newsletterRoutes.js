const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { clientKey } = require('../utils/clientKey');
const { subscribeToNewsletter, unsubscribe } = require('../controllers/newsletterController');

// A person signs up once, but a hospital, an event or a mobile network can put
// many people behind one address, so this leaves room for them. It stops a
// script from flooding the list. (Nobody can be emailed twice: each address is
// accepted once, see newsletterController.js.)
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientKey,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

// This router is mounted at /api/newsletter (see server.js), so the path
// below resolves to /api/newsletter/newsletter/subscribe. That doubled path
// is the one that has always been live, and the website posts to it.
router.post('/newsletter/subscribe', signupLimiter, subscribeToNewsletter);

// Cleaner alias: /api/newsletter/subscribe. The website can switch to this
// once a backend that includes it has been deployed.
router.post('/subscribe', signupLimiter, subscribeToNewsletter);

// Leaving the waitlist. The link in the confirmation email opens a page on
// the website, and that page posts the code from the link here. Mail apps
// with an "Unsubscribe" button post straight to this address.
const unsubscribeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientKey,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});
router.post('/unsubscribe', unsubscribeLimiter, unsubscribe);

module.exports = router;
