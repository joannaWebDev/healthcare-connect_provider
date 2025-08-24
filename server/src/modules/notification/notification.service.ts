import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { ProducerService } from '../kafka/kafka.producer.service';

export enum NotificationType {
  SHIFT_AVAILABLE = 'SHIFT_AVAILABLE',
  SHIFT_ASSIGNED = 'SHIFT_ASSIGNED',
  SHIFT_CANCELLED = 'SHIFT_CANCELLED',
  SHIFT_REMINDER = 'SHIFT_REMINDER',
  APPLICATION_APPROVED = 'APPLICATION_APPROVED',
  APPLICATION_REJECTED = 'APPLICATION_REJECTED',
  APPLICATION_RECEIVED = 'APPLICATION_RECEIVED',
  URGENT_SHIFT = 'URGENT_SHIFT',
  PROFILE_VERIFIED = 'PROFILE_VERIFIED',
  PAYMENT_PROCESSED = 'PAYMENT_PROCESSED',
}

interface NotificationData {
  shiftId?: number;
  applicationId?: number;
  facilityId?: number;
  professionalId?: number;
  amount?: number;
  [key: string]: any;
}

@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    private kafkaProducer: ProducerService,
  ) {}

  async createNotification(
    userId: number,
    title: string,
    message: string,
    type: NotificationType,
    data?: NotificationData,
  ) {
    const notification = await this.prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        data: data || {},
      },
    });

    // Send real-time notification via Kafka (optional)
    try {
      await this.kafkaProducer.produce({
        topic: 'notifications',
        messages: [
          {
            value: JSON.stringify({
              userId,
              notificationId: notification.id,
              title,
              message,
              type,
              data: data || {},
              timestamp: new Date().toISOString(),
            }),
          },
        ],
      });
    } catch (error) {
      console.warn('Kafka notification failed (optional):', error.message);
    }

    return notification;
  }

  async getUserNotifications(
    userId: number,
    page = 1,
    limit = 20,
    unreadOnly = false,
  ) {
    const where: any = { userId };

    if (unreadOnly) {
      where.isRead = false;
    }

    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    return {
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    };
  }

  async markAsRead(userId: number, notificationIds: number[]) {
    return this.prisma.notification.updateMany({
      where: {
        id: { in: notificationIds },
        userId,
      },
      data: {
        isRead: true,
      },
    });
  }

  async markAllAsRead(userId: number) {
    return this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });
  }

  async deleteNotification(userId: number, notificationId: number) {
    return this.prisma.notification.deleteMany({
      where: {
        id: notificationId,
        userId,
      },
    });
  }

  // Specific notification creators
  async notifyShiftAvailable(professionalIds: number[], shift: any) {
    const notifications = professionalIds.map(async (professionalId) => {
      const professional = await this.prisma.healthcareProfessional.findUnique({
        where: { id: professionalId },
        include: { user: true },
      });

      if (professional) {
        return this.createNotification(
          professional.userId,
          'New Shift Available',
          `A new ${shift.professionalType
            .replace('_', ' ')
            .toLowerCase()} shift is available at ${shift.facility.name}`,
          NotificationType.SHIFT_AVAILABLE,
          { shiftId: shift.id, facilityId: shift.facilityId },
        );
      }
    });

    return Promise.all(notifications);
  }

  async notifyUrgentShift(professionalIds: number[], shift: any) {
    const notifications = professionalIds.map(async (professionalId) => {
      const professional = await this.prisma.healthcareProfessional.findUnique({
        where: { id: professionalId },
        include: { user: true },
      });

      if (professional) {
        return this.createNotification(
          professional.userId,
          '🚨 Urgent Shift Available',
          `URGENT: ${shift.professionalType
            .replace('_', ' ')
            .toLowerCase()} needed at ${
            shift.facility.name
          } starting ${new Date(shift.startTime).toLocaleString()}`,
          NotificationType.URGENT_SHIFT,
          { shiftId: shift.id, facilityId: shift.facilityId },
        );
      }
    });

    return Promise.all(notifications);
  }

  async notifyShiftAssigned(userId: number, shift: any) {
    return this.createNotification(
      userId,
      'Shift Assigned',
      `You have been assigned to work at ${shift.facility.name} on ${new Date(
        shift.startTime,
      ).toLocaleDateString()}`,
      NotificationType.SHIFT_ASSIGNED,
      { shiftId: shift.id, facilityId: shift.facilityId },
    );
  }

  async notifyApplicationReceived(
    facilityAdminIds: number[],
    application: any,
  ) {
    const notifications = facilityAdminIds.map(async (adminId) => {
      const admin = await this.prisma.facilityAdmin.findFirst({
        where: { id: adminId },
        include: { user: true },
      });

      if (admin) {
        return this.createNotification(
          admin.userId,
          'New Shift Application',
          `${application.professional.user.firstName} ${application.professional.user.lastName} applied for your shift: ${application.shift.title}`,
          NotificationType.APPLICATION_RECEIVED,
          {
            applicationId: application.id,
            shiftId: application.shiftId,
            professionalId: application.professionalId,
          },
        );
      }
    });

    return Promise.all(notifications);
  }

  async notifyApplicationApproved(userId: number, application: any) {
    return this.createNotification(
      userId,
      'Application Approved! 🎉',
      `Your application for ${application.shift.title} at ${application.shift.facility.name} has been approved!`,
      NotificationType.APPLICATION_APPROVED,
      {
        applicationId: application.id,
        shiftId: application.shiftId,
        facilityId: application.shift.facilityId,
      },
    );
  }

  async notifyApplicationRejected(userId: number, application: any) {
    return this.createNotification(
      userId,
      'Application Update',
      `Your application for ${application.shift.title} at ${application.shift.facility.name} was not selected this time.`,
      NotificationType.APPLICATION_REJECTED,
      {
        applicationId: application.id,
        shiftId: application.shiftId,
      },
    );
  }

  async notifyShiftReminder(
    userId: number,
    shift: any,
    hoursUntilShift: number,
  ) {
    let title: string;
    let message: string;

    if (hoursUntilShift <= 2) {
      title = 'Shift Starting Soon! 🕐';
      message = `Your shift at ${shift.facility.name} starts in ${hoursUntilShift} hour(s)`;
    } else if (hoursUntilShift <= 24) {
      title = 'Shift Reminder 📅';
      message = `Reminder: You have a shift at ${
        shift.facility.name
      } tomorrow at ${new Date(shift.startTime).toLocaleTimeString()}`;
    } else {
      title = 'Upcoming Shift 📅';
      message = `You have a shift at ${shift.facility.name} on ${new Date(
        shift.startTime,
      ).toLocaleDateString()}`;
    }

    return this.createNotification(
      userId,
      title,
      message,
      NotificationType.SHIFT_REMINDER,
      { shiftId: shift.id, facilityId: shift.facilityId },
    );
  }

  async notifyProfileVerified(userId: number) {
    return this.createNotification(
      userId,
      'Profile Verified ✅',
      'Congratulations! Your healthcare professional profile has been verified. You can now apply to shifts.',
      NotificationType.PROFILE_VERIFIED,
      {},
    );
  }

  async notifyPaymentProcessed(
    userId: number,
    amount: number,
    shiftTitle: string,
  ) {
    return this.createNotification(
      userId,
      'Payment Processed 💰',
      `Payment of $${amount.toFixed(
        2,
      )} for "${shiftTitle}" has been processed and will be available in your account.`,
      NotificationType.PAYMENT_PROCESSED,
      { amount },
    );
  }

  // Bulk notification for matching professionals
  async findAndNotifyMatchingProfessionals(shift: any) {
    const {
      professionalType,
      facility: { latitude, longitude },
      requiredSkills = [],
    } = shift;

    // Find professionals within radius who match criteria
    const matchingProfessionals =
      await this.prisma.healthcareProfessional.findMany({
        where: {
          professionalType,
          isVerified: true,
          user: { isActive: true },
          // Geolocation filter (simplified - in production use PostGIS)
          AND: [
            {
              latitude: {
                gte: latitude - 0.5, // Approximately 35 miles
                lte: latitude + 0.5,
              },
            },
            {
              longitude: {
                gte: longitude - 0.5,
                lte: longitude + 0.5,
              },
            },
          ],
          // Skills filter if required
          ...(requiredSkills.length > 0
            ? {
                skills: {
                  some: {
                    skill: {
                      name: {
                        in: requiredSkills.map((s: any) => s.skill.name),
                      },
                    },
                  },
                },
              }
            : {}),
        },
        select: {
          id: true,
          userId: true,
        },
      });

    // Send notifications
    if (shift.isUrgent) {
      return this.notifyUrgentShift(
        matchingProfessionals.map((p) => p.id),
        shift,
      );
    } else {
      return this.notifyShiftAvailable(
        matchingProfessionals.map((p) => p.id),
        shift,
      );
    }
  }
}
