import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/auth.jwt.guard';
import { NPIVerificationService } from '../npi-verification/npi-verification.service';

import {
  CreateHealthcareProfessionalDto,
  UpdateHealthcareProfessionalDto,
  HealthcareProfessionalSearchDto,
  AddSkillDto,
  AddCertificationDto,
} from './dto/healthcare-professional.dto';
import { HealthcareProfessionalService } from './healthcare-professional.service';

@ApiTags('Healthcare Professionals')
@Controller('healthcare-professionals')
export class HealthcareProfessionalController {
  constructor(
    private readonly healthcareProfessionalService: HealthcareProfessionalService,
    private readonly npiVerificationService: NPIVerificationService,
  ) {}

  @Post('profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create healthcare professional profile' })
  @ApiResponse({ status: 201, description: 'Profile created successfully' })
  async createProfile(
    @Request() req,
    @Body() createDto: CreateHealthcareProfessionalDto,
  ) {
    return this.healthcareProfessionalService.createProfile(
      req.user.id,
      createDto,
    );
  }

  @Put('profile/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update healthcare professional profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  async updateProfile(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateHealthcareProfessionalDto,
  ) {
    return this.healthcareProfessionalService.updateProfile(id, updateDto);
  }

  @Get('profile/:id')
  @ApiOperation({ summary: 'Get healthcare professional profile by ID' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  async getProfile(@Param('id', ParseIntPipe) id: number) {
    return this.healthcareProfessionalService.getProfile(id);
  }

  @Get('my-profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user healthcare professional profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  async getMyProfile(@Request() req) {
    return this.healthcareProfessionalService.getProfileByUserId(req.user.id);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search healthcare professionals' })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
  })
  async searchProfessionals(
    @Query() searchDto: HealthcareProfessionalSearchDto,
  ) {
    return this.healthcareProfessionalService.searchProfessionals(searchDto);
  }

  @Post('profile/:id/skills')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Add skill to healthcare professional' })
  @ApiResponse({ status: 201, description: 'Skill added successfully' })
  async addSkill(
    @Param('id', ParseIntPipe) id: number,
    @Body() addSkillDto: AddSkillDto,
  ) {
    return this.healthcareProfessionalService.addSkill(
      id,
      addSkillDto.skillId,
      addSkillDto.proficiencyLevel,
      addSkillDto.yearsUsed,
    );
  }

  @Delete('profile/:id/skills/:skillId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Remove skill from healthcare professional' })
  @ApiResponse({ status: 200, description: 'Skill removed successfully' })
  async removeSkill(
    @Param('id', ParseIntPipe) id: number,
    @Param('skillId', ParseIntPipe) skillId: number,
  ) {
    return this.healthcareProfessionalService.removeSkill(id, skillId);
  }

  @Post('profile/:id/certifications')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Add certification to healthcare professional' })
  @ApiResponse({ status: 201, description: 'Certification added successfully' })
  async addCertification(
    @Param('id', ParseIntPipe) id: number,
    @Body() certificationDto: AddCertificationDto,
  ) {
    return this.healthcareProfessionalService.addCertification(
      id,
      certificationDto,
    );
  }

  @Put('profile/:id/location')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update location and search radius' })
  @ApiResponse({ status: 200, description: 'Location updated successfully' })
  async updateLocation(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    locationData: { latitude: number; longitude: number; radius: number },
  ) {
    return this.healthcareProfessionalService.updateLocationAndRadius(
      id,
      locationData.latitude,
      locationData.longitude,
      locationData.radius,
    );
  }

  @Post('profile/:id/verify-npi')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Verify healthcare professional via NPI Registry' })
  @ApiResponse({ status: 200, description: 'NPI verification completed' })
  async verifyNPI(@Param('id', ParseIntPipe) id: number) {
    // Get professional profile
    const professional = await this.healthcareProfessionalService.getProfile(
      id,
    );

    if (!professional) {
      return { error: 'Professional profile not found' };
    }

    // Extract name from user
    const firstName = professional.user.firstName;
    const lastName = professional.user.lastName;

    // Try to verify via NPI
    const verificationResult =
      await this.npiVerificationService.verifyByLicense(
        firstName,
        lastName,
        professional.licenseNumber,
        'CA', // You might want to extract state from address
      );

    // Update verification status in database if successful
    if (verificationResult.isValid && verificationResult.provider) {
      await this.healthcareProfessionalService.updateProfile(id, {
        isVerified: true,
        npiNumber: verificationResult.provider.number,
        npiVerified: true,
        npiVerifiedAt: new Date(),
        npiData: verificationResult.provider,
      });
    }

    return {
      ...verificationResult,
      updatedProfile: verificationResult.isValid
        ? 'Verification status updated'
        : 'No changes made',
    };
  }

  @Get('profile/:id/npi-verification-status')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current NPI verification status' })
  @ApiResponse({ status: 200, description: 'Verification status retrieved' })
  async getNPIVerificationStatus(@Param('id', ParseIntPipe) id: number) {
    const professional = await this.healthcareProfessionalService.getProfile(
      id,
    );

    if (!professional) {
      return { error: 'Professional profile not found' };
    }

    return {
      isVerified: professional.isVerified,
      npiVerified: professional.npiVerified,
      npiNumber: professional.npiNumber,
      npiVerifiedAt: professional.npiVerifiedAt,
      licenseNumber: professional.licenseNumber,
      professionalType: professional.professionalType,
      lastVerificationDate: professional.updatedAt,
    };
  }
}
