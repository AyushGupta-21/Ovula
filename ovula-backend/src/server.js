import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { createServer } from "http";
import dotenv from "dotenv";
import pino from "pino";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/user.js";
import cycleRoutes from "./routes/cycles.js";
import logRoutes from "./routes/logs.js";
import insightRoutes from "./routes/insights.js";
import diagnosticRoutes from "./routes/diagnostics.js";
import settingsRoutes from "./routes/settings.js";

import { startInsightJob } from "./jobs/dailyInsights.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { prisma } from "./utils/prisma.js";

dotenv.config();

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  ...(process.env.NODE_ENV !== "production" && {
    transport: { target: "pino-pretty", options: { colorize: true } },
  }),
});

const app = express();

// ─── SECURITY MIDDLEWARE ──────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
}));

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(",") || ["http://localhost:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// ─── RATE LIMITING ────────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: "Too many authentication attempts. Try again later." },
});

app.use("/api/", globalLimiter);
app.use("/api/v1/auth/login", authLimiter);
app.use("/api/v1/auth/signup", authLimiter);

// ─── REQUEST LOGGING ──────────────────────────────────────────────────────────
app.use((req, _res, next) => {
  logger.info({ method: req.method, path: req.path, ip: req.ip });
  next();
});

// ─── HEALTH CHECK ────────────────────────────────────────────────────────────
app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "connected", version: "1.0.0" });
  } catch {
    res.status(503).json({ status: "degraded", db: "disconnected" });
  }
});

// ─── ROUTES ──────────────────────────────────────────────────────────────────
app.use("/api/v1/auth",        authRoutes);
app.use("/api/v1/user",        userRoutes);
app.use("/api/v1/cycles",      cycleRoutes);
app.use("/api/v1/logs",        logRoutes);
app.use("/api/v1/insights",    insightRoutes);
app.use("/api/v1/diagnostics", diagnosticRoutes);
app.use("/api/v1/settings",    settingsRoutes);

// ─── 404 ─────────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// ─── ERROR HANDLER ────────────────────────────────────────────────────────────
app.use(errorHandler);

// ─── SERVER ──────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
const server = createServer(app);

server.listen(PORT, () => {
  logger.info(`🌸 Ovula API running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
  if (process.env.NODE_ENV === "production") {
    startInsightJob();
    logger.info("📊 Background insight job started");
  }
});

// ─── GRACEFUL SHUTDOWN ────────────────────────────────────────────────────────
const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info("Database disconnected. Goodbye.");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));

export default app;
