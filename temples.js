import { Router } from 'express';
import { randomUUID } from 'crypto';
import { Temple, User, Slot, Booking } from '../models/index.js';
import { auth } from '../middleware/auth.js';
import { today, passed, bySlotTime } from '../lib/booking.js';
const r = Router();
const staff = auth('organizer', 'admin');
const bad = (res, error, code = 400) => res.status(code).json({ error });
const own = (req) => ({ _id: req.params.id, ...(req.user.role === 'organizer' && { organizer: req.user._id }) });
export const publicFilter = async () => ({ status: 'approved', active: true, organizer: { $nin: await User.find({ role: 'organizer', $or: [{ active: false }, { approved: false }] }).distinct('_id') } });

// Validates and whitelists temple input. Returns { data } or { error }.
function clean(body, partial) {
  const data = {};
  for (const k of ['name', 'city', 'state', 'img', 'desc', 'timings']) if (body[k] !== undefined) data[k] = String(body[k]).trim();
  for (const k of ['name', 'city', 'state']) if ((!partial || k in data) && !data[k]) return { error: `Temple ${k} is required.` };
  if (data.img && !/^(https?:\/\/|\/)/.test(data.img)) return { error: 'Image must be an http(s) URL or a path such as /images/name.jpg.' };
  if (body.tips !== undefined) data.tips = [].concat(body.tips).map((x) => String(x).trim()).filter(Boolean);
  if (body.slots !== undefined) {
    const s = [...new Set([].concat(body.slots))];
    if (!s.length || s.some((x) => !/^(0[1-9]|1[0-2]):[0-5]\d (AM|PM)$/.test(x))) return { error: 'Add at least one time slot in the form 06:00 AM.' };
    data.slots = s.sort(bySlotTime);
  }
  if (!partial || body.types !== undefined) {
    const t = [].concat(body.types || []).map((x) => ({ name: String(x?.name || '').trim(), price: Number(x?.price), capacity: Number(x?.capacity), active: x?.active !== false }));
    if (!t.length || t.some((x) => !x.name || !(x.price >= 0) || !Number.isInteger(x.capacity) || x.capacity < 1)) return { error: 'Each darshan type needs a name, a price of 0 or more and a whole-number capacity of 1 or more.' };
    if (new Set(t.map((x) => x.name.toLowerCase())).size !== t.length) return { error: 'Darshan type names must be unique.' };
    data.types = t;
  }
  return { data };
}

r.get('/', async (req, res) => res.json(await Temple.find(await publicFilter()).sort('name')));
r.get('/manage', staff, async (req, res) => res.json(await Temple.find(req.user.role === 'admin' ? {} : { organizer: req.user._id }).populate('organizer', 'name email organization').sort('-createdAt')));
r.get('/:id', async (req, res) => {
  const t = await Temple.findOne({ ...(await publicFilter()), _id: req.params.id });
  return t ? res.json(t) : bad(res, 'Temple not found.', 404);
});
r.get('/:id/availability', async (req, res) => {
  const t = await Temple.findOne({ ...(await publicFilter()), _id: req.params.id });
  const type = String(req.query.type), date = String(req.query.date);
  const ty = t?.types.find((x) => x.name === type && x.active);
  if (!ty || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return bad(res, 'Temple, darshan type or date is invalid.');
  const docs = await Slot.find({ temple: t._id, type, date });
  res.json(t.slots.map((slot) => {
    const d = docs.find((x) => x.slot === slot), capacity = d?.capacity ?? ty.capacity;
    return { slot, capacity, booked: d?.booked || 0, remaining: Math.max(0, capacity - (d?.booked || 0)), closed: !!d?.closed, passed: passed(date, slot) };
  }));
});
// Organizer/admin: close a slot or change its capacity for one date.
r.put('/:id/availability', staff, async (req, res) => {
  const t = await Temple.findOne(own(req));
  if (!t) return bad(res, 'Temple not found.', 404);
  const { type, date, slot, closed, capacity } = req.body;
  if (!t.types.some((x) => x.name === type) || !t.slots.includes(slot) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today()) return bad(res, 'Choose a valid type, slot and a date from today onwards.');
  if (!Number.isInteger(capacity) || capacity < 0) return bad(res, 'Capacity must be a whole number of 0 or more.');
  await Slot.updateOne({ temple: t._id, type, date, slot }, { $set: { closed: !!closed, capacity }, $setOnInsert: { booked: 0 } }, { upsert: true });
  res.json({});
});
r.post('/', auth('organizer'), async (req, res) => {
  const { data, error } = clean(req.body);
  if (error) return bad(res, error);
  res.status(201).json(await Temple.create({ ...data, _id: randomUUID(), organizer: req.user._id, status: 'pending' }));
});
r.put('/:id', staff, async (req, res) => {
  const t = await Temple.findOne(own(req));
  if (!t) return bad(res, 'Temple not found.', 404);
  const { data, error } = clean(req.body, true);
  if (error) return bad(res, error);
  Object.assign(t, data);
  if (req.body.active !== undefined) t.active = !!req.body.active;
  if (req.user.role === 'admin' && req.body.status !== undefined) t.status = req.body.status;
  if (req.user.role === 'organizer' && t.status === 'rejected') t.status = 'pending'; // resubmitted
  res.json(await t.save());
});
// Removes a temple with no bookings; otherwise deactivates it so booking history survives.
r.delete('/:id', staff, async (req, res) => {
  const t = await Temple.findOne(own(req));
  if (!t) return bad(res, 'Temple not found.', 404);
  if (await Booking.exists({ temple: t._id })) { t.active = false; await t.save(); return res.json({ deactivated: true }); }
  await Slot.deleteMany({ temple: t._id });
  await t.deleteOne();
  res.json({ deleted: true });
});
export default r;
