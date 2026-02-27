const prisma = require('../utils/prisma');
const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');

const DOCTORS = [
  { id:'doc_1', name:'Dr. Subidita Chatterjee', specialty:'Gynaecology & Obstetrics',
    exp:'14 yrs', rating:4.9, reviews:312, fee:80000, avatar:'👩‍⚕️',
    langs:['Hindi','English','Bengali'], modes:['VIDEO','IN_CLINIC'],
    badge:'Top Rated', city:'Gurugram' },
  { id:'doc_2', name:'Dr. Priya Ramachandran', specialty:'Reproductive Endocrinology',
    exp:'11 yrs', rating:4.8, reviews:248, fee:100000, avatar:'👩‍⚕️',
    langs:['Tamil','English'], modes:['VIDEO'],
    badge:'Fertility Specialist', city:'Chennai' },
  { id:'doc_3', name:'Dr. Anjali Mehta', specialty:'PCOS & Metabolic Health',
    exp:'9 yrs', rating:4.7, reviews:189, fee:75000, avatar:'👩‍⚕️',
    langs:['Hindi','English','Gujarati'], modes:['VIDEO','IN_CLINIC'],
    badge:'PCOS Expert', city:'Ahmedabad' },
  { id:'doc_4', name:'Dr. Lakshmi Nair', specialty:'Sexual & Reproductive Health',
    exp:'16 yrs', rating:4.9, reviews:421, fee:90000, avatar:'👩‍⚕️',
    langs:['Malayalam','English'], modes:['VIDEO'],
    badge:'Senior Consultant', city:'Kochi' },
  { id:'doc_5', name:'Dr. Meera Krishnan', specialty:'Menopause & Hormonal Health',
    exp:'18 yrs', rating:4.8, reviews:376, fee:95000, avatar:'👩‍⚕️',
    langs:['Tamil','English','Telugu'], modes:['VIDEO','IN_CLINIC'],
    badge:'Menopause Specialist', city:'Bengaluru' },
];

const TIME_SLOTS = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM',
                    '2:00 PM','2:30 PM','3:00 PM','4:00 PM','5:00 PM','5:30 PM'];

exports.listDoctors = asyncWrapper(async (req, res) => {
  const { q, specialty } = req.query;
  let docs = DOCTORS;
  if (q) {
    const lq = q.toLowerCase();
    docs = docs.filter(d => d.name.toLowerCase().includes(lq) || d.specialty.toLowerCase().includes(lq));
  }
  if (specialty && specialty !== 'All')
    docs = docs.filter(d => d.specialty === specialty);
  ok(res, { doctors: docs });
});

exports.getSlots = asyncWrapper(async (req, res) => {
  const { date } = req.query;
  if (!date) return fail(res, 'date query param required');
  const booked = await prisma.appointment.findMany({
    where: { doctorId: req.params.id, date: new Date(date), status: { not: 'CANCELLED' } },
    select: { slot: true },
  });
  const bookedSlots = new Set(booked.map(b => b.slot));
  ok(res, { slots: TIME_SLOTS.filter(s => !bookedSlots.has(s)) });
});

exports.book = asyncWrapper(async (req, res) => {
  const { doctorId, date, slot, mode = 'VIDEO', notes } = req.body;
  if (!doctorId || !date || !slot) return fail(res, 'doctorId, date, and slot are required');
  const doc = DOCTORS.find(d => d.id === doctorId);
  if (!doc) return fail(res, 'Doctor not found', 404);

  const conflict = await prisma.appointment.findFirst({
    where: { doctorId, date: new Date(date), slot, status: { not: 'CANCELLED' } },
  });
  if (conflict) return fail(res, 'Slot no longer available. Please choose another.', 409);

  const appt = await prisma.appointment.create({
    data: {
      userId: req.user.id, doctorId, doctorName: doc.name, specialty: doc.specialty,
      mode, date: new Date(date), slot, notes: notes || null, fee: doc.fee,
    },
  });
  ok(res, { appointment: appt }, 'Appointment confirmed', 201);
});

exports.getAppointments = asyncWrapper(async (req, res) => {
  const appointments = await prisma.appointment.findMany({
    where: { userId: req.user.id }, orderBy: { date: 'desc' },
  });
  ok(res, { appointments });
});

exports.cancel = asyncWrapper(async (req, res) => {
  const appt = await prisma.appointment.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!appt) return fail(res, 'Not found', 404);
  if (appt.status === 'CANCELLED') return fail(res, 'Already cancelled');
  const updated = await prisma.appointment.update({
    where: { id: appt.id }, data: { status: 'CANCELLED' },
  });
  ok(res, { appointment: updated });
});
