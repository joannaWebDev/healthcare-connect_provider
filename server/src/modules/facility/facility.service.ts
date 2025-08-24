import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import {
  CreateFacilityDto,
  UpdateFacilityDto,
  FacilitySearchDto,
  AddFacilityAdminDto,
} from './dto/facility.dto';

@Injectable()
export class FacilityService {
  constructor(private prisma: PrismaService) {}

  async createFacility(userId: number, dto: CreateFacilityDto) {
    return this.prisma.$transaction(async (tx) => {
      // Create the facility
      const facility = await tx.facility.create({
        data: {
          name: dto.name,
          facilityType: dto.facilityType,
          address: dto.address,
          city: dto.city,
          state: dto.state,
          zipCode: dto.zipCode,
          latitude: dto.latitude,
          longitude: dto.longitude,
          phone: dto.phone,
          description: dto.description,
        },
      });

      // Add the creator as the main admin
      await tx.facilityAdmin.create({
        data: {
          userId,
          facilityId: facility.id,
          isMainAdmin: true,
        },
      });

      return this.getFacility(facility.id);
    });
  }

  async updateFacility(id: number, userId: number, dto: UpdateFacilityDto) {
    // Check if user is admin of this facility
    await this.checkFacilityAdmin(id, userId);

    return this.prisma.facility.update({
      where: { id },
      data: dto,
      include: {
        admins: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        shifts: {
          where: {
            status: 'OPEN',
          },
          take: 5,
          orderBy: {
            startTime: 'asc',
          },
        },
      },
    });
  }

  async getFacility(id: number) {
    const facility = await this.prisma.facility.findUnique({
      where: { id },
      include: {
        admins: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        shifts: {
          where: {
            status: 'OPEN',
          },
          take: 5,
          orderBy: {
            startTime: 'asc',
          },
          include: {
            assignedTo: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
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
        },
      },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    return facility;
  }

  async getFacilitiesByAdmin(userId: number) {
    return this.prisma.facility.findMany({
      where: {
        admins: {
          some: {
            userId,
          },
        },
      },
      include: {
        admins: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        shifts: {
          where: {
            status: 'OPEN',
          },
          take: 3,
          orderBy: {
            startTime: 'asc',
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async searchFacilities(searchDto: FacilitySearchDto) {
    const {
      facilityType,
      city,
      state,
      latitude,
      longitude,
      radius = 25,
      hasOpenShifts,
      page = 1,
      limit = 20,
    } = searchDto;

    const where: any = {
      isActive: true,
    };

    if (facilityType) {
      where.facilityType = facilityType;
    }

    if (city) {
      where.city = {
        contains: city,
        mode: 'insensitive',
      };
    }

    if (state) {
      where.state = state;
    }

    if (hasOpenShifts) {
      where.shifts = {
        some: {
          status: 'OPEN',
          startTime: {
            gte: new Date(),
          },
        },
      };
    }

    // Geolocation search
    if (latitude && longitude && radius) {
      const latDiff = radius / 69;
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

    const [facilities, total] = await Promise.all([
      this.prisma.facility.findMany({
        where,
        include: {
          shifts: {
            where: {
              status: 'OPEN',
              startTime: {
                gte: new Date(),
              },
            },
            select: {
              id: true,
              startTime: true,
              professionalType: true,
              hourlyRate: true,
            },
            take: 3,
            orderBy: {
              startTime: 'asc',
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          name: 'asc',
        },
      }),
      this.prisma.facility.count({ where }),
    ]);

    return {
      data: facilities,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async addAdmin(
    facilityId: number,
    requesterId: number,
    dto: AddFacilityAdminDto,
  ) {
    // Check if requester is main admin
    const requesterAdmin = await this.prisma.facilityAdmin.findFirst({
      where: {
        facilityId,
        userId: requesterId,
        isMainAdmin: true,
      },
    });

    if (!requesterAdmin) {
      throw new ForbiddenException('Only main admins can add other admins');
    }

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user is already an admin
    const existingAdmin = await this.prisma.facilityAdmin.findFirst({
      where: {
        facilityId,
        userId: user.id,
      },
    });

    if (existingAdmin) {
      throw new ForbiddenException('User is already an admin of this facility');
    }

    return this.prisma.facilityAdmin.create({
      data: {
        userId: user.id,
        facilityId,
        isMainAdmin: false,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async removeAdmin(facilityId: number, requesterId: number, adminId: number) {
    // Check if requester is main admin
    const requesterAdmin = await this.prisma.facilityAdmin.findFirst({
      where: {
        facilityId,
        userId: requesterId,
        isMainAdmin: true,
      },
    });

    if (!requesterAdmin) {
      throw new ForbiddenException('Only main admins can remove other admins');
    }

    // Cannot remove main admin
    const adminToRemove = await this.prisma.facilityAdmin.findFirst({
      where: {
        facilityId,
        userId: adminId,
      },
    });

    if (!adminToRemove) {
      throw new NotFoundException('Admin not found');
    }

    if (adminToRemove.isMainAdmin) {
      throw new ForbiddenException('Cannot remove main admin');
    }

    return this.prisma.facilityAdmin.delete({
      where: {
        userId_facilityId: {
          userId: adminId,
          facilityId,
        },
      },
    });
  }

  async getFacilityStats(facilityId: number, userId: number) {
    await this.checkFacilityAdmin(facilityId, userId);

    const [totalShifts, openShifts, filledShifts, completedShifts] =
      await Promise.all([
        this.prisma.shift.count({
          where: { facilityId },
        }),
        this.prisma.shift.count({
          where: { facilityId, status: 'OPEN' },
        }),
        this.prisma.shift.count({
          where: { facilityId, status: 'FILLED' },
        }),
        this.prisma.shift.count({
          where: { facilityId, status: 'COMPLETED' },
        }),
      ]);

    const recentApplications = await this.prisma.shiftApplication.findMany({
      where: {
        shift: {
          facilityId,
        },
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
        shift: {
          select: {
            title: true,
            startTime: true,
          },
        },
      },
      orderBy: {
        appliedAt: 'desc',
      },
      take: 10,
    });

    return {
      totalShifts,
      openShifts,
      filledShifts,
      completedShifts,
      fillRate:
        totalShifts > 0 ? Math.round((filledShifts / totalShifts) * 100) : 0,
      recentApplications,
    };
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
