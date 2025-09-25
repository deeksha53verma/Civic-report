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
    console.log('🔍 Checking database connection...');
    
    // Check connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    // Count existing reports
    const reportCount = await prisma.report.count();
    console.log(`📊 Current reports in database: ${reportCount}`);
    
    // Count existing users
    const userCount = await prisma.user.count();
    console.log(`👥 Current users in database: ${userCount}`);
    
    // List all reports with details
    const reports = await prisma.report.findMany({
      include: {
        citizen: {
          select: { name: true, email: true }
        }
      }
    });
    
    console.log('📋 All reports:');
    reports.forEach((report, index) => {
      console.log(`  ${index + 1}. ${report.category} by ${report.citizen.name} (${report.citizen.email}) - Status: ${report.status}`);
    });
    
    // If no reports exist, create demo data
    if (reportCount === 0) {
      console.log('🚀 Creating demo data...');
      
      // First, ensure we have a demo citizen user
      let demoUser = await prisma.user.findUnique({
        where: { email: 'demo@citizen.com' }
      });
      
      if (!demoUser) {
        console.log('👤 Creating demo citizen user...');
        const bcrypt = require('bcryptjs');
        const passwordHash = await bcrypt.hash('demo123', 10);
        demoUser = await prisma.user.create({
          data: {
            email: 'demo@citizen.com',
            passwordHash,
            name: 'Demo Citizen',
            role: 'CITIZEN'
          }
        });
        console.log('✅ Demo citizen user created');
      }
      
      // Create demo reports
      const demoReports = [
        {
          citizenId: demoUser.id,
          title: 'Road Pothole',
          description: 'Large pothole on Main Street causing traffic issues',
          category: 'Pothole',
          status: 'SUBMITTED',
          latitude: 23.6102,
          longitude: 85.2799,
          address: 'Main Street, Ranchi'
        },
        {
          citizenId: demoUser.id,
          title: 'Street Light Not Working',
          description: 'Street light has been off for 3 days on Park Road',
          category: 'Street Light',
          status: 'ACKNOWLEDGED',
          latitude: 23.6200,
          longitude: 85.2900,
          address: 'Park Road, Ranchi'
        },
        {
          citizenId: demoUser.id,
          title: 'Garbage Overflow',
          description: 'Garbage bin is overflowing and needs immediate attention',
          category: 'Garbage',
          status: 'IN_PROGRESS',
          latitude: 23.6000,
          longitude: 85.2700,
          address: 'Market Area, Ranchi'
        }
      ];
      
      for (const reportData of demoReports) {
        await prisma.report.create({ data: reportData });
        console.log(`✅ Created demo report: ${reportData.title}`);
      }
      
      console.log('🎉 Demo data created successfully!');
    }
    
    // Final count
    const finalCount = await prisma.report.count();
    console.log(`📊 Final report count: ${finalCount}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();