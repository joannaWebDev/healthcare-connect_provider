import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ShiftStatus, ApplicationStatus } from '@prisma/client';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import {
  CreateShiftDto,
  UpdateShiftDto,
  ShiftSearchDto,
  ApplyToShiftDto,
  UpdateApplicationDto,
} from './dto/shift.dto';

@Injectable()
export class ShiftService {
  constructor(private prisma: PrismaService) {}

  async createShift(userId: number, dto: CreateShiftDto) {
    // Verify user is admin of the facility
    await this.checkFacilityAdmin(dto.facilityId, userId);

    // Calculate total hours
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);
    const totalHours =
      (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);

    const shift = await this.prisma.shift.create({
      data: {
        ...dto,
        totalHours: new Prisma.Decimal(totalHours),
      },
      include: {
        facility: {
          select: {
            name: true,
            address: true,
            city: true,
            state: true,
          },
        },
        requiredSkills: {
          include: {
            skill: true,
          },
        },
      },
    });

    // Add required skills if provided
    if (dto.requiredSkillIds && dto.requiredSkillIds.length > 0) {
      await this.prisma.shiftSkill.createMany({
        data: dto.requiredSkillIds.map((skillId) => ({
          shiftId: shift.id,
          skillId,
          required: true,
        })),
      });
    }

