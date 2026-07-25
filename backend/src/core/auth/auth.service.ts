import { Injectable, UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserStatus } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly MAX_FAILED_ATTEMPTS = 5;
  private readonly LOCKOUT_DURATION_MINUTES = 30;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private auditService: AuditService,
  ) {}

  async register(dto: RegisterDto, ip?: string, userAgent?: string) {
    // Check if email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Check if phone already exists
    if (dto.phone) {
      const existingPhone = await this.prisma.user.findUnique({
        where: { phone: dto.phone },
      });

      if (existingPhone) {
        throw new ConflictException('Phone number already registered');
      }
    }

    // Hash password
    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        phone: dto.phone,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        status: UserStatus.PENDING,
      },
    });

    // Audit log
    await this.auditService.log({
      action: 'USER_REGISTERED',
      resource: 'User',
      resourceId: user.id,
      newValues: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      ipAddress: ip,
      userAgent,
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email);

    // Create session
    await this.createSession(user.id, tokens.refreshToken, ip, userAgent);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto, ip?: string, userAgent?: string) {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      // Log failed attempt
      await this.logLoginAttempt(dto.email, null, 'FAILED', 'User not found', ip, userAgent);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.logLoginAttempt(dto.email, user.id, 'LOCKED_OUT', 'Account locked', ip, userAgent);
      throw new UnauthorizedException('Account is locked. Please try again later.');
    }

    // Check if account is active
    if (user.status !== UserStatus.ACTIVE && user.status !== UserStatus.PENDING) {
      await this.logLoginAttempt(dto.email, user.id, 'FAILED', `Account status: ${user.status}`, ip, userAgent);
      throw new UnauthorizedException('Account is not active');
    }

    // Verify password
    const isPasswordValid = await argon2.verify(user.passwordHash, dto.password);

    if (!isPasswordValid) {
      // Increment failed attempts
      const failedAttempts = user.failedAttempts + 1;
      const shouldLock = failedAttempts >= this.MAX_FAILED_ATTEMPTS;

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedAttempts,
          lockedUntil: shouldLock
            ? new Date(Date.now() + this.LOCKOUT_DURATION_MINUTES * 60 * 1000)
            : null,
        },
      });

      await this.logLoginAttempt(dto.email, user.id, 'FAILED', 'Invalid password', ip, userAgent);

      if (shouldLock) {
        await this.auditService.log({
          userId: user.id,
          action: 'ACCOUNT_LOCKED',
          resource: 'User',
          resourceId: user.id,
          newValues: { reason: 'Too many failed attempts' },
          ipAddress: ip,
          userAgent,
        });
      }

      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset failed attempts on successful login
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    // Log successful login
    await this.logLoginAttempt(dto.email, user.id, 'SUCCESS', null, ip, userAgent);

    // Audit log
    await this.auditService.log({
      userId: user.id,
      action: 'USER_LOGIN',
      resource: 'User',
      resourceId: user.id,
      ipAddress: ip,
      userAgent,
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email);

    // Create session
    await this.createSession(user.id, tokens.refreshToken, ip, userAgent);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
      },
      ...tokens,
    };
  }

  async logout(userId: string, refreshToken?: string) {
    // Delete session
    if (refreshToken) {
      await this.prisma.session.deleteMany({
        where: {
          userId,
          refreshToken,
        },
      });
    } else {
      // Delete all sessions for user
      await this.prisma.session.deleteMany({
        where: { userId },
      });
    }

    // Audit log
    await this.auditService.log({
      userId,
      action: 'USER_LOGOUT',
      resource: 'User',
      resourceId: userId,
    });

    return { message: 'Logged out successfully' };
  }

  async refreshTokens(refreshToken: string, ip?: string, userAgent?: string) {
    // Find session
    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Check if session expired
    if (session.expiresAt < new Date()) {
      await this.prisma.session.delete({
        where: { id: session.id },
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    // Check if user is still active
    if (session.user.status !== UserStatus.ACTIVE && session.user.status !== UserStatus.PENDING) {
      throw new UnauthorizedException('Account is not active');
    }

    // Generate new tokens
    const tokens = await this.generateTokens(session.user.id, session.user.email);

    // Update session
    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        refreshToken: tokens.refreshToken,
        lastUsedAt: new Date(),
        ipAddress: ip,
        userAgent,
      },
    });

    return tokens;
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        avatar: true,
        status: true,
        emailVerified: true,
        phoneVerified: true,
        lastLoginAt: true,
        createdAt: true,
        roles: {
          select: {
            role: {
              select: {
                id: true,
                name: true,
                permissions: {
                  select: {
                    permission: {
                      select: {
                        id: true,
                        name: true,
                        module: true,
                        action: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get<string>('JWT_EXPIRATION', '15m'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async createSession(userId: string, refreshToken: string, ip?: string, userAgent?: string) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    return this.prisma.session.create({
      data: {
        userId,
        refreshToken,
        ipAddress: ip,
        userAgent,
        expiresAt,
      },
    });
  }

  private async logLoginAttempt(
    email: string,
    userId: string | null,
    status: 'SUCCESS' | 'FAILED' | 'LOCKED_OUT',
    failureReason: string | null,
    ip?: string,
    userAgent?: string,
  ) {
    const data: any = {
      email,
      status,
      failureReason,
      ipAddress: ip,
      userAgent,
    };

    if (userId) {
      data.userId = userId;
    } else {
      // For failed attempts with non-existent users, we need a valid userId
      // Skip logging or use a system user ID
      return;
    }

    return this.prisma.loginHistory.create({ data });
  }
}
