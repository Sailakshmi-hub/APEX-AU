import { Router } from 'express';
import { User, Temple, Booking, Setting, getSettings } from '../models/index.js';
import { auth } from '../middleware/auth.js';
import { today, addDays, housekeeping } from '../lib/booking.js';
const r = Router();
const bad = (res, error, code = 400) => res.status(code).json({ error });
const admin = auth('admin');

r.get('/settings', async (req, res) => res.json(await getSettings()));
r.put('/settings', admin, async (req, res) => {
  const keys = ['serviceRate', 'maxDevotees', 'windowDays', 'holdMinutes', 'supportEmail', 'organizerSignup'];
  await getSettings();
  res.json(await Setting.findByIdAndUpdate('platform', Object.fromEntries(keys.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]])), { new: true, runValidators: true }));
});

r.get('/users', admin, async (req, res) => {
  const users = await User.find({ role: req.query.role === 'organizer' ? 'organizer' : 'devotee' }).sort('-createdAt');
  const [b, t] = await Promise.all([Booking.aggregate([{ $group: { _id: '$user', n: { $sum: 1 } } }]), Temple.aggregate([{ $group: { _id: '$organizer', n: { $sum: 1 } } }])]);
  const count = (list, id) => list.find((x) => String(x._id) === id)?.n || 0;
  res.json(users.map((u) => ({ ...u.toJSON(), bookings: count(b, u.id), temples: count(t, u.id) })));
});
r.put('/users/:id', admin, async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: { $ne: 'admin' } });
  if (!u) return bad(res, 'User not found.', 404);
  const { active, approval } = req.body;
  if (typeof active === 'boolean') u.active = active;
  if (u.role === 'organizer' && ['approve', 'reject'].includes(approval)) { u.approved = approval === 'approve'; u.rejected = approval === 'reject'; }
  res.json(await u.save());
});

r.get('/payments', admin, async (req, res) => {
  await housekeeping();
  const list = await Booking.find({ 'payments.0': { $exists: true } }).populate('temple', 'name').populate('user', 'name email');
  res.json(list.flatMap((b) => b.payments.map((p) => ({ id: p.id, code: b.code || b.id, devotee: b.user?.name || '—', temple: b.temple?.name || '—', status: p.status, method: p.method, amount: p.amount, txnId: p.txnId, at: p.at }))).sort((a, c) => c.at - a.at));
});

// Dashboard and report figures, computed from the database. Organizers see only their own temples.
r.get('/stats', auth('organizer', 'admin'), async (req, res) => {
  await housekeeping();
  const isAdmin = req.user.role === 'admin';
  const temples = await Temple.find(isAdmin ? {} : { organizer: req.user._id });
  const bookings = await Booking.find(isAdmin ? {} : { temple: { $in: temples.map((t) => t._id) } }).lean();
  const now = today(), ist = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const group = (list, fn) => Object.entries(list.reduce((m, x) => { const k = fn(x); m[k] = (m[k] || 0) + 1; return m; }, {})).map(([label, value]) => ({ label, value }));
  const days = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6));
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(now.slice(0, 7) + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 5 + i); return d.toISOString().slice(0, 7); });
  const month = (m) => new Date(m + '-01T00:00:00Z').toLocaleString('en-IN', { month: 'short', timeZone: 'UTC' });
  const monthly = (list) => months.map((m) => ({ label: month(m), value: list.filter((x) => x.createdAt && ist(x.createdAt).startsWith(m)).length }));
  const live = bookings.filter((b) => b.status !== 'Cancelled');
  const paid = bookings.filter((b) => b.paymentStatus === 'PAID');
  const name = (id) => temples.find((t) => t._id === id)?.name || 'Removed temple';
  const out = {
    temples: temples.length, activeTemples: temples.filter((t) => t.active && t.status === 'approved').length, pendingTemples: temples.filter((t) => t.status === 'pending').length,
    bookings: bookings.length, todayVisits: live.filter((b) => b.date === now).length, upcoming: bookings.filter((b) => b.status === 'Upcoming').length,
    visitors: live.reduce((a, b) => a + b.devotees.length, 0), revenue: paid.reduce((a, b) => a + b.total, 0),
    daily: days.map((d) => ({ label: d.slice(8) + '/' + d.slice(5, 7), value: bookings.filter((b) => ist(b.createdAt) === d).length })),
    monthly: monthly(bookings), byStatus: group(bookings, (b) => b.status), byType: group(live, (b) => b.type),
    byTemple: temples.map((t) => ({ label: t.name, value: live.filter((b) => b.temple === t._id).length, revenue: paid.filter((b) => b.temple === t._id).reduce((a, b) => a + b.total, 0) })),
    recent: [...bookings].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8).map((b) => ({ id: String(b._id), code: b.code || String(b._id), temple: name(b.temple), date: b.date, slot: b.slot, status: b.status, total: b.total })),
  };
  if (isAdmin) {
    const users = await User.find({ role: { $ne: 'admin' } }).select('role approved rejected createdAt').lean();
    const d = users.filter((u) => u.role === 'devotee'), o = users.filter((u) => u.role === 'organizer');
    Object.assign(out, { devotees: d.length, organizers: o.length, pendingOrganizers: o.filter((u) => !u.approved && !u.rejected).length, devoteeTrend: monthly(d), organizerTrend: monthly(o) });
  }
  res.json(out);
});
export default r;
