import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Health Check')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'API is running' })
  getHello(): object {
    return {
      message: 'Healthcare Workforce Management API is running!',
      version: '1.0.0',
      features: [
        'Healthcare Professional Management',
        'Facility Management',
        'Shift Marketplace',
        'Real-time Notifications',
        'Geolocation-based Matching',
      ],
      timestamp: new Date().toISOString(),
    };
  }
}
