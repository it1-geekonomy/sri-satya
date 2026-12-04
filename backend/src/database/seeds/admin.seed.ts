import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

/**
 * Super-admin seeder — idempotent.
 * Run: pnpm run seed:admin (or pnpm run seed)
 *
 * Env (optional overrides):
 *   ADMIN_FULL_NAME
 *   ADMIN_EMAIL
 *   ADMIN_PASSWORD
 */
async function seed() {
  const fullName = process.env.ADMIN_FULL_NAME ?? 'Sri Satya Admin';
  const email = (process.env.ADMIN_EMAIL ?? 'admin@srisatya.org')
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    // eslint-disable-next-line no-console
    console.log(
      `[seed] Admin already exists (email=${existing.email}). Skipping.`,
    );
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const saved = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  // eslint-disable-next-line no-console
  console.log('[seed] Admin created successfully:');
  // eslint-disable-next-line no-console
  console.log(`  id:       ${saved.id}`);
  // eslint-disable-next-line no-console
  console.log(`  fullName: ${saved.fullName}`);
  // eslint-disable-next-line no-console
  console.log(`  email:    ${saved.email}`);
  // eslint-disable-next-line no-console
  console.log(`  role:     ${saved.role}`);
  // eslint-disable-next-line no-console
  console.log(`  password: ${password}`);
  // eslint-disable-next-line no-console
  console.log('[seed] Change the password after first login.');
}

seed()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('[seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
