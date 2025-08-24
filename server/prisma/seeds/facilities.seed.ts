import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedFacilities() {
  // Create St. Mary's Hospital
  const stMaryHospital = await prisma.facility.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "St. Mary's Medical Center",
      facilityType: 'HOSPITAL',
      address: '123 Healthcare Drive',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      latitude: 40.7505,
      longitude: -73.9934,
      phone: '+1-555-123-4567',
      description:
        'Leading acute care hospital providing comprehensive medical services including emergency care, surgery, critical care, and specialized treatment programs.',
      isActive: true,
    },
  });

  // Create Sunrise Nursing Home
  const sunriseNursing = await prisma.facility.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: 'Sunrise Nursing & Rehabilitation Center',
      facilityType: 'NURSING_HOME',
      address: '456 Elderly Care Lane',
      city: 'Brooklyn',
      state: 'NY',
      zipCode: '11201',
      latitude: 40.6892,
      longitude: -73.9442,
      phone: '+1-555-234-5678',
      description:
        'Premier skilled nursing facility providing 24/7 care, rehabilitation services, and specialized programs for elderly residents.',
      isActive: true,
    },
  });

  // Create Manhattan Medical Clinic
  const manhattanClinic = await prisma.facility.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: 'Manhattan Medical Clinic',
      facilityType: 'CLINIC',
      address: '789 Health Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10019',
      latitude: 40.7614,
      longitude: -73.9776,
      phone: '+1-555-345-6789',
      description:
        'Multi-specialty outpatient clinic offering primary care, urgent care, and specialized medical services.',
      isActive: true,
    },
  });

  console.log('✅ Facilities seeded successfully');
  console.log("St. Mary's Medical Center:", stMaryHospital.id);
  console.log('Sunrise Nursing & Rehabilitation Center:', sunriseNursing.id);
  console.log('Manhattan Medical Clinic:', manhattanClinic.id);

  return { stMaryHospital, sunriseNursing, manhattanClinic };
}
