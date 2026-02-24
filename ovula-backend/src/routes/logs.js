import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth.js";
import { prisma } from "../utils/prisma.js";
import { generateInsightsForUser } from "../engines/insightEngine.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();
router.use(authenticate);

const logSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  energy: z.number().int().min(1).max(5).nullable().optional(),
  pain: z.number().int().min(1).max(5).nullable().optional(),
  flow: z.enum(["NONE", "SPOTTING", "LIGHT", "MODERATE", "HEAVY"]).optional().default("NONE"),
  emotions: z.array(z.string().max(50)).max(10).optional().default([]),
  physicalSymptoms: z.array(z.string().max(50)).max(10).optional().default([]),
  notes: z.string().max(1000).optional(),
});

// GET /api/v1/logs — recent logs (last 90 days by default)
router.get("/", async (req, res, next) => {
  try {
    const daysBack = Math.min(Number(req.query.days ?? 90), 365);
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const logs = await prisma.dailyLog.findMany({
      where: { userId: req.user.id, date: { gte: since } },
      orderBy: { date: "desc" },
    });
    res.json({ data: logs });
  } catch (err) { next(err); }
});

// GET /api/v1/logs/:date — single day log
router.get("/:date", async (req, res, next) => {
  try {
    const date = new Date(req.params.date);
    if (isNaN(date)) throw new AppError("Invalid date format. Use YYYY-MM-DD", 400);

    const log = await prisma.dailyLog.findFirst({
      where: { userId: req.user.id, date },
    });

    res.json({ data: log ?? null });
  } catch (err) { next(err); }
});

// POST /api/v1/logs — create (idempotent: upsert by date)
router.post("/", async (req, res, next) => {
  try {
    const data = logSchema.parse(req.body);
    const dateStr = data.date || new Date().toISOString().slice(0, 10);
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);

    const log = await prisma.dailyLog.upsert({
      where: { userId_date: { userId: req.user.id, date } },
      update: {
        ...(data.energy !== undefined && { energy: data.energy }),
        ...(data.pain !== undefined && { pain: data.pain }),
        flow: data.flow,
        emotions: data.emotions,
        physicalSymptoms: data.physicalSymptoms,
        notes: data.notes,
        updatedAt: new Date(),
      },
      create: {
        userId: req.user.id,
        date,
        energy: data.energy,
        pain: data.pain,
        flow: data.flow,
        emotions: data.emotions,
        physicalSymptoms: data.physicalSymptoms,
        notes: data.notes,
      },
    });

    // Async: regenerate insights (don't await — fire and forget)
    generateInsightsForUser(req.user.id).catch(console.error);

    res.status(201).json({ data: log });
  } catch (err) { next(err); }
});

// PATCH /api/v1/logs/:date — partial update
router.patch("/:date", async (req, res, next) => {
  try {
    const date = new Date(req.params.date);
    if (isNaN(date)) throw new AppError("Invalid date", 400);

    const existing = await prisma.dailyLog.findFirst({
      where: { userId: req.user.id, date },
    });
    if (!existing) throw new AppError("Log not found for this date", 404);

    const data = logSchema.partial().parse(req.body);
    const updated = await prisma.dailyLog.update({
      where: { userId_date: { userId: req.user.id, date } },
      data: { ...data, updatedAt: new Date() },
    });

    res.json({ data: updated });
  } catch (err) { next(err); }
});

// DELETE /api/v1/logs/:date
router.delete("/:date", async (req, res, next) => {
  try {
    const date = new Date(req.params.date);
    if (isNaN(date)) throw new AppError("Invalid date", 400);

    await prisma.dailyLog.deleteMany({
      where: { userId: req.user.id, date },
    });

    res.json({ message: "Log deleted" });
  } catch (err) { next(err); }
});

export default router;
