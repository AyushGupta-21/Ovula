/**
 * OVULA™ CYCLE PREDICTION ENGINE — v1.0
 *
 * Deterministic, rule-based, explainable.
 * No ML. No absolute certainties. Confidence-scored ranges only.
 *
 * Algorithm:
 *   - Collect past confirmed cycles
 *   - Calculate weighted moving average of cycle lengths
 *   - Predict next period as a date RANGE, not a single date
 *   - Derive ovulation and fertile windows from that
 *   - Assign confidence based on data quantity and variance
 */

import { prisma } from "../utils/prisma.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// ─── CORE HELPERS ─────────────────────────────────────────────────────────────

const diffDays = (a, b) => Math.round((b - a) / MS_PER_DAY);
const addDays = (date, days) => new Date(date.getTime() + days * MS_PER_DAY);

/**
 * Weighted moving average: more recent cycles have higher weight.
 * Returns { avg, variance, stdDev }
 */
function weightedCycleStats(cycleLengths) {
  const n = cycleLengths.length;
  if (n === 0) return { avg: 28, variance: 0, stdDev: 0 };
  if (n === 1) return { avg: cycleLengths[0], variance: 0, stdDev: 0 };

  // Weights: most recent gets weight n, oldest gets weight 1
  const weights = cycleLengths.map((_, i) => i + 1);
  const totalWeight = weights.reduce((s, w) => s + w, 0);

  const avg = cycleLengths.reduce((s, len, i) => s + len * weights[i], 0) / totalWeight;

  const variance = cycleLengths.reduce((s, len, i) =>
    s + weights[i] * Math.pow(len - avg, 2), 0) / totalWeight;

  return { avg: Math.round(avg * 10) / 10, variance, stdDev: Math.sqrt(variance) };
}

/**
 * Confidence scoring:
 *   - Fewer than 2 cycles → 0.35 (low)
 *   - 2–3 cycles → 0.55–0.65
 *   - 4+ cycles with low variance → up to 0.92
 *   - High variance always reduces confidence
 */
function calcConfidence(cycleCount, stdDev) {
  if (cycleCount < 2) return 0.35;
  const baseConfidence = Math.min(0.92, 0.50 + cycleCount * 0.07);
  const variancePenalty = Math.min(0.30, stdDev * 0.04);
  return Math.max(0.30, Math.round((baseConfidence - variancePenalty) * 100) / 100);
}

// ─── PHASE DETERMINATION ──────────────────────────────────────────────────────

export function getPhaseForDay(dayOfCycle, cycleLength = 28, periodLength = 5) {
  const ovulationDay = Math.round(cycleLength - 14); // Luteal phase ~14 days
  const fertileStart = ovulationDay - 5;

  if (dayOfCycle <= 0) return null;
  if (dayOfCycle <= periodLength) return "menstrual";
  if (dayOfCycle < fertileStart) return "follicular";
  if (dayOfCycle >= fertileStart && dayOfCycle <= ovulationDay + 1) return "ovulation";
  return "luteal";
}

export function getPhaseName(phase) {
  const names = {
    menstrual: "Menstrual Phase",
    follicular: "Follicular Phase",
    ovulation: "Ovulation Phase",
    luteal: "Luteal Phase",
  };
  return names[phase] || "Unknown";
}

// ─── MAIN PREDICTION ENGINE ───────────────────────────────────────────────────

