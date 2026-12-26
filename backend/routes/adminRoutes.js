// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const rateLimit = require('express-rate-limit');
const adminmiddleware= require('../middleware/adminaut');
const { clientKey } = require('../utils/clientKey');

const adminController = require("../controllers/adminController");
const adminWaitlist = require("../controllers/adminWaitlistController");
const visits = require("../controllers/visitController");

// A few wrong passwords are a typo. More than that is someone guessing.
// Successful sign-ins do not count towards the limit.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: clientKey,
  message: { message: 'Too many sign-in attempts. Please try again later.' },
});

// The limit above is per address, so someone with many addresses could keep
// guessing. This one counts every wrong password together, wherever it comes
// from. While it is reached nobody new can sign in for up to an hour, but
// anyone already signed in stays signed in.
const loginLimiterOverall = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 100,
  standardHeaders: false,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: () => 'everyone',
  message: { message: 'Too many sign-in attempts. Please try again later.' },
});

// Signing in is the only admin route open to everyone.
router.post("/login", loginLimiter, loginLimiterOverall, adminController.adminLogin);

// Everything below this line needs a valid admin token (sent as
// "Authorization: Bearer <token>", the token returned by /login). Without
// this, anyone on the internet could read the waitlist and the messages.
router.use(adminmiddleware);

// Signing out ends the sign-in on the server, so it needs the token too.
router.post("/logout", adminController.adminLogout);

router.get("/profile", adminController.getAdminProfile);

// Waitlist signups and contact form messages
router.get("/waitlist", adminWaitlist.getWaitlist);
router.get("/waitlist.csv", adminWaitlist.getWaitlistCsv);
router.get("/contacts", adminWaitlist.getContacts);

// Visitor numbers for the website
router.get("/analytics", visits.getAnalytics);

module.exports = router;
