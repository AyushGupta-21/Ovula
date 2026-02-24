import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth.js";
import { prisma } from "../utils/prisma.js";
import { generateCyclePrediction, recalculatePredictions } from "../engines/cycleEngine.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();
router.use(authenticate);

// GET /api/v1/cycles/current — full cycle state + predictions
router.get("/current", async (req, res, next) => {
  try {
    const data = await generateCyclePrediction(req.user.id);
    res.json({ data });
  } catch (err) { next(err); }
});

// GET /api/v1/cycles — all recorded cycles
router.get("/", async (req, res, next) => {
  try {
    const cycles = await prisma.cycle.findMany({
      where: { userId: req.user.id },
      orderBy: { startDate: "desc" },
    });
    res.json({ data: cycles });
  } catch (err) { next(err); }
});

// POST /api/v1/cycles/start — log a period start
const startSchema = z.object({
  date: z.string().datetime().optional(), // defaults to today
  notes: z.string().max(500).optional(),
});

router.post("/start", async (req, res, next) => {
  try {
    const { date, notes } = startSchema.parse(req.body);
    const startDate = date ? new Date(date) : new Date();
    startDate.setHours(0, 0, 0, 0);

    // Check for existing cycle on same date
    const existing = await prisma.cycle.findFirst({
      where: { userId: req.user.id, startDate },
    });
    if (existing) throw new AppError("A cycle is already logged for this date", 409);

    const cycle = await prisma.cycle.create({
      data: {
        userId: req.user.id,
        startDate,
        isPredicted: false,
        confidenceScore: 1.0,
        notes,
      },
    });

    // Recalculate predictions after new data
    const prediction = await recalculatePredictions(req.user.id);

    res.status(201).json({ data: { cycle, prediction } });
  } catch (err) { next(err); }
});

// PATCH /api/v1/cycles/:id — update a cycle (e.g. end date)
router.patch("/:id", async (req, res, next) => {
  try {
    const schema = z.object({
      endDate: z.string().datetime().optional(),
      cycleLength: z.number().int().min(15).max(60).optional(),
      notes: z.string().max(500).optional(),
    });
    const data = schema.parse(req.body);

    const cycle = await prisma.cycle.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!cycle) throw new AppError("Cycle not found", 404);

    const updated = await prisma.cycle.update({
      where: { id: req.params.id },
      data: { ...data, updatedAt: new Date() },
    });

    await recalculatePredictions(req.user.id);
    res.json({ data: updated });
  } catch (err) { next(err); }
});

export default router;
