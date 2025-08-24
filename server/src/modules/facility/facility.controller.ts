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

import { FacilityService } from './facility.service';
import {
  CreateFacilityDto,
  UpdateFacilityDto,
  FacilitySearchDto,
  AddFacilityAdminDto,
} from './dto/facility.dto';

@ApiTags('Facilities')
@Controller('facilities')
export class FacilityController {
  constructor(private readonly facilityService: FacilityService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new healthcare facility' })
  @ApiResponse({ status: 201, description: 'Facility created successfully' })
  async createFacility(@Request() req, @Body() createDto: CreateFacilityDto) {
    return this.facilityService.createFacility(req.user.id, createDto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update healthcare facility' })
  @ApiResponse({ status: 200, description: 'Facility updated successfully' })
  async updateFacility(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateDto: UpdateFacilityDto,
  ) {
    return this.facilityService.updateFacility(id, req.user.id, updateDto);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search healthcare facilities' })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
  })
  async searchFacilities(@Query() searchDto: FacilitySearchDto) {
    return this.facilityService.searchFacilities(searchDto);
  }

  @Get('my-facilities')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get facilities where user is admin' })
  @ApiResponse({
    status: 200,
    description: 'Facilities retrieved successfully',
  })
  async getMyFacilities(@Request() req) {
    return this.facilityService.getFacilitiesByAdmin(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get healthcare facility by ID' })
  @ApiResponse({ status: 200, description: 'Facility retrieved successfully' })
  async getFacility(@Param('id', ParseIntPipe) id: number) {
    return this.facilityService.getFacility(id);
  }

  @Get(':id/stats')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get facility statistics and dashboard data' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getFacilityStats(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    return this.facilityService.getFacilityStats(id, req.user.id);
  }

  @Post(':id/admins')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Add admin to facility' })
  @ApiResponse({ status: 201, description: 'Admin added successfully' })
  async addAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() addAdminDto: AddFacilityAdminDto,
  ) {
    return this.facilityService.addAdmin(id, req.user.id, addAdminDto);
  }

  @Delete(':id/admins/:adminId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Remove admin from facility' })
  @ApiResponse({ status: 200, description: 'Admin removed successfully' })
  async removeAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Param('adminId', ParseIntPipe) adminId: number,
    @Request() req,
  ) {
    return this.facilityService.removeAdmin(id, req.user.id, adminId);
  }
}
