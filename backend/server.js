require('dotenv').config(); // Always keep this at the top

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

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
  ...(isProd ? [] : ["http://localhost:5173", "http://localhost:5174"]),
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));
app.options("*", cors());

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

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
