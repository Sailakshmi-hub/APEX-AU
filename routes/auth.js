import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { User, getSettings } from '../models/index.js';
import { auth } from '../middleware/auth.js';
const r = Router();
const limit = rateLimit({ windowMs: 15 * 60e3, limit: 50 });
const cookie = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' };
const send = (res, u) => res.cookie('token', jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '1d' }), { ...cookie, maxAge: 864e5 }).json(u);
const bad = (res, error, code = 400) => res.status(code).json({ error });

r.post('/register', limit, async (req, res) => {
  const { name = '', email = '', password = '', phone = '', organization = '', role } = req.body;
  if (String(name).trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email) || String(password).length < 6) return bad(res, 'Enter a valid name, email and password (6+ characters).');
  const organizer = role === 'organizer'; // admin can never be self-registered
  if (organizer && !(await getSettings()).organizerSignup) return bad(res, 'Organizer registration is currently closed.', 403);
  if (organizer && String(organization).trim().length < 2) return bad(res, 'Enter your organization name.');
  if (await User.exists({ email: String(email).toLowerCase() })) return bad(res, 'This email is already registered. Please log in.', 409);
  send(res, await User.create({ name, email, phone, organization, password: await bcrypt.hash(String(password), 12), role: organizer ? 'organizer' : 'devotee', approved: !organizer }));
});
r.post('/login', limit, async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!u || !(await bcrypt.compare(String(req.body.password), u.password))) return bad(res, 'Invalid email or password.', 401);
  if (!u.active) return bad(res, 'Your account has been deactivated. Contact support.', 403);
  send(res, u);
});
r.post('/logout', (req, res) => res.clearCookie('token', cookie).json({}));
r.get('/me', auth(), (req, res) => res.json(req.user));
r.put('/me', auth(), async (req, res) => {
  const { name = '', phone = '', organization = '' } = req.body;
  if (String(name).trim().length < 2) return bad(res, 'Enter your full name.');
  if (phone && !/^\+?[\d\s-]{7,15}$/.test(phone)) return bad(res, 'Enter a valid phone number.');
  Object.assign(req.user, { name, phone, organization });
  res.json(await req.user.save());
});
r.put('/password', auth(), limit, async (req, res) => {
  const { current = '', password = '' } = req.body;
  if (!(await bcrypt.compare(String(current), req.user.password))) return bad(res, 'Current password is incorrect.');
  if (String(password).length < 6) return bad(res, 'New password must be at least 6 characters.');
  req.user.password = await bcrypt.hash(String(password), 12);
  await req.user.save();
  res.json({});
});
export default r;
