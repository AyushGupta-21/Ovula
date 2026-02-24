/**
 * OVULA™ BACKGROUND JOB — Daily Insight Generation
 *
 * Runs nightly at 2:00 AM IST for all active users.
 * Generates fresh insight records based on accumulated log data.
 *
 * In production, replace with a proper job queue (Bull/BullMQ + Redis).
 */

import cron from "node-cron";
import { prisma } from "../utils/prisma.js";
import { generateInsightsForUser } from "../engines/insightEngine.js";
import { recalculatePredictions } from "../engines/cycleEngine.js";
import { logger } from "../server.js";

// Runs at 02:00 IST every day (UTC: 20:30 previous day)
const CRON_SCHEDULE = process.env.INSIGHT_JOB_CRON || "30 20 * * *";

export function startInsightJob() {
  cron.schedule(CRON_SCHEDULE, async () => {
    const jobStart = Date.now();
    logger.info("🌙 Nightly insight job starting...");

    try {
      // Fetch all active users with at least 5 logs
      const eligibleUsers = await prisma.user.findMany({
        where: {
          isActive: true,
          deletedAt: null,
          dailyLogs: { some: {} },
        },
        select: { id: true },
      });

      logger.info(`Processing ${eligibleUsers.length} users`);

      let success = 0;
      let errors = 0;

      // Process in batches of 50 to avoid DB overload
      const BATCH_SIZE = 50;
      for (let i = 0; i < eligibleUsers.length; i += BATCH_SIZE) {
        const batch = eligibleUsers.slice(i, i + BATCH_SIZE);

        await Promise.allSettled(
          batch.map(async ({ id }) => {
            try {
              await Promise.all([
                generateInsightsForUser(id),
                recalculatePredictions(id),
              ]);
              success++;
            } catch (err) {
              logger.error({ userId: id, err }, "Failed to process user in insight job");
              errors++;
            }
          })
        );

        // Small delay between batches
        await new Promise(r => setTimeout(r, 200));
      }

      const duration = Date.now() - jobStart;
      logger.info(`✅ Insight job complete: ${success} success, ${errors} errors (${duration}ms)`);
    } catch (err) {
      logger.error({ err }, "Fatal error in insight job");
    }
  }, {
    timezone: "UTC",
  });

  logger.info(`📅 Insight job scheduled: ${CRON_SCHEDULE} UTC`);
}
