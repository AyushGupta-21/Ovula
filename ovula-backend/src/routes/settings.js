import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth.js";
import { prisma } from "../utils/prisma.js";

const router = Router();
router.use(authenticate);

const settingsSchema = z.object({
  fertilityIntent: z.enum(["TRACKING_ONLY", "TRYING_TO_CONCEIVE", "AVOIDING_PREGNANCY"]).optional(),
  avgCycleLength: z.number().int().min(21).max(45).optional(),
  avgPeriodLength: z.number().int().min(2).max(10).optional(),
  timezone: z.string().optional(),
  locale: z.string().optional(),
});

router.get("/", async (req, res, next) => {
  try {
    const [user, profile] = await Promise.all([
      prisma.user.findUnique({
        where: { id: req.user.id },
        select: { timezone: true, locale: true },
      }),
      prisma.cycleProfile.findUnique({ where: { userId: req.user.id } }),
    ]);
    res.json({ data: { ...user, ...profile } });
  } catch (err) { next(err); }
});

router.put("/", async (req, res, next) => {
  try {
    const data = settingsSchema.parse(req.body);
    const { timezone, locale, ...profileData } = data;

    await Promise.all([
      Object.keys({ timezone, locale }).some(k => data[k]) &&
        prisma.user.update({
          where: { id: req.user.id },
          data: { ...(timezone && { timezone }), ...(locale && { locale }) },
        }),
      Object.keys(profileData).length &&
        prisma.cycleProfile.update({ where: { userId: req.user.id }, data: profileData }),
    ]);

    res.json({ message: "Settings updated" });
  } catch (err) { next(err); }
});

export default router;
