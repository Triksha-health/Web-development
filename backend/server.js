require('dotenv').config(); // Always keep this at the top

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const { clientKey } = require('./utils/clientKey');
const adminAuth = require('./utils/adminAuth');
const mailer = require('./utils/mailer');

// DB connection
const connectDB = require('./config/db');

// Route files
const contactRoutes = require('./routes/contactRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');
const adminRoutes = require('./routes/adminRoutes');
const visitRoutes = require('./routes/visitRoutes');

// Connect to MongoDB
connectDB();

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// The public site keeps working without these, but team sign-in is refused.
if (!adminAuth.isConfigured()) {
  console.error('⚠️ ADMIN_EMAIL, ADMIN_PASSWORD or JWT_SECRET is not set. Team sign-in is switched off.');
} else if (process.env.ADMIN_PASSWORD.length < 14) {
  console.error('⚠️ ADMIN_PASSWORD is short and could be guessed. Use a random one of 14 characters or more.');
}
if (mailer.isConfigured() && !process.env.TEAM_INBOX_EMAIL && !process.env.REPLY_TO_EMAIL) {
  console.error('⚠️ TEAM_INBOX_EMAIL is not set. Contact form messages are emailed to the sending address, which may not be read.');
}

// Behind Azure's proxy: needed for correct client IPs (rate limiting).
app.set('trust proxy', 1);

// Security headers. CSP is disabled because this is a JSON API (the website
// is served by Netlify).
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS config: localhost origins only outside production.
const allowedOrigins = [
  "https://trikshahealth.com",
  "https://www.trikshahealth.com",
  ...(isProd ? [] : ["http://localhost:5173", "http://localhost:5174"]),
];

// Browsers say which website a request comes from. Refuse the ones that are not
// ours, so another site cannot use its visitors to fill in our forms. Requests
// that name no website (mail apps using the one-click unsubscribe) pass.
app.use((req, res, next) => {
  const { origin } = req.headers;
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: 'Not allowed' });
  }
  next();
});
app.use(cors({ origin: allowedOrigins }));

// Body parser
app.use(express.json());

// Strip MongoDB operator injection ($, .) from request payloads.
app.use(mongoSanitize());

// Rate limiting: a generous global cap. Each form adds its own stricter cap.
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientKey,
});
app.use('/api', globalLimiter);

// Register routes
app.use('/api', contactRoutes); // POST /api/contact
app.use('/api/newsletter', newsletterRoutes); // waitlist sign-up
app.use("/api/admin", adminRoutes); // admin sign-in, sign-ups, messages and visitor numbers
app.use('/api', visitRoutes); // POST /api/visit, the cookie-less page view counter

// Health Check Route
app.get('/', (req, res) => {
  res.send('✅ Triksha Backend is Running!');
});

// Anything that is not a route above.
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
});

// Last stop for errors: a short answer, never a stack trace or file path.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err && Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error('Unhandled error:', err && err.message);
  res.status(status).json({ success: false, message: status === 500 ? 'Server error' : 'Bad request' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
