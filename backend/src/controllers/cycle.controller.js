const prisma = require('../utils/prisma');
const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');

exports.getAll = asyncWrapper(async (req, res) => {
  const cycles = await prisma.cycleEntry.findMany({
    where: { userId: req.user.id },
    orderBy: { startDate: 'desc' },
  });
  ok(res, { cycles });
});

exports.create = asyncWrapper(async (req, res) => {
  const { startDate, periodDays = 5, notes } = req.body;
  if (!startDate) return fail(res, 'startDate is required');
  const start = new Date(startDate);
  if (isNaN(start)) return fail(res, 'Invalid startDate');

  // Auto-compute cycleLength from the previous entry
  const prev = await prisma.cycleEntry.findFirst({
    where: { userId: req.user.id },
    orderBy: { startDate: 'desc' },
  });

  let cycleLength = null;
  if (prev) {
    const diff = Math.round((start - prev.startDate) / 86400000);
    if (diff >= 15 && diff <= 60) {
      cycleLength = diff;
      await prisma.cycleEntry.update({
        where: { id: prev.id },
        data: { cycleLength: diff, endDate: new Date(start.getTime() - 86400000) },
      });
    }
  }

  const entry = await prisma.cycleEntry.create({
    data: { userId: req.user.id, startDate: start, periodDays: Number(periodDays), notes, cycleLength },
  });
  ok(res, { entry }, 'Cycle entry created', 201);
});

exports.update = asyncWrapper(async (req, res) => {
  const entry = await prisma.cycleEntry.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!entry) return fail(res, 'Not found', 404);
  const { startDate, periodDays, notes } = req.body;
  const updated = await prisma.cycleEntry.update({
    where: { id: entry.id },
    data: {
      ...(startDate  && { startDate: new Date(startDate) }),
      ...(periodDays && { periodDays: Number(periodDays) }),
      ...(notes !== undefined && { notes }),
    },
  });
  ok(res, { entry: updated });
});

exports.remove = asyncWrapper(async (req, res) => {
  const entry = await prisma.cycleEntry.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!entry) return fail(res, 'Not found', 404);
  await prisma.cycleEntry.delete({ where: { id: entry.id } });
  ok(res, {}, 'Deleted');
});
