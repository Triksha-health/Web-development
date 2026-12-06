// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const adminmiddleware= require('../middleware/adminaut');

const adminController = require("../controllers/adminController");
const adminWaitlist = require("../controllers/adminWaitlistController");
const visits = require("../controllers/visitController");

// Signing in and out are the only admin routes open to everyone.
router.post("/login", adminController.adminLogin);
router.post("/logout", adminController.adminLogout);

// Everything below this line needs a valid admin token (sent as
// "Authorization: Bearer <token>", the token returned by /login). Without
// this, anyone on the internet could read the waitlist and the messages.
router.use(adminmiddleware);

router.get("/profile", adminController.getAdminProfile);

// Waitlist signups and contact form messages
router.get("/waitlist", adminWaitlist.getWaitlist);
router.get("/waitlist.csv", adminWaitlist.getWaitlistCsv);
router.get("/contacts", adminWaitlist.getContacts);

// Visitor numbers for the website
router.get("/analytics", visits.getAnalytics);

module.exports = router;
