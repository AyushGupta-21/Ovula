/**
 * OVULA™ INSIGHT ENGINE — v1.0
 *
 * Analyzes user's DailyLog history to detect:
 *   - Recurring symptom patterns by cycle phase
 *   - Energy / mood correlations
 *   - Cycle regularity observations
 *   - Educational phase-specific content
 *
 * Rules:
 *   - Never diagnose. Never alarm unnecessarily.
 *   - Always explain WHY.
 *   - Always state over how many cycles.
 *   - Always include disclaimers.
 */

import { prisma } from "../utils/prisma.js";
import { getPhaseForDay } from "./cycleEngine.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const addDays = (d, n) => new Date(d.getTime() + n * MS_PER_DAY);
const diffDays = (a, b) => Math.round((b - a) / MS_PER_DAY);

// ─── PATTERN DETECTORS ────────────────────────────────────────────────────────

/**
 * Detects symptoms that appear consistently in specific phases.
 * Returns array of pattern insights.
 */
async function detectSymptomPatterns(userId, logs, cycles, profile) {
  const insights = [];
  const avgLength = profile?.avgCycleLength ?? 28;
  const periodLength = profile?.avgPeriodLength ?? 5;

  if (cycles.length < 2) return insights;

  // Group logs by phase
  const phaseGroups = { menstrual: [], follicular: [], ovulation: [], luteal: [] };

  for (const log of logs) {
    const mostRecentCycleBefore = cycles
      .filter(c => c.startDate <= log.date && !c.isPredicted)
      .sort((a, b) => b.startDate - a.startDate)[0];

    if (!mostRecentCycleBefore) continue;

    const dayOfCycle = diffDays(mostRecentCycleBefore.startDate, log.date) + 1;
    const phase = getPhaseForDay(dayOfCycle, avgLength, periodLength);
    if (phase && phaseGroups[phase]) phaseGroups[phase].push(log);
  }

  // Symptom frequency per phase
  const physicalSymptoms = ["cramps", "bloating", "headache", "acne", "fatigue", "nausea", "tender"];
  const emotions = ["anxious", "irritable", "sad", "foggy"];

  for (const [phase, phaseLogs] of Object.entries(phaseGroups)) {
    if (phaseLogs.length < 3) continue;

    for (const symptom of [...physicalSymptoms, ...emotions]) {
      const withSymptom = phaseLogs.filter(l =>
        [...(l.physicalSymptoms || []), ...(l.emotions || [])]
          .map(s => s.toLowerCase()).includes(symptom.toLowerCase())
      ).length;

      const rate = withSymptom / phaseLogs.length;

      if (rate >= 0.60 && withSymptom >= 3) {
        insights.push({
          type: "PATTERN",
          title: buildSymptomTitle(symptom, phase),
          description: buildSymptomDescription(symptom, phase, rate, phaseLogs.length, cycles.length),
          confidenceLevel: rate >= 0.75 ? "HIGH" : "MODERATE",
          cyclesAnalyzed: cycles.length,
          metadata: { symptom, phase, rate: Math.round(rate * 100), sampleSize: phaseLogs.length },
        });
      }
    }
  }

  return insights;
}

/**
 * Detects energy patterns.
 */
async function detectEnergyPatterns(userId, logs, cycles, profile) {
  const insights = [];
  if (cycles.length < 2 || logs.filter(l => l.energy !== null).length < 10) return insights;

  const avgLength = profile?.avgCycleLength ?? 28;
  const periodLength = profile?.avgPeriodLength ?? 5;

  // Calculate avg energy by phase
  const phaseEnergy = { menstrual: [], follicular: [], ovulation: [], luteal: [] };

  for (const log of logs) {
    if (log.energy === null) continue;
    const mostRecentCycle = cycles
      .filter(c => c.startDate <= log.date && !c.isPredicted)
      .sort((a, b) => b.startDate - a.startDate)[0];

    if (!mostRecentCycle) continue;
    const day = diffDays(mostRecentCycle.startDate, log.date) + 1;
    const phase = getPhaseForDay(day, avgLength, periodLength);
    if (phase && phaseEnergy[phase]) phaseEnergy[phase].push(log.energy);
  }

  const phaseAvgs = {};
  for (const [phase, values] of Object.entries(phaseEnergy)) {
    if (values.length >= 3) {
      phaseAvgs[phase] = values.reduce((s, v) => s + v, 0) / values.length;
    }
  }

  if (phaseAvgs.ovulation && phaseAvgs.luteal) {
    const diff = phaseAvgs.ovulation - phaseAvgs.luteal;
    if (diff >= 1.0) {
      insights.push({
        type: "PATTERN",
        title: "Energy dips in your luteal phase",
        description: `Your logged energy scores are noticeably lower in the luteal phase compared to around ovulation. ` +
          `This shift — driven by rising progesterone — is very common and experienced by many women. ` +
          `Gentle movement, magnesium-rich foods, and prioritising rest can help during these days.`,
        confidenceLevel: diff >= 1.5 ? "HIGH" : "MODERATE",
        cyclesAnalyzed: cycles.length,
        metadata: { phaseAvgs, unit: "energy_score" },
      });
    }
  }

  return insights;
}

/**
 * Cycle regularity insight.
 */
