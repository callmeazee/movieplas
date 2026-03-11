import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

export const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    return;
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    return;
  }

  const hashed = await bcrypt.hash(password, 12);
  await User.create({
    name: 'Admin',
    email: email.toLowerCase(),
    password: hashed,
    role: 'admin'
  });

  console.log(`Admin user seeded: ${email}`);
};
