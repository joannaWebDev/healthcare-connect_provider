import {
  IsEnum,
  IsOptional,
  IsString,
  IsNumber,
  IsDecimal,
  IsBoolean,
  IsArray,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProfessionalType } from '@prisma/client';

export class CreateHealthcareProfessionalDto {
  @IsEnum(ProfessionalType)
  professionalType: ProfessionalType;

  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @IsOptional()
  licenseExpiry?: Date;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yearsExperience?: number;

  @IsOptional()
  @IsDecimal()
  hourlyRate?: number;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  radius?: number;
}

export class UpdateHealthcareProfessionalDto {
  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @IsOptional()
  licenseExpiry?: Date;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yearsExperience?: number;

  @IsOptional()
  @IsDecimal()
  hourlyRate?: number;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @IsOptional()
  @IsString()
  npiNumber?: string;

  @IsOptional()
  @IsBoolean()
  npiVerified?: boolean;

  @IsOptional()
  npiVerifiedAt?: Date;

  @IsOptional()
  npiData?: any;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  radius?: number;
}

export class HealthcareProfessionalSearchDto {
  @IsOptional()
  @IsEnum(ProfessionalType)
  professionalType?: ProfessionalType;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  latitude?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  longitude?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  radius?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isVerified?: boolean;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  minExperience?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  maxHourlyRate?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  page?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number;
}

export class AddSkillDto {
  @IsNumber()
  skillId: number;

  @IsOptional()
  @IsString()
  proficiencyLevel?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yearsUsed?: number;
}

export class AddCertificationDto {
  @IsString()
  name: string;

  @IsString()
  issuedBy: string;

  @Type(() => Date)
  issuedDate: Date;

  @IsOptional()
  @Type(() => Date)
  expiryDate?: Date;

  @IsOptional()
  @IsString()
  certificateUrl?: string;
}
