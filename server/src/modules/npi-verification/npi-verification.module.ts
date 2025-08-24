import { Module } from '@nestjs/common';

import { NPIVerificationService } from './npi-verification.service';

@Module({
  providers: [NPIVerificationService],
  exports: [NPIVerificationService],
})
export class NPIVerificationModule {}
