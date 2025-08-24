import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApplicationStatus, ShiftStatus } from '@prisma/client';

import { JwtAuthGuard } from '../auth/auth.jwt.guard';

import { ShiftService } from './shift.service';
import {
  CreateShiftDto,
  UpdateShiftDto,
  ShiftSearchDto,
  ApplyToShiftDto,
  UpdateApplicationDto,
} from './dto/shift.dto';

@ApiTags('Shifts')
@Controller('shifts')
export class ShiftController {
  constructor(private readonly shiftService: ShiftService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new shift' })
  @ApiResponse({ status: 201, description: 'Shift created successfully' })
  async createShift(@Request() req, @Body() createDto: CreateShiftDto) {
    return this.shiftService.createShift(req.user.id, createDto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update shift' })
  @ApiResponse({ status: 200, description: 'Shift updated successfully' })
  async updateShift(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateDto: UpdateShiftDto,
  ) {
    return this.shiftService.updateShift(id, req.user.id, updateDto);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search available shifts' })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
  })
  async searchShifts(@Query() searchDto: ShiftSearchDto) {
    return this.shiftService.searchShifts(searchDto, undefined);
  }

  @Get('my-applications')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get my shift applications' })
  @ApiResponse({
    status: 200,
    description: 'Applications retrieved successfully',
  })
  async getMyApplications(
    @Request() req,
    @Query('status') status?: ApplicationStatus,
  ) {
    return this.shiftService.getMyApplications(req.user.id, status);
  }

  @Get('facility/:facilityId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get facility shifts' })
  @ApiResponse({
    status: 200,
    description: 'Facility shifts retrieved successfully',
  })
  async getFacilityShifts(
    @Param('facilityId', ParseIntPipe) facilityId: number,
    @Request() req,
    @Query('status') status?: ShiftStatus,
  ) {
    return this.shiftService.getFacilityShifts(facilityId, req.user.id, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get shift by ID' })
  @ApiResponse({ status: 200, description: 'Shift retrieved successfully' })
  async getShift(@Param('id', ParseIntPipe) id: number) {
    return this.shiftService.getShift(id);
  }

  @Post('apply')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Apply to a shift' })
  @ApiResponse({
    status: 201,
    description: 'Application submitted successfully',
  })
  async applyToShift(@Request() req, @Body() applyDto: ApplyToShiftDto) {
    return this.shiftService.applyToShift(req.user.id, applyDto);
  }

  @Put('applications/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update shift application (approve/reject)' })
  @ApiResponse({ status: 200, description: 'Application updated successfully' })
  async updateApplication(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateDto: UpdateApplicationDto,
  ) {
    return this.shiftService.updateApplication(id, req.user.id, updateDto);
  }

  @Put(':id/complete')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mark shift as completed' })
  @ApiResponse({ status: 200, description: 'Shift marked as completed' })
  async markShiftCompleted(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    return this.shiftService.markShiftCompleted(id, req.user.id);
  }
}
