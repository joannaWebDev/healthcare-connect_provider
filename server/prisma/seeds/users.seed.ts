import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export async function seedUsers() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Sarah Johnson - Healthcare Professional
  const sarah = await prisma.user.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      email: 'sarah.johnson@hospital.com',
      password: hashedPassword,
      firstName: 'Sarah',
      lastName: 'Johnson',
      phone: '+1-555-0123',
      role: 'HEALTHCARE_PROFESSIONAL',
      isActive: true,
      professionalProfile: {
        create: {
          professionalType: 'REGISTERED_NURSE',
          licenseNumber: 'RN-12345678',
          licenseExpiry: new Date('2026-12-31'),
          yearsExperience: 8,
          hourlyRate: 45.5,
          bio: 'Experienced registered nurse with 8+ years in critical care, emergency medicine, and surgical units. Specialized in patient advocacy, medication administration, and team leadership. Passionate about providing compassionate, evidence-based care to improve patient outcomes.',
          isVerified: true,
          latitude: 40.7128, // New York City
          longitude: -74.006,
          radius: 50,
          skills: {
            create: [
              {
                skill: {
                  connectOrCreate: {
                    where: { name: 'IV Insertion' },
                    create: {
                      name: 'IV Insertion',
                      category: 'Clinical Skills',
                      description:
                        'Peripheral and central line IV insertion and management',
                    },
                  },
                },
                proficiencyLevel: 'Expert',
                yearsUsed: 8,
              },
              {
                skill: {
                  connectOrCreate: {
                    where: { name: 'Medication Administration' },
                    create: {
                      name: 'Medication Administration',
                      category: 'Clinical Skills',
                      description:
                        'Safe medication preparation and administration',
                    },
                  },
                },
                proficiencyLevel: 'Expert',
                yearsUsed: 8,
              },
              {
                skill: {
                  connectOrCreate: {
                    where: { name: 'Critical Care' },
                    create: {
                      name: 'Critical Care',
                      category: 'Specialty',
                      description: 'Intensive care unit patient management',
                    },
                  },
                },
                proficiencyLevel: 'Advanced',
                yearsUsed: 5,
              },
              {
                skill: {
                  connectOrCreate: {
                    where: { name: 'Emergency Medicine' },
                    create: {
                      name: 'Emergency Medicine',
                      category: 'Specialty',
                      description:
                        'Emergency department patient care and triage',
                    },
                  },
                },
                proficiencyLevel: 'Advanced',
                yearsUsed: 6,
              },
              {
                skill: {
                  connectOrCreate: {
                    where: { name: 'Wound Care' },
                    create: {
                      name: 'Wound Care',
                      category: 'Clinical Skills',
                      description: 'Advanced wound assessment and treatment',
                    },
                  },
                },
                proficiencyLevel: 'Advanced',
                yearsUsed: 4,
              },
              {
                skill: {
                  connectOrCreate: {
                    where: { name: 'Patient Education' },
                    create: {
                      name: 'Patient Education',
                      category: 'Soft Skills',
                      description:
                        'Teaching patients about health conditions and treatments',
                    },
                  },
                },
                proficiencyLevel: 'Expert',
                yearsUsed: 8,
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
                proficiencyLevel: 'Expert',
                yearsUsed: 8,
              },
            ],
          },
          certifications: {
            create: [
              {
                name: 'Basic Life Support (BLS)',
                issuedBy: 'American Heart Association',
                issuedDate: new Date('2023-06-15'),
                expiryDate: new Date('2025-06-15'),
                isVerified: true,
              },
              {
                name: 'Advanced Cardiac Life Support (ACLS)',
                issuedBy: 'American Heart Association',
                issuedDate: new Date('2023-03-20'),
                expiryDate: new Date('2025-03-20'),
                isVerified: true,
              },
              {
                name: 'Critical Care Registered Nurse (CCRN)',
                issuedBy: 'American Association of Critical-Care Nurses',
                issuedDate: new Date('2022-09-10'),
                expiryDate: new Date('2025-09-10'),
                isVerified: true,
              },
              {
                name: 'Trauma Nursing Core Course (TNCC)',
                issuedBy: 'Emergency Nurses Association',
                issuedDate: new Date('2023-01-12'),
                expiryDate: new Date('2027-01-12'),
                isVerified: true,
              },
            ],
          },
        },
      },
    },
    include: {
      professionalProfile: {
        include: {
          skills: {
            include: {
              skill: true,
            },
          },
          certifications: true,
        },
      },
    },
  });

  // Create additional healthcare professionals
  const mike = await prisma.user.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      email: 'mike.chen@healthcare.com',
      password: hashedPassword,
      firstName: 'Michael',
      lastName: 'Chen',
      phone: '+1-555-0124',
      role: 'HEALTHCARE_PROFESSIONAL',
      isActive: true,
      professionalProfile: {
        create: {
          professionalType: 'PHYSICAL_THERAPIST',
          licenseNumber: 'PT-87654321',
          licenseExpiry: new Date('2027-08-15'),
          yearsExperience: 6,
          hourlyRate: 42.0,
          bio: 'Licensed physical therapist specializing in orthopedic and sports rehabilitation. Experience with post-surgical recovery, chronic pain management, and movement disorders.',
          isVerified: true,
          latitude: 40.7589, // Manhattan
          longitude: -73.9851,
          radius: 30,
        },
      },
    },
  });

  // Create facility admin
  const admin = await prisma.user.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      email: 'admin@stmary-hospital.com',
      password: hashedPassword,
      firstName: 'Jennifer',
      lastName: 'Martinez',
      phone: '+1-555-0125',
      role: 'FACILITY_ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Users seeded successfully');
  console.log('Sarah Johnson (Healthcare Professional):', sarah.id);
  console.log('Michael Chen (Physical Therapist):', mike.id);
  console.log('Jennifer Martinez (Facility Admin):', admin.id);

  return { sarah, mike, admin };
}
