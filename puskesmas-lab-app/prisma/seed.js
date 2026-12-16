import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_ACCOUNTS = [
  { username: 'demo1', password: 'demo123', role: 'admin', namaLengkap: 'Demo Admin' },
  { username: 'demo2', password: 'demo123', role: 'analis', namaLengkap: 'Demo Analis' },
  { username: 'demo3', password: 'demo123', role: 'dokter', namaLengkap: 'Demo Dokter' },
];

async function main() {
  for (const account of DEMO_ACCOUNTS) {
    const passwordHash = await bcrypt.hash(account.password, 10);
    await prisma.user.upsert({
      where: { username: account.username },
      update: {
        passwordHash,
        role: account.role,
        namaLengkap: account.namaLengkap,
      },
      create: {
        username: account.username,
        passwordHash,
        role: account.role,
        namaLengkap: account.namaLengkap,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('Prisma seed failed:', error.message);
    await prisma.$disconnect();
    globalThis.process.exit(1);
  });
