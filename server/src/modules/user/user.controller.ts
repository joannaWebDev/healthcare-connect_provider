import { Body, Controller, Get, Post, UseGuards, Param } from '@nestjs/common';
import { User } from '@prisma/client';
import { ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/auth.jwt.guard';

import { UserService } from './user.service';

@ApiTags('users')
@Controller('/users')
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getAll(): Promise<User[]> {
    return this.userService.users({});
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.userService.getUserWithProfile(parseInt(id));
  }

  @Post('user')
  async signupUser(
    @Body()
    userData: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      role: string;
    },
  ): Promise<User> {
    return this.userService.createUser({
      ...userData,
      role: userData.role as any,
    });
  }
}
