import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { NPIVerificationModule } from '../npi-verification/npi-verification.module';

import { HealthcareProfessionalController } from './healthcare-professional.controller';
import { HealthcareProfessionalService } from './healthcare-professional.service';

@Module({
  imports: [PrismaModule, NPIVerificationModule],
  controllers: [HealthcareProfessionalController],
  providers: [HealthcareProfessionalService],
  exports: [HealthcareProfessionalService],
})
export class HealthcareProfessionalModule {}
