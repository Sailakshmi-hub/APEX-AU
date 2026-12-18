import mongoose from 'mongoose';
import { randomInt } from 'crypto';
const { Schema, model } = mongoose;
const opt = { timestamps: true, toJSON: { virtuals: true, transform: (_, o) => { delete o.password; delete o.__v; return o; } } };
export const DEFAULT_SLOTS = ['06:00 AM', '08:00 AM', '10:00 AM', '12:00 PM', '04:00 PM', '06:00 PM'];

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true }, email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: String, organization: String, password: { type: String, required: true },
  role: { type: String, enum: ['devotee', 'organizer', 'admin'], default: 'devotee' },
  approved: { type: Boolean, default: true }, rejected: { type: Boolean, default: false }, active: { type: Boolean, default: true },
}, opt));

export const Temple = model('Temple', new Schema({
  _id: String, organizer: { type: Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true, trim: true }, city: String, state: String, img: String, desc: String, timings: String,
  tips: [String], slots: { type: [String], default: () => [...DEFAULT_SLOTS] },
  types: [{ name: String, price: { type: Number, min: 0 }, capacity: { type: Number, default: 50, min: 1 }, active: { type: Boolean, default: true } }],
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  active: { type: Boolean, default: true },
}, opt));

// Seat counter per temple/type/date/time, plus the organizer's per-date override (capacity, closed).
const slot = new Schema({ temple: String, type: String, date: String, slot: String, booked: Number, capacity: Number, closed: Boolean });
slot.index({ temple: 1, type: 1, date: 1, slot: 1 }, { unique: true });
export const Slot = model('Slot', slot);

export const Booking = model('Booking', new Schema({
  code: { type: String, unique: true, sparse: true, default: () => 'DE' + randomInt(1e8, 1e9) },
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true }, temple: { type: String, ref: 'Temple', index: true },
  type: String, date: String, slot: String, devotees: [{ name: String, age: Number }],
  subtotal: Number, service: Number, total: Number, status: String, paymentStatus: String,
  payments: [{ status: String, txnId: String, method: String, amount: Number, at: Date, reason: String }],
}, opt));

export const Setting = model('Setting', new Schema({
  _id: String,
  serviceRate: { type: Number, default: 2, min: 0, max: 25 },
  maxDevotees: { type: Number, default: 6, min: 1, max: 20 },
  windowDays: { type: Number, default: 90, min: 1, max: 365 },
  holdMinutes: { type: Number, default: 30, min: 5, max: 1440 },
  supportEmail: { type: String, default: '' },
  organizerSignup: { type: Boolean, default: true },
}, opt));
export const getSettings = () => Setting.findByIdAndUpdate('platform', {}, { upsert: true, new: true, setDefaultsOnInsert: true });
