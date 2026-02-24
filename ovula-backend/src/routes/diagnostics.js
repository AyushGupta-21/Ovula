import { Router } from "express";
import { z } from "zod";
import crypto from "crypto";
import { authenticate } from "../middleware/auth.js";
import { prisma } from "../utils/prisma.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

// ─── AUTHENTICATED ROUTES ─────────────────────────────────────────────────────
router.use("/", authenticate);

// GET /api/v1/diagnostics — all tests for user
router.get("/", async (req, res, next) => {
  try {
    const tests = await prisma.diagnosticTest.findMany({
      where: { userId: req.user.id },
      orderBy: { orderedAt: "desc" },
    });
    res.json({ data: tests });
  } catch (err) { next(err); }
});

// GET /api/v1/diagnostics/:id
router.get("/:id", async (req, res, next) => {
  try {
    const test = await prisma.diagnosticTest.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!test) throw new AppError("Test not found", 404);

    // If results are ready, generate a signed URL (mock for now)
    let reportUrl = test.reportUrl;
    if (test.status === "RESULTS_READY" && reportUrl) {
      // In production: generate presigned S3 URL
      // reportUrl = await getPresignedUrl(test.reportUrl);
    }

    res.json({ data: { ...test, reportUrl } });
  } catch (err) { next(err); }
});

// POST /api/v1/diagnostics/order — place a new test order
const orderSchema = z.object({
  testType: z.enum(["HORMONE_PANEL", "HPV_SCREENING", "PCOS_MARKERS", "THYROID_PANEL", "VITAMIN_PANEL", "STI_SCREENING", "CUSTOM"]),
  labName: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

router.post("/order", async (req, res, next) => {
  try {
    const data = orderSchema.parse(req.body);

    const test = await prisma.diagnosticTest.create({
      data: {
        userId: req.user.id,
        testType: data.testType,
        status: "ORDERED",
        labName: data.labName,
        orderedAt: new Date(),
      },
    });

    res.status(201).json({ data: test });
  } catch (err) { next(err); }
});

// ─── LAB WEBHOOK (no auth — verified by HMAC) ─────────────────────────────────
const webhookRouter = Router();

webhookRouter.post("/lab-result", async (req, res, next) => {
  try {
    // Verify webhook signature
    const sig = req.headers["x-lab-signature"];
    const secret = process.env.LAB_WEBHOOK_SECRET;

    if (secret && sig) {
      const expected = crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(req.body))
        .digest("hex");

      if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
        return res.status(401).json({ error: "Invalid webhook signature" });
      }
    }

    const { externalTestId, status, resultSummary, rawMarkers, reportUrl } = req.body;

    if (!externalTestId) {
      return res.status(400).json({ error: "externalTestId required" });
    }

    const test = await prisma.diagnosticTest.findFirst({
      where: { externalTestId },
    });

    if (!test) {
      return res.status(404).json({ error: "Test not found" });
    }

    const statusMap = {
      processing: "PROCESSING",
      sample_collected: "SAMPLE_COLLECTED",
      results_ready: "RESULTS_READY",
    };

    await prisma.diagnosticTest.update({
      where: { id: test.id },
      data: {
        status: statusMap[status] ?? status,
        resultSummary,
        rawMarkers,
        reportUrl,
        ...(status === "results_ready" && { resultsAt: new Date() }),
        ...(status === "processing" && { processedAt: new Date() }),
        ...(status === "sample_collected" && { collectedAt: new Date() }),
      },
    });

    // TODO: Send push notification to user

    res.json({ received: true });
  } catch (err) { next(err); }
});

export { webhookRouter };
export default router;
