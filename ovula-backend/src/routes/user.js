import { Router } from "express";
import { z } from "zod";
import argon2 from "argon2";
import { authenticate } from "../middleware/auth.js";
import { prisma } from "../utils/prisma.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();
router.use(authenticate);

// GET /api/v1/user/me
router.get("/me", async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, name: true, email: true, locale: true, timezone: true,
        createdAt: true, lastLogin: true, consentVersion: true,
        cycleProfile: true,
      },
    });
    if (!user) throw new AppError("User not found", 404);
    res.json({ data: user });
  } catch (err) { next(err); }
});

// PATCH /api/v1/user/me
router.patch("/me", async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2).max(80).optional(),
      timezone: z.string().optional(),
      locale: z.string().optional(),
    });
    const data = schema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: { id: true, name: true, email: true, locale: true, timezone: true },
    });

    res.json({ data: user });
  } catch (err) { next(err); }
});

// PATCH /api/v1/user/cycle-profile
router.patch("/cycle-profile", async (req, res, next) => {
  try {
    const schema = z.object({
      avgCycleLength: z.number().int().min(21).max(45).optional(),
      avgPeriodLength: z.number().int().min(2).max(10).optional(),
      fertilityIntent: z.enum(["TRACKING_ONLY", "TRYING_TO_CONCEIVE", "AVOIDING_PREGNANCY"]).optional(),
    });
    const data = schema.parse(req.body);

    const profile = await prisma.cycleProfile.update({
      where: { userId: req.user.id },
      data,
    });

    res.json({ data: profile });
  } catch (err) { next(err); }
});

// PATCH /api/v1/user/password
router.patch("/password", async (req, res, next) => {
  try {
    const schema = z.object({
      currentPassword: z.string(),
      newPassword: z.string().min(8).max(128).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
    });
    const { currentPassword, newPassword } = schema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const valid = await argon2.verify(user.passwordHash, currentPassword);
    if (!valid) throw new AppError("Current password is incorrect", 401);

    const passwordHash = await argon2.hash(newPassword, { type: argon2.argon2id, memoryCost: 65536, timeCost: 3 });
    await prisma.user.update({ where: { id: req.user.id }, data: { passwordHash } });

    // Revoke all refresh tokens for security
    await prisma.refreshToken.updateMany({
      where: { userId: req.user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    res.json({ message: "Password updated. Please log in again." });
  } catch (err) { next(err); }
});

// POST /api/v1/user/export — request full data export
router.post("/export", async (req, res, next) => {
  try {
    const pending = await prisma.dataExport.findFirst({
      where: { userId: req.user.id, status: "pending" },
    });
    if (pending) return res.json({ data: pending, message: "Export already in progress" });

    const exportReq = await prisma.dataExport.create({
      data: {
        userId: req.user.id,
        status: "pending",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // In production: queue async job to compile export
    // await exportQueue.add('generateExport', { userId: req.user.id, exportId: exportReq.id });

    res.status(202).json({
      data: exportReq,
      message: "Export requested. You'll receive an email when it's ready.",
    });
  } catch (err) { next(err); }
});

// DELETE /api/v1/user/me — soft-delete with GDPR-style data erasure
router.delete("/me", async (req, res, next) => {
  try {
    const schema = z.object({ confirmPhrase: z.literal("DELETE MY ACCOUNT") });
    schema.parse(req.body);

    // Cascade delete all health data immediately
    await prisma.$transaction([
      prisma.dailyLog.deleteMany({ where: { userId: req.user.id } }),
      prisma.cycle.deleteMany({ where: { userId: req.user.id } }),
      prisma.insight.deleteMany({ where: { userId: req.user.id } }),
      prisma.diagnosticTest.deleteMany({ where: { userId: req.user.id } }),
      prisma.cycleProfile.deleteMany({ where: { userId: req.user.id } }),
      prisma.refreshToken.deleteMany({ where: { userId: req.user.id } }),
      prisma.user.update({
        where: { id: req.user.id },
        data: {
          isActive: false,
          deletedAt: new Date(),
          email: `deleted+${req.user.id}@ovula.invalid`, // anonymize
          name: "Deleted User",
          passwordHash: "DELETED",
        },
      }),
    ]);

    res.clearCookie("refreshToken").json({ message: "Account and all data deleted." });
  } catch (err) { next(err); }
});

export default router;