    return this.getShift(shift.id);
  }

  async updateShift(id: number, userId: number, dto: UpdateShiftDto) {
    const shift = await this.prisma.shift.findUnique({
      where: { id },
      include: { facility: true },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    await this.checkFacilityAdmin(shift.facilityId, userId);

    // Don't allow updates to filled or completed shifts
    if (shift.status === 'FILLED' || shift.status === 'COMPLETED') {
      throw new BadRequestException('Cannot update filled or completed shifts');
    }

    let totalHours = shift.totalHours;
    if (dto.startTime || dto.endTime) {
      const startTime = new Date(dto.startTime || shift.startTime);
      const endTime = new Date(dto.endTime || shift.endTime);
      totalHours = new Prisma.Decimal(
        (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60),
      );
    }

    return this.prisma.shift.update({
      where: { id },
      data: {
        ...dto,
        totalHours,
      },
      include: {
        facility: {
          select: {
            name: true,
            address: true,
            city: true,
            state: true,
          },
        },
        assignedTo: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
          },
        },
        applications: {
          include: {
            professional: {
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
        },
        requiredSkills: {
          include: {
            skill: true,
          },
        },
      },
    });
  }

  async getShift(id: number) {
    const shift = await this.prisma.shift.findUnique({
      where: { id },
      include: {
        facility: {
          select: {
            id: true,
            name: true,
            facilityType: true,
            address: true,
            city: true,
            state: true,
            phone: true,
            description: true,
          },
        },
        assignedTo: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
          },
        },
        applications: {
          include: {
            professional: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
                reviews: {
                  select: {
                    rating: true,
                  },
                },
              },
            },
          },
          orderBy: {
            appliedAt: 'desc',
          },
        },
        requiredSkills: {
          include: {
            skill: true,
          },
        },
      },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    // Calculate average ratings for applicants
    const applicationsWithRating = shift.applications.map((app) => ({
      ...app,
      professional: {
        ...app.professional,
        averageRating:
          app.professional.reviews.length > 0
            ? app.professional.reviews.reduce(
                (sum, review) => sum + review.rating,
                0,
              ) / app.professional.reviews.length
            : 0,
        reviews: undefined,
      },
    }));

    return {
      ...shift,
      applications: applicationsWithRating,
    };
  }

  async searchShifts(searchDto: ShiftSearchDto, userId?: number) {
    const {
      professionalType,
      facilityType,
      city,
      state,
      latitude,
      longitude,
      radius = 25,
      startDate,
      endDate,
      minHourlyRate,
      maxHourlyRate,
      isUrgent,
      skills,
      status = 'OPEN',
      page = 1,
      limit = 20,
    } = searchDto;

    const where: any = {
      status,
      startTime: {
        gte: new Date(),
      },
    };

    if (professionalType) {
      where.professionalType = professionalType;
    }

    if (startDate && endDate) {
      where.startTime = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (minHourlyRate) {
      where.hourlyRate = { gte: minHourlyRate };
    }

    if (maxHourlyRate) {
      where.hourlyRate = { ...where.hourlyRate, lte: maxHourlyRate };
    }

    if (isUrgent !== undefined) {
      where.isUrgent = isUrgent;
    }

    if (skills && skills.length > 0) {
      where.requiredSkills = {
        some: {
          skill: {
            name: { in: skills },
          },
        },
      };
    }

    // Facility filters
    if (facilityType || city || state || (latitude && longitude && radius)) {
      where.facility = {};

      if (facilityType) {
        where.facility.facilityType = facilityType;
      }

      if (city) {
        where.facility.city = {
          contains: city,
          mode: 'insensitive',
        };
      }

      if (state) {
        where.facility.state = state;
      }

      if (latitude && longitude && radius) {
        const latDiff = radius / 69;
        const lonDiff = radius / (69 * Math.cos((latitude * Math.PI) / 180));

        where.facility.latitude = {
          gte: latitude - latDiff,
          lte: latitude + latDiff,
        };
        where.facility.longitude = {
          gte: longitude - lonDiff,
          lte: longitude + lonDiff,
        };
      }
    }

    const skip = (page - 1) * limit;

    const [shifts, total] = await Promise.all([
      this.prisma.shift.findMany({
        where,
        include: {
          facility: {
            select: {
              id: true,
              name: true,
              facilityType: true,
              city: true,
              state: true,
            },
          },
          requiredSkills: {
            include: {
              skill: true,
            },
          },
          applications: userId
            ? {
                where: {
                  professional: {
                    userId,
                  },
                },
                select: {
                  id: true,
                  status: true,
                  appliedAt: true,
                },
              }
            : false,
        },
        skip,
        take: limit,
        orderBy: [{ isUrgent: 'desc' }, { startTime: 'asc' }],
      }),
      this.prisma.shift.count({ where }),
    ]);

    return {
      data: shifts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async applyToShift(userId: number, dto: ApplyToShiftDto) {
    // Get professional profile
    const professional = await this.prisma.healthcareProfessional.findUnique({
      where: { userId },
    });

    if (!professional) {
      throw new NotFoundException('Healthcare professional profile not found');
    }

    // Check if shift exists and is open
    const shift = await this.prisma.shift.findUnique({
      where: { id: dto.shiftId },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    if (shift.status !== 'OPEN') {
      throw new BadRequestException('Shift is not available for applications');
    }

    // Check if already applied
    const existingApplication = await this.prisma.shiftApplication.findUnique({
      where: {
        professionalId_shiftId: {
          professionalId: professional.id,
          shiftId: dto.shiftId,
        },
      },
    });

    if (existingApplication) {
      throw new BadRequestException('You have already applied to this shift');
    }

    return this.prisma.shiftApplication.create({
      data: {
        professionalId: professional.id,
        shiftId: dto.shiftId,
        message: dto.message,
      },
      include: {
        shift: {
          include: {
            facility: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async updateApplication(
    applicationId: number,
    userId: number,
    dto: UpdateApplicationDto,
  ) {
    const application = await this.prisma.shiftApplication.findUnique({
      where: { id: applicationId },
      include: {
        shift: {
          include: {
            facility: true,
          },
        },
      },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    // Check if user is facility admin
    await this.checkFacilityAdmin(application.shift.facilityId, userId);

    const updatedApplication = await this.prisma.shiftApplication.update({
      where: { id: applicationId },
      data: {
        status: dto.status,
        respondedAt: new Date(),
      },
      include: {
        professional: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
          },
        },
        shift: {
          include: {
            facility: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    // If approved, assign to shift
    if (dto.status === 'APPROVED') {
      await this.prisma.shift.update({
        where: { id: application.shiftId },
        data: {
          status: 'FILLED',
          assignedToId: application.professionalId,
        },
      });

      // Reject all other pending applications
      await this.prisma.shiftApplication.updateMany({
        where: {
          shiftId: application.shiftId,
          id: { not: applicationId },
          status: 'PENDING',
        },
        data: {
          status: 'REJECTED',
          respondedAt: new Date(),
        },
      });
    }

    return updatedApplication;
  }

  async getMyApplications(userId: number, status?: ApplicationStatus) {
    const professional = await this.prisma.healthcareProfessional.findUnique({
      where: { userId },
    });

    if (!professional) {
      throw new NotFoundException('Healthcare professional profile not found');
    }

    const where: any = {
      professionalId: professional.id,
    };

    if (status) {
      where.status = status;
    }

    return this.prisma.shiftApplication.findMany({
      where,
      include: {
        shift: {
          include: {
            facility: {
              select: {
                name: true,
                city: true,
                state: true,
              },
            },
          },
        },
      },
      orderBy: {
        appliedAt: 'desc',
      },
    });
  }

  async getFacilityShifts(
    facilityId: number,
    userId: number,
    status?: ShiftStatus,
  ) {
    await this.checkFacilityAdmin(facilityId, userId);

    const where: any = {
      facilityId,
    };

    if (status) {
      where.status = status;
    }

    return this.prisma.shift.findMany({
      where,
      include: {
        assignedTo: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
          },
        },
        applications: {
          where: {
            status: 'PENDING',
          },
          include: {
            professional: {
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
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  async markShiftCompleted(shiftId: number, userId: number) {
    const shift = await this.prisma.shift.findUnique({
      where: { id: shiftId },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    await this.checkFacilityAdmin(shift.facilityId, userId);

    if (shift.status !== 'FILLED') {
      throw new BadRequestException(
        'Only filled shifts can be marked as completed',
      );
    }

    return this.prisma.shift.update({
      where: { id: shiftId },
      data: {
        status: 'COMPLETED',
      },
    });
  }

  private async checkFacilityAdmin(facilityId: number, userId: number) {
    const admin = await this.prisma.facilityAdmin.findFirst({
      where: {
        facilityId,
        userId,
      },
    });

    if (!admin) {
      throw new ForbiddenException('You are not an admin of this facility');
    }

    return admin;
  }
}
