import { Booking, Slot, getSettings } from '../models/index.js';
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const minutes = (s) => { const [, h, m, ap] = s.match(/^(\d\d):(\d\d) (AM|PM)$/) || []; return ((+h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + +m; };
export const bySlotTime = (a, b) => minutes(a) - minutes(b);
export const passed = (date, slot) => {
  if (date !== today()) return date < today();
  const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }).split(':').map(Number);
  return minutes(slot) <= h * 60 + m;
};
export const keyOf = (b) => ({ temple: b.temple?._id || b.temple, type: b.type, date: b.date, slot: b.slot });

// Atomic: the unique index rejects the upsert when the slot is full or closed.
export async function reserve(key, n, capacity) {
  if (n > capacity) return false;
  try {
    await Slot.updateOne({ ...key, closed: { $ne: true }, booked: { $lte: capacity - n } }, { $inc: { booked: n } }, { upsert: true });
    return true;
  } catch (e) { if (e.code === 11000) return false; throw e; }
}
export const release = (key, n) => Slot.updateOne(key, { $inc: { booked: -n } });

// Run before reads/writes: frees seats of abandoned checkouts and closes past visits.
export async function housekeeping() {
  const { holdMinutes } = await getSettings();
  const old = await Booking.find({ status: 'Pending', updatedAt: { $lt: new Date(Date.now() - holdMinutes * 60e3) } });
  for (const b of old) {
    const done = await Booking.findOneAndUpdate({ _id: b._id, status: 'Pending', updatedAt: b.updatedAt }, { status: 'Cancelled', paymentStatus: 'EXPIRED' });
    if (done) await release(keyOf(done), done.devotees.length);
  }
  await Booking.updateMany({ status: 'Upcoming', date: { $lt: today() } }, { status: 'Completed' });
}
