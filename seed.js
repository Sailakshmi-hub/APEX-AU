// npm run seed                -> creates the admin account from .env
// npm run seed -- --temples   -> also imports the six temples of the original site (skips existing ones)
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import { User, Temple } from './models/index.js';
await mongoose.connect(process.env.MONGO_URI);
const { ADMIN_EMAIL, ADMIN_PASSWORD: pw } = process.env;
const email = ADMIN_EMAIL?.toLowerCase();
if (!email || !pw || pw.length < 8) console.log('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env to create the admin.');
else if (await User.exists({ email })) console.log(`${email} already exists; left unchanged.`);
else { await User.create({ name: 'Administrator', email, role: 'admin', password: await bcrypt.hash(pw, 12) }); console.log(`Admin ${email} created.`); }
if (process.argv.includes('--temples')) {
  const list = JSON.parse(readFileSync(new URL('./data/temples.json', import.meta.url)));
  let added = 0;
  for (const { id, ...t } of list) {
    if (await Temple.exists({ _id: id })) continue;
    await Temple.create({ ...t, _id: id, status: 'approved' }); added++;
  }
  console.log(`Imported ${added} temple(s).`);
}
await mongoose.disconnect();
