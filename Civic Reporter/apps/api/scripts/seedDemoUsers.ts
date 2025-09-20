import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const users = [
    { email: 'citizen1@example.com', password: 'password123', name: 'Citizen One', role: UserRole.CITIZEN },
    { email: 'citizen2@example.com', password: 'password123', name: 'Citizen Two', role: UserRole.CITIZEN },
    { email: 'staff1@example.com', password: 'password123', name: 'Staff One', role: UserRole.STAFF },
  ];

  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (!existing) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      await prisma.user.create({ data: { email: u.email, passwordHash, name: u.name, role: u.role } });
      console.log('Created:', u.email);
    } else {
      console.log('Exists:', u.email);
    }
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });


