import { Router } from "express";
import argon2 from "argon2";
import { z } from "zod";
import { prisma } from "../utils/prisma.js";
import { generateTokens, verifyRefreshToken, authenticate } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "Password must contain uppercase, lowercase, and a number"
  ),
  avgCycleLength: z.number().int().min(21).max(45).optional().default(28),
  avgPeriodLength: z.number().int().min(2).max(10).optional().default(5),
  lastPeriodDate: z.string().datetime().optional(),
  consentVersion: z.string().default("1.0"),
  timezone: z.string().optional().default("Asia/Kolkata"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// ─── SIGNUP ──────────────────────────────────────────────────────────────────
router.post("/signup", async (req, res, next) => {
  try {
    const data = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError("An account with this email already exists", 409);
    }

    const passwordHash = await argon2.hash(data.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
    });

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        timezone: data.timezone,
        consentVersion: data.consentVersion,
        consentGivenAt: new Date(),
        cycleProfile: {
          create: {
            avgCycleLength: data.avgCycleLength,
            avgPeriodLength: data.avgPeriodLength,
          },
        },
        // Seed first cycle from last period date if provided
        ...(data.lastPeriodDate && {
          cycles: {
            create: {
              startDate: new Date(data.lastPeriodDate),
              isPredicted: false,
              confidenceScore: 1.0,
            },
          },
        }),
      },
      select: { id: true, name: true, email: true },
    });

    const { accessToken, refreshToken } = generateTokens(user.id);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        userAgent: req.headers["user-agent"],
        ipAddress: req.ip,
      },
    });

    res
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      })
      .status(201)
      .json({ user, accessToken });
  } catch (err) {
    next(err);
  }
});

// ─── LOGIN ───────────────────────────────────────────────────────────────────
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findFirst({
      where: { email, isActive: true, deletedAt: null },
    });

    // Timing-safe: always hash even if user not found
    const dummyHash = "$argon2id$v=19$m=65536,t=3,p=4$dummy$dummy";
    const isValid = user
      ? await argon2.verify(user.passwordHash, password)
      : (await argon2.verify(dummyHash, password).catch(() => false), false);

    if (!user || !isValid) {
      throw new AppError("Invalid email or password", 401);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const { accessToken, refreshToken } = generateTokens(user.id);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        userAgent: req.headers["user-agent"],
        ipAddress: req.ip,
      },
    });

    res
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      })
      .json({
        user: { id: user.id, name: user.name, email: user.email },
        accessToken,
      });
  } catch (err) {
    next(err);
  }
});

// ─── REFRESH TOKEN ────────────────────────────────────────────────────────────
router.post("/refresh", async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) throw new AppError("Refresh token required", 401);

    const decoded = verifyRefreshToken(token);

    const stored = await prisma.refreshToken.findFirst({
      where: { token, revokedAt: null, expiresAt: { gt: new Date() } },
    });

    if (!stored) throw new AppError("Invalid or expired refresh token", 401);

    // Rotate: revoke old, issue new
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.sub);

    await prisma.refreshToken.create({
      data: {
        userId: decoded.sub,
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        userAgent: req.headers["user-agent"],
        ipAddress: req.ip,
      },
    });

    res
      .cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      })
      .json({ accessToken });
  } catch (err) {
    next(err);
  }
});

// ─── LOGOUT ──────────────────────────────────────────────────────────────────
router.post("/logout", authenticate, async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      await prisma.refreshToken.updateMany({
        where: { userId: req.user.id, token, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    res.clearCookie("refreshToken").json({ message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
