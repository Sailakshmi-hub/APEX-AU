import { Router } from 'express';
import { randomUUID } from 'crypto';
import { Booking, Slot, Temple, getSettings } from '../models/index.js';
import { auth } from '../middleware/auth.js';
import { today, addDays, passed, keyOf, reserve, release, housekeeping } from '../lib/booking.js';
import { publicFilter } from './temples.js';
const r = Router();
const bad = (res, error, code = 400) => res.status(code).json({ error });
const full = (q) => q.populate('temple').populate('user', 'name email phone');
const scope = async (user) => (user.role === 'admin' ? {} : user.role === 'devotee' ? { user: user._id } : { temple: { $in: await Temple.find({ organizer: user._id }).distinct('_id') } });
const one = async (req) => Booking.findOne({ $and: [{ _id: req.params.id }, await scope(req.user)] });
r.use(async (req, res, next) => { await housekeeping(); next(); });

r.get('/', auth('devotee'), async (req, res) => res.json(await full(Booking.find({ user: req.user._id })).sort('-createdAt')));
r.get('/manage', auth('organizer', 'admin'), async (req, res) => res.json(await full(Booking.find(await scope(req.user))).sort('-createdAt')));
r.get('/:id', auth('devotee', 'organizer', 'admin'), async (req, res) => {
  const b = await one(req);
  return b ? res.json(await b.populate([{ path: 'temple' }, { path: 'user', select: 'name email phone' }])) : bad(res, 'Booking not found.', 404);
});

// Creates a booking, or edits the caller's unpaid one when replaceId is given.
r.post('/', auth('devotee'), async (req, res) => {
  const { templeId, type, date, slot, devotees, replaceId } = req.body;
  const cfg = await getSettings();
  const t = await Temple.findOne({ ...(await publicFilter()), _id: String(templeId) });
  const ty = t?.types.find((x) => x.name === type && x.active);
  const n = Array.isArray(devotees) ? devotees.length : 0;
  if (!ty || !t.slots.includes(slot) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today() || date > addDays(today(), cfg.windowDays)
    || n < 1 || n > cfg.maxDevotees || !devotees.every((d) => String(d?.name || '').trim().length > 1 && +d.age > 0 && +d.age < 121)) return bad(res, 'Invalid booking details.');
  if (passed(date, slot)) return bad(res, 'This slot has passed.');
  const old = replaceId ? await Booking.findOne({ _id: replaceId, user: req.user._id, status: 'Pending' }) : null;
  if (replaceId && !old) return bad(res, 'That booking can no longer be edited.', 409);
  const key = { temple: t._id, type, date, slot };
  if (await Booking.exists({ ...key, user: req.user._id, status: { $ne: 'Cancelled' }, ...(old && { _id: { $ne: old._id } }) })) return bad(res, 'You already have a booking for this slot.', 409);
  const override = await Slot.findOne(key);
  const capacity = override?.capacity ?? ty.capacity;
  const same = !!old && old.temple === t._id && old.type === type && old.date === date && old.slot === slot;
  const extra = same ? n - old.devotees.length : n;
  if (extra > 0 && !(await reserve(key, extra, capacity))) return bad(res, 'Not enough seats left. Pick another slot.', 409);
  const subtotal = ty.price * n, service = Math.round((subtotal * cfg.serviceRate) / 100), total = subtotal + service;
  const fields = { ...key, devotees: devotees.map((d) => ({ name: String(d.name).trim(), age: +d.age })), subtotal, service, total, status: total ? 'Pending' : 'Upcoming', paymentStatus: total ? 'PENDING' : 'FREE' };
  let b;
  try {
    b = old ? await Booking.findOneAndUpdate({ _id: old._id, status: 'Pending' }, fields, { new: true }) : await Booking.create({ ...fields, user: req.user._id });
  } catch (e) { if (extra > 0) await release(key, extra); throw e; }
  if (!b) { if (extra > 0) await release(key, extra); return bad(res, 'That booking can no longer be edited.', 409); }
  if (old && !same) await release(keyOf(old), old.devotees.length);
  if (same && extra < 0) await release(key, -extra);
  res.status(old ? 200 : 201).json(b);
});

// SIMULATED payment: no gateway is contacted and no money moves.
r.post('/:id/pay', auth('devotee'), async (req, res) => {
  const { outcome, method } = req.body;
  if (!['success', 'failed', 'cancelled'].includes(outcome)) return bad(res, 'Invalid payment request.');
  const b = await one(req);
  if (!b || b.status !== 'Pending') return bad(res, 'This booking is not awaiting payment. It may have expired.', 409);
  if (passed(b.date, b.slot)) return bad(res, 'This slot has passed.', 409);
  const status = { success: 'SUCCESS', failed: 'FAILED', cancelled: 'CANCELLED' }[outcome];
  const ok = outcome === 'success';
  const payment = { status, method: String(method || '').slice(0, 60), amount: b.total, at: new Date(), txnId: ok ? 'SIM-' + randomUUID().slice(0, 12).toUpperCase() : '', reason: ok ? '' : outcome === 'failed' ? 'Simulated: the bank declined this transaction.' : 'You cancelled the payment.' };
  const updated = await Booking.findOneAndUpdate({ _id: b._id, status: 'Pending' }, { $push: { payments: payment }, paymentStatus: ok ? 'PAID' : status, status: ok ? 'Upcoming' : 'Pending' }, { new: true });
  return updated ? res.json(updated) : bad(res, 'This booking is not awaiting payment.', 409);
});

r.post('/:id/cancel', auth('devotee', 'organizer', 'admin'), async (req, res) => {
  const b = await one(req);
  if (!b || !['Pending', 'Upcoming'].includes(b.status) || b.date < today()) return bad(res, 'This booking cannot be cancelled.', 409);
  const paid = b.paymentStatus === 'PAID';
  const updated = await Booking.findOneAndUpdate({ _id: b._id, status: b.status, paymentStatus: b.paymentStatus },
    { status: 'Cancelled', ...(paid && { paymentStatus: 'REFUNDED', $push: { payments: { status: 'REFUNDED', method: 'Simulated refund', amount: b.total, at: new Date() } } }) }, { new: true });
  if (!updated) return bad(res, 'The booking changed. Refresh and try again.', 409);
  await release(keyOf(b), b.devotees.length);
  res.json(updated);
});

// Entrance check-in: marks a confirmed visit as completed.
r.post('/:id/complete', auth('organizer', 'admin'), async (req, res) => {
  const b = await one(req);
  if (!b || b.status !== 'Upcoming' || b.date > today()) return bad(res, 'Only a confirmed booking for today can be checked in.', 409);
  b.status = 'Completed';
  res.json(await b.save());
});
export default r;
