const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:ayush8811@localhost:5432/civic?schema=public'
    }
  }
});

async function main() {
  try {
    console.log('👥 Checking users...');
    
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true }
    });
    
    console.log('All users:');
    users.forEach(user => {
      console.log(`  ${user.email} (${user.name}) - Role: ${user.role} - ID: ${user.id}`);
    });
    
    // Check the specific demo citizen
    const demoCitizen = await prisma.user.findUnique({
      where: { email: 'demo@citizen.com' }
    });
    
    if (demoCitizen) {
      console.log('\n🎯 Demo citizen found:');
      console.log(`  ID: ${demoCitizen.id}`);
      console.log(`  Email: ${demoCitizen.email}`);
      console.log(`  Name: ${demoCitizen.name}`);
      
      // Check their reports
      const reports = await prisma.report.findMany({
        where: { citizenId: demoCitizen.id }
      });
      
      console.log(`\n📋 Reports by demo citizen (${reports.length} found):`);
      reports.forEach((report, index) => {
        console.log(`  ${index + 1}. ${report.title} - ${report.category} - Status: ${report.status}`);
        console.log(`     Description: ${report.description}`);
        console.log(`     ID: ${report.id}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();