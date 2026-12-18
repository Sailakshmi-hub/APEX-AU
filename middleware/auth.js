import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
// auth() = any signed-in user. auth('role') = that role only; organizers must also be approved.
export const auth = (...roles) => async (req, res, next) => {
  let id;
  try { id = jwt.verify(req.cookies.token, process.env.JWT_SECRET).id; } catch { return res.status(401).json({ error: 'Please log in.' }); }
  req.user = await User.findById(id);
  if (!req.user?.active) return res.status(401).json({ error: 'Account unavailable.' });
  if (roles.length) {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Access denied.' });
    if (req.user.role === 'organizer' && !req.user.approved) return res.status(403).json({ error: 'Awaiting admin approval.' });
  }
  next();
};
