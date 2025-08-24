import { Module } from '@nestjs/common';
import { MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { GLOBAL_CONFIG } from '../../configs/global.config';
import { LoggerModule } from '../logger/logger.module';
import { HealthcareProfessionalModule } from '../healthcare-professional/healthcare-professional.module';
import { FacilityModule } from '../facility/facility.module';
import { ShiftModule } from '../shift/shift.module';
// import { NotificationModule } from '../notification/notification.module';
// Kafka and SQS modules temporarily disabled
import { LoggerMiddleware } from '../../middlewares/logger.middleware';

import { AppService } from './app.service';
import { AppController } from './app.controller';

@Module({
  imports: [
    LoggerModule,
    PrismaModule,
    AuthModule,
    UserModule,
    HealthcareProfessionalModule,
    FacilityModule,
    ShiftModule,
    // NotificationModule, // Disabled - depends on Kafka
    // KafkaModule, // Disabled - Kafka not running
    // SqsModule, // Disabled - SQS not needed
    ConfigModule.forRoot({ isGlobal: true, load: [() => GLOBAL_CONFIG] }),
  ],
  controllers: [AppController],
  providers: [AppService],
  exports: [],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
