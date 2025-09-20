import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

async function createDemoAccounts() {
  const demoAccounts = [
    {
      email: 'demo@admin.com',
      password: 'demo123',
      name: 'Demo Admin',
      role: UserRole.ADMIN
    },
    {
      email: 'demo@citizen.com', 
      password: 'demo123',
      name: 'Demo Citizen',
      role: UserRole.CITIZEN
    }
  ];

  for (const account of demoAccounts) {
    try {
      const existing = await prisma.user.findUnique({ where: { email: account.email } });
      
      if (!existing) {
        const passwordHash = await bcrypt.hash(account.password, 10);
        await prisma.user.create({
          data: {
            email: account.email,
            passwordHash,
            name: account.name,
            role: account.role
          }
        });
        console.log(`✅ Created demo account: ${account.email} (${account.role})`);
      } else {
        console.log(`ℹ️  Demo account already exists: ${account.email}`);
      }
    } catch (error) {
      console.error(`❌ Error creating demo account ${account.email}:`, error);
    }
  }
}

createDemoAccounts()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
