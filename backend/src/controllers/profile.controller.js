const prisma = require('../utils/prisma');
const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');

const ALLOWED = ['langCode','cycleLength','periodLength','notifPeriod',
                 'notifFertile','notifOvul','notifHealth','name'];

exports.updateSettings = asyncWrapper(async (req, res) => {
  const data = {};
  ALLOWED.forEach(k => { if (req.body[k] !== undefined) data[k] = req.body[k]; });
  const user = await prisma.user.update({
    where: { id: req.user.id }, data,
    select: {
      id:true, name:true, email:true, langCode:true, cycleLength:true,
      periodLength:true, notifPeriod:true, notifFertile:true,
      notifOvul:true, notifHealth:true,
    },
  });
  ok(res, { user });
});

exports.getAddresses = asyncWrapper(async (req, res) => {
  const addresses = await prisma.address.findMany({ where: { userId: req.user.id } });
  ok(res, { addresses });
});

exports.addAddress = asyncWrapper(async (req, res) => {
  const { name, phone, line1, line2, city, state, pincode, isDefault } = req.body;
  if (!name || !phone || !line1 || !city || !state || !pincode)
    return fail(res, 'name, phone, line1, city, state, pincode are required');
  if (isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  }
  const address = await prisma.address.create({
    data: { userId: req.user.id, name, phone, line1, line2, city, state, pincode, isDefault: !!isDefault },
  });
  ok(res, { address }, 'Address added', 201);
});

exports.updateAddress = asyncWrapper(async (req, res) => {
  const addr = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!addr) return fail(res, 'Not found', 404);
  const updated = await prisma.address.update({ where: { id: addr.id }, data: req.body });
  ok(res, { address: updated });
});

exports.deleteAddress = asyncWrapper(async (req, res) => {
  const addr = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!addr) return fail(res, 'Not found', 404);
  await prisma.address.delete({ where: { id: addr.id } });
  ok(res, {}, 'Address deleted');
});
