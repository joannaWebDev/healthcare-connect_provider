import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedShifts() {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  // Create shifts for St. Mary's Hospital
  const urgentNurseShift = await prisma.shift.create({
    data: {
      facilityId: 1, // St. Mary's Hospital
      title: 'Emergency Department - Night Shift RN',
      description:
        'Urgent need for experienced registered nurse in our busy emergency department. Must be comfortable with high acuity patients, trauma care, and fast-paced environment.',
      professionalType: 'REGISTERED_NURSE',
      startTime: new Date(tomorrow.setHours(19, 0, 0, 0)), // 7 PM tomorrow
      endTime: new Date(tomorrow.setHours(7, 0, 0, 0) + 24 * 60 * 60 * 1000), // 7 AM next day
      hourlyRate: 52.0,
      totalHours: 12.0,
      requirements:
        'Must have current BLS, ACLS, and TNCC certifications. Minimum 3 years ED experience preferred.',
      isUrgent: true,
      status: 'OPEN',
      requiredSkills: {
        create: [
          {
            skill: {
              connectOrCreate: {
                where: { name: 'Emergency Medicine' },
                create: {
                  name: 'Emergency Medicine',
                  category: 'Specialty',
                  description: 'Emergency department patient care and triage',
                },
              },
            },
            required: true,
          },
          {
            skill: {
              connectOrCreate: {
                where: { name: 'BLS/CPR' },
                create: {
                  name: 'BLS/CPR',
                  category: 'Certification',
                  description: 'Basic Life Support and CPR certification',
                },
              },
            },
            required: true,
          },
        ],
      },
    },
  });

  const icuShift = await prisma.shift.create({
    data: {
      facilityId: 1, // St. Mary's Hospital
      title: 'ICU Registered Nurse - Day Shift',
      description:
        'Seeking skilled RN for our 24-bed intensive care unit. Experience with ventilators, hemodynamic monitoring, and critical care protocols required.',
      professionalType: 'REGISTERED_NURSE',
      startTime: new Date(nextWeek.setHours(7, 0, 0, 0)),
      endTime: new Date(nextWeek.setHours(19, 0, 0, 0)),
      hourlyRate: 48.0,
      totalHours: 12.0,
      requirements:
        'CCRN certification preferred. Must have critical care experience and comfort with complex medical equipment.',
      isUrgent: false,
      status: 'OPEN',
    },
  });

  // Create shift for Sunrise Nursing Home
  const nursingHomeShift = await prisma.shift.create({
    data: {
      facilityId: 2, // Sunrise Nursing Home
      title: 'Licensed Practical Nurse - Evening Shift',
      description:
        'Compassionate LPN needed for our skilled nursing facility. Responsibilities include medication administration, wound care, and resident assessment.',
      professionalType: 'LICENSED_PRACTICAL_NURSE',
      startTime: new Date(tomorrow.setHours(15, 0, 0, 0)), // 3 PM
      endTime: new Date(tomorrow.setHours(23, 0, 0, 0)), // 11 PM
      hourlyRate: 28.5,
      totalHours: 8.0,
      requirements:
        'Current LPN license required. Long-term care experience preferred.',
      isUrgent: false,
      status: 'OPEN',
    },
  });

  // Create PT shift for Manhattan Clinic
  const ptShift = await prisma.shift.create({
    data: {
      facilityId: 3, // Manhattan Medical Clinic
      title: 'Physical Therapist - Outpatient Clinic',
      description:
        'Join our rehabilitation team providing outpatient physical therapy services. Focus on orthopedic and sports medicine patients.',
      professionalType: 'PHYSICAL_THERAPIST',
      startTime: new Date(nextWeek.setHours(8, 0, 0, 0)),
      endTime: new Date(nextWeek.setHours(17, 0, 0, 0)),
      hourlyRate: 45.0,
      totalHours: 8.0,
      requirements:
        'Licensed PT with outpatient experience. Orthopedic specialization a plus.',
      isUrgent: false,
      status: 'OPEN',
    },
  });

  console.log('✅ Shifts seeded successfully');
  console.log('Emergency Department Shift (Urgent):', urgentNurseShift.id);
  console.log('ICU Day Shift:', icuShift.id);
  console.log('Nursing Home Evening Shift:', nursingHomeShift.id);
  console.log('PT Outpatient Shift:', ptShift.id);

  return { urgentNurseShift, icuShift, nursingHomeShift, ptShift };
}
