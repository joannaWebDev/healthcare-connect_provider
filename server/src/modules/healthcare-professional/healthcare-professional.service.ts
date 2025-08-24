import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import {
  CreateHealthcareProfessionalDto,
  UpdateHealthcareProfessionalDto,
  HealthcareProfessionalSearchDto,
} from './dto/healthcare-professional.dto';

@Injectable()
export class HealthcareProfessionalService {
  constructor(private prisma: PrismaService) {}

  async createProfile(userId: number, dto: CreateHealthcareProfessionalDto) {
    return this.prisma.healthcareProfessional.create({
      data: {
        userId,
        ...dto,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
        certifications: true,
      },
    });
  }

  async updateProfile(id: number, dto: UpdateHealthcareProfessionalDto) {
    const professional = await this.prisma.healthcareProfessional.findUnique({
      where: { id },
    });

    if (!professional) {
      throw new NotFoundException('Healthcare professional not found');
    }

    return this.prisma.healthcareProfessional.update({
      where: { id },
      data: dto,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
        certifications: true,
      },
    });
  }

  async getProfile(id: number) {
    const professional = await this.prisma.healthcareProfessional.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
        certifications: true,
        reviews: {
          include: {
            reviewer: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!professional) {
      throw new NotFoundException('Healthcare professional not found');
    }

    return professional;
  }

  async getProfileByUserId(userId: number) {
    return this.prisma.healthcareProfessional.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
        certifications: true,
      },
    });
  }

  async searchProfessionals(searchDto: HealthcareProfessionalSearchDto) {
    const {
      professionalType,
      latitude,
      longitude,
      radius = 25,
      skills,
      isVerified,
      minExperience,
      maxHourlyRate,
      page = 1,
      limit = 20,
    } = searchDto;

    const where: any = {
      isVerified: isVerified ?? true,
    };

    if (professionalType) {
      where.professionalType = professionalType;
    }

    if (minExperience) {
      where.yearsExperience = { gte: minExperience };
    }

    if (maxHourlyRate) {
      where.hourlyRate = { lte: maxHourlyRate };
    }

    if (skills && skills.length > 0) {
      where.skills = {
        some: {
          skill: {
            name: { in: skills },
          },
        },
      };
    }

    // For geolocation search, we'll use a simple bounding box approach
    // In production, you'd want to use PostGIS or similar for more accurate distance calculations
    if (latitude && longitude && radius) {
      const latDiff = radius / 69; // Approximate miles per degree latitude
      const lonDiff = radius / (69 * Math.cos((latitude * Math.PI) / 180));

      where.latitude = {
        gte: latitude - latDiff,
        lte: latitude + latDiff,
      };
      where.longitude = {
        gte: longitude - lonDiff,
        lte: longitude + lonDiff,
      };
    }

    const skip = (page - 1) * limit;

    const [professionals, total] = await Promise.all([
      this.prisma.healthcareProfessional.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          skills: {
            include: {
              skill: true,
            },
          },
          reviews: {
            select: {
              rating: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.healthcareProfessional.count({ where }),
    ]);

    // Calculate average rating for each professional
    const professionalsWithRating = professionals.map((prof) => {
      const avgRating =
        prof.reviews.length > 0
          ? prof.reviews.reduce((sum, review) => sum + review.rating, 0) /
            prof.reviews.length
          : 0;

      return {
        ...prof,
        averageRating: Math.round(avgRating * 10) / 10,
        reviewCount: prof.reviews.length,
        reviews: undefined, // Remove reviews from response to keep it clean
      };
    });

    return {
      data: professionalsWithRating,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async addSkill(
    professionalId: number,
    skillId: number,
    proficiencyLevel?: string,
    yearsUsed?: number,
  ) {
    return this.prisma.professionalSkill.create({
      data: {
        professionalId,
        skillId,
        proficiencyLevel,
        yearsUsed,
      },
      include: {
        skill: true,
      },
    });
  }

  async removeSkill(professionalId: number, skillId: number) {
    return this.prisma.professionalSkill.delete({
      where: {
        professionalId_skillId: {
          professionalId,
          skillId,
        },
      },
    });
  }

  async addCertification(professionalId: number, certificationData: any) {
    return this.prisma.certification.create({
      data: {
        professionalId,
        ...certificationData,
      },
    });
  }

  async updateLocationAndRadius(
    professionalId: number,
    latitude: number,
    longitude: number,
    radius: number,
  ) {
    return this.prisma.healthcareProfessional.update({
      where: { id: professionalId },
      data: {
        latitude,
        longitude,
        radius,
      },
    });
  }
}
