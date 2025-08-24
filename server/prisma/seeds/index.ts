import { PrismaClient } from '@prisma/client';

import { seedUsers } from './users.seed';
import { seedFacilities } from './facilities.seed';
import { seedShifts } from './shifts.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Seed in order due to dependencies
    const { sarah, mike: _mike, admin } = await seedUsers();
    const {
      stMaryHospital,
      sunriseNursing: _sunriseNursing,
      manhattanClinic: _manhattanClinic,
    } = await seedFacilities();
    const shifts = await seedShifts();

    // Create facility admin relationships
    await prisma.facilityAdmin.upsert({
      where: {
        userId_facilityId: {
          userId: admin.id,
          facilityId: stMaryHospital.id,
        },
      },
      update: {},
      create: {
        userId: admin.id,
        facilityId: stMaryHospital.id,
        isMainAdmin: true,
      },
    });

    // Create a sample shift application from Sarah
    if (sarah.professionalProfile) {
      await prisma.shiftApplication.upsert({
        where: {
          professionalId_shiftId: {
            professionalId: sarah.professionalProfile.id,
            shiftId: shifts.urgentNurseShift.id,
          },
        },
        update: {},
        create: {
          professionalId: sarah.professionalProfile.id,
          shiftId: shifts.urgentNurseShift.id,
          status: 'PENDING',
          message:
            'I am very interested in this urgent ED position. I have 8+ years of experience in emergency medicine and critical care, with current ACLS and TNCC certifications. I am available to start immediately and can provide excellent patient care during this high-acuity shift.',
          appliedAt: new Date(),
        },
      });
    }

    // Create sample notifications for Sarah
    await prisma.notification.createMany({
      data: [
        {
          userId: sarah.id,
          title: 'New Shift Available',
          message:
            "Urgent RN position available at St. Mary's Emergency Department - $52/hr",
          type: 'SHIFT_AVAILABLE',
          isRead: false,
          data: { shiftId: shifts.urgentNurseShift.id },
        },
        {
          userId: sarah.id,
          title: 'Application Submitted',
          message:
            'Your application for Emergency Department - Night Shift RN has been submitted successfully',
          type: 'APPLICATION_SUBMITTED',
          isRead: true,
          data: { shiftId: shifts.urgentNurseShift.id },
        },
        {
          userId: sarah.id,
          title: 'Profile Verification Complete',
          message:
            'Your healthcare professional profile has been verified and approved',
          type: 'PROFILE_VERIFIED',
          isRead: true,
          data: {},
        },
      ],
    });

    console.log('');
    console.log('🎉 Database seeded successfully!');
    console.log('');
    console.log('📋 Demo Login Credentials:');
    console.log('Email: sarah.johnson@hospital.com');
    console.log('Password: password123');
    console.log('');
    console.log('👥 Other test users created:');
    console.log('- mike.chen@healthcare.com (Physical Therapist)');
    console.log('- admin@stmary-hospital.com (Facility Admin)');
    console.log('');
    console.log('🏥 Facilities created:');
    console.log("- St. Mary's Medical Center (Hospital)");
    console.log('- Sunrise Nursing & Rehabilitation Center');
    console.log('- Manhattan Medical Clinic');
    console.log('');
    console.log('💼 Shifts available:');
    console.log(`- ${shifts.urgentNurseShift.title} (URGENT - $52/hr)`);
    console.log(`- ${shifts.icuShift.title} ($48/hr)`);
    console.log(`- ${shifts.ptShift.title} ($45/hr)`);
    console.log('');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
