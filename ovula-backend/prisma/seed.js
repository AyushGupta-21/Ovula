/**
 * Prisma seed file — development only
 * Run: npm run db:seed
 */

import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding development database...");

  const passwordHash = await argon2.hash("Test1234!", {
    type: argon2.argon2id, memoryCost: 65536, timeCost: 3,
  });

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: "demo@ovula.health" },
    update: {},
    create: {
      name: "Priya Demo",
      email: "demo@ovula.health",
      passwordHash,
      timezone: "Asia/Kolkata",
      locale: "en-IN",
      cycleProfile: {
        create: {
          avgCycleLength: 28,
          avgPeriodLength: 5,
          fertilityIntent: "TRACKING_ONLY",
        },
      },
    },
  });

  console.log(`Created user: ${user.email} (id: ${user.id})`);

  // Seed 3 months of cycles
  const today = new Date();
  const cycleStarts = [
    new Date(today.getTime() - 28 * 2 * 24 * 60 * 60 * 1000), // ~56 days ago
    new Date(today.getTime() - 28 * 24 * 60 * 60 * 1000),     // ~28 days ago
    new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),      // 6 days ago (current cycle)
  ];

  for (const start of cycleStarts) {
    start.setHours(0, 0, 0, 0);
    await prisma.cycle.upsert({
      where: { id: `seed-${user.id}-${start.toISOString().slice(0, 10)}` },
      update: {},
      create: {
        id: `seed-${user.id}-${start.toISOString().slice(0, 10)}`,
        userId: user.id,
        startDate: start,
        isPredicted: false,
        confidenceScore: 1.0,
      },
    });
  }

  // Seed daily logs for current cycle
  const symptoms = [
    { energy: 2, pain: 3, flow: "HEAVY", emotions: ["tired", "irritable"], physicalSymptoms: ["cramps", "bloating"] },
    { energy: 2, pain: 2, flow: "MODERATE", emotions: ["calm"], physicalSymptoms: ["cramps"] },
    { energy: 3, pain: 1, flow: "LIGHT", emotions: ["calm"], physicalSymptoms: ["bloating"] },
    { energy: 3, pain: 1, flow: "LIGHT", emotions: ["focused"], physicalSymptoms: [] },
    { energy: 4, pain: 1, flow: "SPOTTING", emotions: ["happy"], physicalSymptoms: [] },
    { energy: 4, pain: 1, flow: "NONE", emotions: ["happy", "focused"], physicalSymptoms: [] },
  ];

  const currentStart = cycleStarts[cycleStarts.length - 1];
  for (let i = 0; i < symptoms.length; i++) {
    const date = new Date(currentStart.getTime() + i * 24 * 60 * 60 * 1000);
    date.setHours(0, 0, 0, 0);
    if (date > today) break;

    await prisma.dailyLog.upsert({
      where: { userId_date: { userId: user.id, date } },
      update: {},
      create: { userId: user.id, date, ...symptoms[i] },
    });
  }

  // Seed a diagnostic test
  await prisma.diagnosticTest.create({
    data: {
      userId: user.id,
      testType: "HORMONE_PANEL",
      status: "RESULTS_READY",
      labName: "Sheknowmics Lab Partners",
      orderedAt: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000),
      resultsAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      resultSummary: "Your AMH is within a healthy range for your age. FSH and LH suggest normal ovarian function. No concerning markers detected.",
      rawMarkers: { FSH: 7.2, LH: 6.1, AMH: 2.8, E2: 45, Progesterone: 0.8 },
    },
  });

  console.log("✅ Seed complete! Demo credentials: demo@ovula.health / Test1234!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
