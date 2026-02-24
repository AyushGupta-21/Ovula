import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { prisma } from "../utils/prisma.js";
import { generateInsightsForUser, getCurrentPhaseEducation } from "../engines/insightEngine.js";
import { generateCyclePrediction } from "../engines/cycleEngine.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();
router.use(authenticate);

// GET /api/v1/insights — active insights + today's phase education card
router.get("/", async (req, res, next) => {
  try {
    const [insights, prediction] = await Promise.all([
      prisma.insight.findMany({
        where: { userId: req.user.id, isActive: true, dismissedAt: null },
        orderBy: { generatedAt: "desc" },
        take: 20,
      }),
      generateCyclePrediction(req.user.id),
    ]);

    const phaseCard = prediction.currentCycle.phase
      ? getCurrentPhaseEducation(prediction.currentCycle.phase)
      : null;

    res.json({
      data: {
        insights,
        phaseCard,
        meta: {
          totalInsights: insights.length,
          lastGenerated: insights[0]?.generatedAt ?? null,
          disclaimer: "Insights are observations from your personal data, not medical diagnoses.",
        },
      },
    });
  } catch (err) { next(err); }
});

// POST /api/v1/insights/refresh — manually trigger re-generation
router.post("/refresh", async (req, res, next) => {
  try {
    const insights = await generateInsightsForUser(req.user.id);
    res.json({ data: insights, generated: insights.length });
  } catch (err) { next(err); }
});

// POST /api/v1/insights/:id/dismiss
router.post("/:id/dismiss", async (req, res, next) => {
  try {
    const insight = await prisma.insight.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!insight) throw new AppError("Insight not found", 404);

    await prisma.insight.update({
      where: { id: insight.id },
      data: { dismissedAt: new Date() },
    });

    res.json({ message: "Insight dismissed" });
  } catch (err) { next(err); }
});

export default router;
