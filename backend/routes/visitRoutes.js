const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { clientKey } = require('../utils/clientKey');
const { recordVisit } = require('../controllers/visitController');

// A person opens a handful of pages. This stops a script from inflating the numbers.
const visitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientKey,
});

router.post('/visit', visitLimiter, recordVisit);

module.exports = router;