export async function generateCyclePrediction(userId) {
  // Fetch user's cycle profile
  const profile = await prisma.cycleProfile.findUnique({ where: { userId } });
  const fallbackLength = profile?.avgCycleLength ?? 28;
  const periodLength = profile?.avgPeriodLength ?? 5;

  // Fetch all confirmed (non-predicted) cycles, sorted by start date desc
  const confirmedCycles = await prisma.cycle.findMany({
    where: { userId, isPredicted: false, startDate: { lte: new Date() } },
    orderBy: { startDate: "desc" },
    take: 12, // Last 12 cycles max
  });

  if (confirmedCycles.length === 0) {
    return buildFallbackPrediction(userId, fallbackLength, periodLength);
  }

  // Calculate actual cycle lengths from intervals between start dates
  const startDates = confirmedCycles.map(c => c.startDate).sort((a, b) => a - b);
  const cycleLengths = [];

  for (let i = 1; i < startDates.length; i++) {
    const len = diffDays(startDates[i - 1], startDates[i]);
    if (len >= 15 && len <= 60) cycleLengths.push(len); // Sanity filter
  }

  const { avg, stdDev } = cycleLengths.length > 0
    ? weightedCycleStats(cycleLengths)
    : { avg: fallbackLength, stdDev: 0 };

  const confidence = calcConfidence(cycleLengths.length, stdDev);

  // Latest cycle start
  const latestStart = startDates[startDates.length - 1];
  const currentDayOfCycle = diffDays(latestStart, new Date()) + 1;
  const avgCycleLength = Math.round(avg);

  // Predicted next period (range: ±stdDev days, min ±2)
  const rangeDays = Math.max(2, Math.round(stdDev));
  const predictedNextStart = addDays(latestStart, avgCycleLength);
  const predictedNextEarly = addDays(predictedNextStart, -rangeDays);
  const predictedNextLate = addDays(predictedNextStart, rangeDays);

  // Ovulation: LH surge typically ~14 days before next period
  const ovulationDay = Math.round(avgCycleLength - 14);
  const predictedOvulation = addDays(latestStart, ovulationDay);

  // Fertile window: 5 days before ovulation + day of ovulation
  const fertileWindowStart = addDays(predictedOvulation, -5);
  const fertileWindowEnd = addDays(predictedOvulation, 1);

  const currentPhase = getPhaseForDay(currentDayOfCycle, avgCycleLength, periodLength);

  // Update CycleProfile with latest calculated averages
  await prisma.cycleProfile.update({
    where: { userId },
    data: { avgCycleLength, updatedAt: new Date() },
  });

  return {
    currentCycle: {
      startDate: latestStart,
      dayOfCycle: currentDayOfCycle,
      phase: currentPhase,
      phaseName: getPhaseName(currentPhase),
      cycleLength: avgCycleLength,
    },
    prediction: {
      nextPeriod: {
        estimated: predictedNextStart,
        earliest: predictedNextEarly,
        latest: predictedNextLate,
        confidence,
        rangeDays,
      },
      ovulation: {
        estimated: predictedOvulation,
        confidence: Math.min(confidence, 0.80), // Ovulation always slightly less certain
      },
      fertileWindow: {
        start: fertileWindowStart,
        end: fertileWindowEnd,
        note: "This window is approximate. Not a contraceptive tool.",
      },
    },
    stats: {
      cyclesAnalyzed: cycleLengths.length,
      avgCycleLength,
      stdDev: Math.round(stdDev * 10) / 10,
      regularity: stdDev <= 2 ? "regular" : stdDev <= 5 ? "somewhat-variable" : "variable",
    },
    disclaimer:
      "Predictions are based on your logged data and are not medically precise. " +
      "Do not use for contraception or medical decisions.",
  };
}

function buildFallbackPrediction(userId, avgLength, periodLength) {
  const today = new Date();
  const estimatedStart = addDays(today, -14); // Assume mid-cycle
  const currentDayOfCycle = 14;
  const phase = getPhaseForDay(currentDayOfCycle, avgLength, periodLength);

  return {
    currentCycle: {
      startDate: null,
      dayOfCycle: null,
      phase,
      phaseName: getPhaseName(phase),
      cycleLength: avgLength,
    },
    prediction: {
      nextPeriod: {
        estimated: addDays(today, avgLength - 14),
        earliest: null,
        latest: null,
        confidence: 0.35,
        rangeDays: 7,
      },
      ovulation: { estimated: addDays(today, 0), confidence: 0.30 },
      fertileWindow: { start: addDays(today, -5), end: addDays(today, 1), note: "Based on typical 28-day cycle defaults." },
    },
    stats: { cyclesAnalyzed: 0, avgCycleLength: avgLength, stdDev: 0, regularity: "unknown" },
    disclaimer: "No cycle data yet. Log your period to unlock personalized predictions.",
  };
}

// ─── TRIGGER RECALCULATION ────────────────────────────────────────────────────

/**
 * Called whenever user logs a period start or updates cycle data.
 * Creates/updates predicted cycles in DB.
 */
export async function recalculatePredictions(userId) {
  const prediction = await generateCyclePrediction(userId);

  // Remove stale future predictions
  await prisma.cycle.deleteMany({
    where: { userId, isPredicted: true, startDate: { gt: new Date() } },
  });

  // Store next 3 predicted cycles
  if (prediction.prediction.nextPeriod.estimated) {
    const predictedStarts = [
      prediction.prediction.nextPeriod.estimated,
      addDays(prediction.prediction.nextPeriod.estimated, prediction.stats.avgCycleLength),
      addDays(prediction.prediction.nextPeriod.estimated, prediction.stats.avgCycleLength * 2),
    ];

    for (const start of predictedStarts) {
      await prisma.cycle.upsert({
        where: {
          // We can't upsert on a non-unique field combination directly;
          // use findFirst + create/update pattern
          id: `${userId}-pred-${start.toISOString().slice(0, 10)}`,
        },
        update: {
          cycleLength: prediction.stats.avgCycleLength,
          confidenceScore: prediction.prediction.nextPeriod.confidence,
        },
        create: {
          id: `${userId}-pred-${start.toISOString().slice(0, 10)}`,
          userId,
          startDate: start,
          cycleLength: prediction.stats.avgCycleLength,
          isPredicted: true,
          confidenceScore: prediction.prediction.nextPeriod.confidence,
        },
      });
    }
  }

  return prediction;
}
