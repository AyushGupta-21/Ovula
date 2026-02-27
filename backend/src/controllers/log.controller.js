const prisma = require('../utils/prisma');
const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');

exports.getAll = asyncWrapper(async (req, res) => {
  const { from, to } = req.query;
  const where = { userId: req.user.id };
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = new Date(from);
    if (to)   where.date.lte = new Date(to);
  }
  const logs = await prisma.dailyLog.findMany({ where, orderBy: { date: 'desc' } });
  ok(res, { logs });
});

exports.getOne = asyncWrapper(async (req, res) => {
  const log = await prisma.dailyLog.findUnique({
    where: { userId_date: { userId: req.user.id, date: new Date(req.params.date) } },
  });
  ok(res, { log: log ?? null });
});

exports.upsert = asyncWrapper(async (req, res) => {
  const { date, flow = 0, mood = 0, symptoms = [], note = '' } = req.body;
  if (!date) return fail(res, 'date is required');
  const log = await prisma.dailyLog.upsert({
    where: { userId_date: { userId: req.user.id, date: new Date(date) } },
    update: { flow: Number(flow), mood: Number(mood), symptoms, note },
    create: { userId: req.user.id, date: new Date(date), flow: Number(flow), mood: Number(mood), symptoms, note },
  });
  ok(res, { log });
});

exports.remove = asyncWrapper(async (req, res) => {
  await prisma.dailyLog.deleteMany({
    where: { userId: req.user.id, date: new Date(req.params.date) },
  });
  ok(res, {}, 'Log deleted');
});
