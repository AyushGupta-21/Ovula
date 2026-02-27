const env           = require('./config/env');
const express       = require('express');
const cors          = require('cors');
const helmet        = require('helmet');
const cookieParser  = require('cookie-parser');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes    = require('./routes/auth.routes');
const cycleRoutes   = require('./routes/cycle.routes');
const logRoutes     = require('./routes/log.routes');
const aiRoutes      = require('./routes/ai.routes');
const shopRoutes    = require('./routes/shop.routes');
const consultRoutes = require('./routes/consult.routes');
const articleRoutes = require('./routes/articles.routes');
const profileRoutes = require('./routes/profile.routes');

const app = express();

// ─── Trust Render's reverse proxy ─────────────────────────────────────────────
// Required for express-rate-limit to see real client IPs (not the proxy IP)
app.set('trust proxy', 1);

// ─── Security headers ──────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ─── CORS ──────────────────────────────────────────────────────────────────────
// Comma-separated origins: "https://ovula.vercel.app,http://localhost:5173"
const ALLOWED_ORIGINS = env.ALLOWED_ORIGIN.split(',').map((o) => o.trim());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);       // Postman / server-to-server / curl
    if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin not allowed — ${origin}`));
  },
  credentials: true,                          // Required for cross-domain cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));
app.use(cookieParser());

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/cycles',   cycleRoutes);
app.use('/api/logs',     logRoutes);
app.use('/api/ai',       aiRoutes);
app.use('/api/shop',     shopRoutes);
app.use('/api/consult',  consultRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/profile',  profileRoutes);
app.get('/health', (_, res) => res.json({ ok: true, ts: new Date().toISOString() }));

// ─── Global error handler (must be last) ──────────────────────────────────────
app.use(errorHandler);

module.exports = app;
