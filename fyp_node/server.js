const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');

dotenv.config();

const app = express();

// ============================================================
// Middleware
// ============================================================
const allowedFrontend = process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(cors({
  origin: (origin, callback) => {
    // Allow server-to-server, Postman, same-origin, React local app, and Chrome extension.
    if (!origin) return callback(null, true);
    if (origin === allowedFrontend || origin.startsWith('chrome-extension://')) {
      return callback(null, true);
    }
    return callback(null, true); // development-friendly for FYP demo
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting — DDoS/basic abuse protection
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests, please try again later' }
});
app.use('/api/', limiter);

// ============================================================
// MongoDB Connect
// ============================================================
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected!'))
  .catch(err => console.log('❌ MongoDB error:', err.message));

// ============================================================
// Routes
// ============================================================
app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/detect',   require('./routes/detectRoutes'));
app.use('/api/history',  require('./routes/historyRoutes'));
app.use('/api/admin',    require('./routes/adminRoutes'));
app.use('/api/blogs',    require('./routes/blogRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));

// Health check
app.get('/', (req, res) => {
  res.json({
    message: '🛡️ SafeURL Node API',
    status: 'running',
    version: '1.0.0',
    flaskML: process.env.FLASK_API_URL || 'http://localhost:5000',
    endpoints: {
      auth:     '/api/auth',
      detect:   '/api/detect',
      history:  '/api/history',
      admin:    '/api/admin',
      blogs:    '/api/blogs',
      feedback: '/api/feedback'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Server error', message: err.message });
});

// ============================================================
// Start Server
// ============================================================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`\n🚀 Node.js Server running on http://localhost:${PORT}`);
  console.log(`🤖 Flask ML API: ${process.env.FLASK_API_URL}`);
  console.log(`📦 MongoDB: ${process.env.MONGODB_URI}`);
});
