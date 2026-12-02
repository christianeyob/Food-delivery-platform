// backend/src/users/user.controller.ts
import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Session, AllowAnonymous } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { UserService } from './user.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { PrismaService } from '../database/prisma.service';

// ✅ Define Multer file type locally
interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer: Buffer;
}

@Controller('api/users')
export class UsersController {
  constructor(
    private readonly userService: UserService,
    private readonly prisma: PrismaService,
  ) {}

  // Get basic auth info with full user data including role
  @Get('me')
  async getMe(@Session() session: UserSession) {
    console.log('🔍 [UsersController] getMe called');
    console.log('🔍 [UsersController] Session user:', session.user);

    // Fetch full user from database with role
    const user = await this.prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        addressLine1: true,
        addressLine2: true,
        city: true,
        postalCode: true,
        role: true,
        emailVerified: true,
        image: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    console.log('🔍 [UsersController] User from DB:', user);

    return {
      user,
      sessionId: session.session.id,
    };
  }

  // Get full profile with all fields
  @Get('profile')
  async getProfile(@Session() session: UserSession) {
    const profile = await this.userService.getProfile(session.user.id);
    return { user: profile };
  }

  // Update profile
  @Put('profile')
  async updateProfile(
    @Session() session: UserSession,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const profile = await this.userService.updateProfile(
      session.user.id,
      updateProfileDto,
    );
    return { user: profile };
  }

  // Change password
  @Post('change-password')
  async changePassword(
    @Session() session: UserSession,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.userService.changePassword(session.user.id, changePasswordDto);
  }

  // Upload profile image - ✅ Fixed Multer type
  @Post('profile/image')
  @UseInterceptors(FileInterceptor('image'))
  async uploadImage(
    @Session() session: UserSession,
    @UploadedFile() file: MulterFile, // ✅ Use local interface instead of Express.Multer.File
  ) {
    const imageUrl = `/uploads/${file.filename}`;
    const profile = await this.userService.uploadImage(
      session.user.id,
      imageUrl,
    );
    return { user: profile };
  }

  // Get user addresses
  @Get('addresses')
  async getAddresses(@Session() session: UserSession) {
    const addresses = await this.userService.getAddresses(session.user.id);
    return { addresses };
  }

  // Add new address
  @Post('addresses')
  async addAddress(@Session() session: UserSession, @Body() addressData: any) {
    const address = await this.userService.addAddress(
      session.user.id,
      addressData,
    );
    return { address };
  }

  @Get('public')
  @AllowAnonymous()
  publicInfo() {
    return {
      message: 'Public information',
      timestamp: new Date().toISOString(),
    };
  }
}
