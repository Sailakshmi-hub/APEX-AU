import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import auth from './routes/auth.js';
import temples from './routes/temples.js';
import bookings from './routes/bookings.js';
import admin from './routes/admin.js';
import { User, Temple, Slot, Booking } from './models/index.js';
if (!process.env.JWT_SECRET || !process.env.MONGO_URI) throw new Error('Set MONGO_URI and JWT_SECRET in server/.env');
const app = express();
app.use(express.json({ limit: '100kb' }), cookieParser());
app.use((req, res, next) => { req.body ??= {}; next(); });
app.use('/api/auth', auth); app.use('/api/temples', temples); app.use('/api/bookings', bookings); app.use('/api', admin);
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'That record already exists.' });
  const bad = ['ValidationError', 'CastError'].includes(err.name) || err.status === 400;
  if (!bad) console.error(err);
  res.status(bad ? 400 : 500).json({ error: bad ? 'Invalid request.' : 'Server error.' });
});
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.init(), Slot.init(), Booking.init()]);
// One-time upgrade of records created by the previous version (no-op afterwards).
await Temple.updateMany({ status: { $exists: false }, organizer: { $exists: true }, active: false }, { status: 'pending', active: true });
await Temple.updateMany({ status: { $exists: false } }, { status: 'approved' });
app.listen(process.env.PORT || 5000, () => console.log(`API running on http://localhost:${process.env.PORT || 5000}`));