function buildRegularityInsight(stats) {
  if (!stats || stats.cyclesAnalyzed < 3) return null;

  if (stats.regularity === "regular") {
    return {
      type: "PATTERN",
      title: "Your cycle is very regular",
      description: `Over ${stats.cyclesAnalyzed} cycles, your average cycle length is ${stats.avgCycleLength} days ` +
        `with a variation of only ±${stats.stdDev} days. A regular cycle often reflects good hormonal balance. ` +
        `This makes predictions more reliable for you.`,
      confidenceLevel: "HIGH",
      cyclesAnalyzed: stats.cyclesAnalyzed,
      metadata: { regularity: "regular", ...stats },
    };
  }

  if (stats.regularity === "variable") {
    return {
      type: "PATTERN",
      title: "Your cycle length varies",
      description: `Your cycle length varies by about ±${stats.stdDev} days across ${stats.cyclesAnalyzed} tracked cycles. ` +
        `Some variation is completely normal. If this is new for you, or if cycles are under 21 or over 35 days, ` +
        `it may be worth mentioning to a doctor — not cause for alarm, just good information to share.`,
      confidenceLevel: "MODERATE",
      cyclesAnalyzed: stats.cyclesAnalyzed,
      metadata: { regularity: "variable", ...stats },
    };
  }

  return null;
}

// ─── COPY BUILDERS ────────────────────────────────────────────────────────────

const phaseExplanations = {
  menstrual: "During menstruation, prostaglandins are released, which can cause various physical sensations.",
  follicular: "In the follicular phase, estrogen begins rising as your body prepares for ovulation.",
  ovulation: "Around ovulation, estrogen peaks. This is often when energy and mood are at their best.",
  luteal: "In the luteal phase, progesterone rises and estrogen dips, influencing mood, energy, and physical comfort.",
};

function buildSymptomTitle(symptom, phase) {
  const phaseLabels = { menstrual: "your period", follicular: "the follicular phase", ovulation: "ovulation", luteal: "the luteal phase" };
  return `${capitalize(symptom)} often appears around ${phaseLabels[phase]}`;
}

function buildSymptomDescription(symptom, phase, rate, sampleSize, cycleCount) {
  const pct = Math.round(rate * 100);
  const explanation = phaseExplanations[phase];
  return `We've noticed ${symptom} in ${pct}% of your ${capitalize(phase)} phase logs (across ${cycleCount} cycles, ${sampleSize} days). ` +
    `${explanation} This is a common pattern — you're not alone in experiencing this. ` +
    `Recognising it in advance can help you prepare and be kinder to yourself.`;
}

const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1);

// ─── PHASE EDUCATION CARDS ────────────────────────────────────────────────────

const phaseEducation = {
  menstrual: {
    title: "Why rest matters right now",
    description: "During menstruation, your body is doing significant work. Iron levels can dip slightly. " +
      "Gentle movement like walking or yoga tends to feel better than intense exercise. " +
      "This is not a sign of weakness — it is your body's intelligent response.",
  },
  follicular: {
    title: "Your energy is building",
    description: "As estrogen rises through the follicular phase, many women notice improved mood, sharper focus, " +
      "and more social energy. This is a great time for demanding projects, new ideas, or social plans.",
  },
  ovulation: {
    title: "Peak estrogen — peak you",
    description: "Around ovulation, estrogen reaches its highest point. Communication skills, confidence, and physical " +
      "energy often peak too. If you've been putting something off, this might be your window.",
  },
  luteal: {
    title: "Progesterone is doing its thing",
    description: "The luteal phase is when progesterone takes over. You may feel more reflective, inward, or sensitive. " +
      "This isn't PMS — it's biology. Honouring these needs rather than fighting them often helps most.",
  },
};

export function getCurrentPhaseEducation(phase) {
  const content = phaseEducation[phase];
  if (!content) return null;
  return {
    type: "EDUCATION",
    confidenceLevel: "HIGH",
    cyclesAnalyzed: 0,
    ...content,
    metadata: { phase },
  };
}

// ─── MAIN RUNNER ──────────────────────────────────────────────────────────────

export async function generateInsightsForUser(userId, cycleStats = null) {
  const [profile, logs, cycles] = await Promise.all([
    prisma.cycleProfile.findUnique({ where: { userId } }),
    prisma.dailyLog.findMany({
      where: { userId },
      orderBy: { date: "asc" },
      take: 365, // Max 1 year
    }),
    prisma.cycle.findMany({
      where: { userId, isPredicted: false },
      orderBy: { startDate: "asc" },
    }),
  ]);

  if (logs.length < 5) return []; // Not enough data

  const [symptomInsights, energyInsights] = await Promise.all([
    detectSymptomPatterns(userId, logs, cycles, profile),
    detectEnergyPatterns(userId, logs, cycles, profile),
  ]);

  const regularityInsight = cycleStats ? buildRegularityInsight(cycleStats) : null;

  const allInsights = [
    ...symptomInsights,
    ...energyInsights,
    ...(regularityInsight ? [regularityInsight] : []),
  ];

  // Upsert insights (avoid duplicates by title+userId)
  const savedInsights = [];
  for (const insight of allInsights) {
    const existing = await prisma.insight.findFirst({
      where: { userId, title: insight.title, isActive: true },
    });

    if (existing) {
      // Update with latest analysis
      const updated = await prisma.insight.update({
        where: { id: existing.id },
        data: { ...insight, generatedAt: new Date() },
      });
      savedInsights.push(updated);
    } else {
      const created = await prisma.insight.create({
        data: { userId, ...insight },
      });
      savedInsights.push(created);
    }
  }

  return savedInsights;
}
