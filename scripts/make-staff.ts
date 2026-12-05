/**
 * Promote (or demote) a user account's role.
 *
 * Usage:
 *   npx tsx scripts/make-staff.ts <email>            # -> role 'staff'
 *   npx tsx scripts/make-staff.ts <email> customer   # -> role 'customer'
 *
 * The account must already exist (sign up on the site first).
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

import { User } from '../src/models/User';

const here = dirname(fileURLToPath(import.meta.url));

function resolveUri(): string {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  try {
    const env = readFileSync(resolve(here, '..', '.env.local'), 'utf8');
    for (const line of env.split(/\r?\n/)) {
      const m = line.match(/^\s*MONGODB_URI\s*=\s*(.+)\s*$/);
      if (m) return m[1].trim();
    }
  } catch {
    /* fall through */
  }
  throw new Error('MONGODB_URI not found in environment or .env.local');
}

async function main() {
  const email = (process.argv[2] || '').trim().toLowerCase();
  const role = (process.argv[3] || 'staff').trim().toLowerCase();

  if (!email) throw new Error('Pass an email: npx tsx scripts/make-staff.ts <email> [staff|customer]');
  if (role !== 'staff' && role !== 'customer') throw new Error("Role must be 'staff' or 'customer'.");

  const uri = resolveUri();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('Connected to', mongoose.connection.name);

  const user = await User.findOneAndUpdate({ email }, { $set: { role } }, { new: true }).lean().exec();
  if (!user) {
    console.error(`No account found for ${email}. Sign up on the site first.`);
    await mongoose.disconnect();
    process.exit(1);
  }

  console.log(`${email} is now role '${role}'.`);
  await mongoose.disconnect();
  console.log('Done.');
}

main().catch((err) => {
  console.error('make-staff failed:', err);
  process.exit(1);
});
