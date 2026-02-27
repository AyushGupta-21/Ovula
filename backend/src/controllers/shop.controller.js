const prisma = require('../utils/prisma');
const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');

const TEST_KITS = [
  { id:'kit_pcos',    name:'PCOS Panel',            price:249900, icon:'🧬', color:'#9B5DE5',
    tag:'#PCOS',    subtitle:'7 hormones + insulin',
    description:'AMH, Testosterone, LH, FSH, Prolactin, DHEA-S, Fasting Insulin. Results in 48h.' },
  { id:'kit_hpv',     name:'CerviArogya™ HPV DNA',  price:199900, icon:'🔬', color:'#E8245E',
    tag:'#HPV',     subtitle:'HPV 16/18 + 12 HR strains',
    description:'Detects 14 high-risk HPV strains from home. CDSCO approved.' },
  { id:'kit_period',  name:'Period Blood Panel',     price:149900, icon:'🩸', color:'#FF6B9D',
    tag:'#Periods', subtitle:'Iron, B12, D3, thyroid',
    description:'The full panel for heavy periods, fatigue & cycle irregularity.' },
  { id:'kit_fertil',  name:'Fertility Hormone Kit',  price:349900, icon:'💛', color:'#F4A261',
    tag:'#Fertility',subtitle:'AMH + full ovarian reserve',
    description:'Complete fertility baseline: AMH, E2, FSH, LH, AFC scan referral.' },
  { id:'kit_thyroid', name:'Thyroid + Cycle Kit',    price:129900, icon:'🦋', color:'#2EC4B6',
    tag:'#Thyroid', subtitle:'TSH, T3, T4 + Prolactin',
    description:'Thyroid dysfunction affects cycles in 1 in 8 women. Rule it out.' },
];

exports.listKits = asyncWrapper(async (_req, res) => ok(res, { kits: TEST_KITS }));

exports.createOrder = asyncWrapper(async (req, res) => {
  const { kitId, addressId, paymentRef } = req.body;
  const kit = TEST_KITS.find(k => k.id === kitId);
  if (!kit) return fail(res, 'Invalid kit ID');
  const estimatedDate = new Date(Date.now() + 7 * 86400000);
  const order = await prisma.testOrder.create({
    data: {
      userId: req.user.id, kitId, kitName: kit.name, kitPrice: kit.price,
      quantity: 1, addressId: addressId || null,
      paymentRef: paymentRef || null, estimatedDate,
    },
  });
  ok(res, { order }, 'Order placed', 201);
});

exports.getOrders = asyncWrapper(async (req, res) => {
  const orders = await prisma.testOrder.findMany({
    where: { userId: req.user.id }, orderBy: { createdAt: 'desc' },
  });
  ok(res, { orders });
});

exports.getOrder = asyncWrapper(async (req, res) => {
  const order = await prisma.testOrder.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!order) return fail(res, 'Order not found', 404);
  const kit = TEST_KITS.find(k => k.id === order.kitId);
  ok(res, { order: { ...order, kit } });
});

exports.cancelOrder = asyncWrapper(async (req, res) => {
  const order = await prisma.testOrder.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!order) return fail(res, 'Order not found', 404);
  if (order.status !== 'ORDERED') return fail(res, 'Cannot cancel this order');
  const updated = await prisma.testOrder.update({
    where: { id: order.id }, data: { status: 'CANCELLED' },
  });
  ok(res, { order: updated });
});
