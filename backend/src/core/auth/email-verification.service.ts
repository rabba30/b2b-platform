import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EmailVerificationService {
  private readonly VERIFICATION_TOKEN_EXPIRY_MINUTES = 1440; // 24 hours

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private auditService: AuditService,
  ) {}

  async sendVerificationEmail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerified) {
      return { message: 'Email is already verified' };
    }

    // Invalidate any existing tokens for this user
    await this.prisma.emailVerificationToken.deleteMany({
      where: { userId: user.id },
    });

    // Generate verification token
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.VERIFICATION_TOKEN_EXPIRY_MINUTES);

    await this.prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        token,
        email: user.email,
        expiresAt,
      },
    });

    // TODO: Send verification email
    // For now, log the token (in production, send via email service)
    console.log(`Email verification token for ${user.email}: ${token}`);
    console.log(`Verify link: ${this.configService.get('APP_URL')}/auth/verify-email?token=${token}`);

    // Audit log
    await this.auditService.log({
      userId: user.id,
      action: 'EMAIL_VERIFICATION_SENT',
      resource: 'User',
      resourceId: user.id,
      newValues: { email: user.email },
    });

    return { message: 'Verification email has been sent' };
  }

  async verifyEmail(token: string) {
    // Find the token
    const verificationToken = await this.prisma.emailVerificationToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!verificationToken) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    // Check if token is expired
    if (verificationToken.expiresAt < new Date()) {
      throw new BadRequestException('Verification token has expired');
    }

    // Check if token was already used
    if (verificationToken.verifiedAt) {
      return { message: 'Email is already verified' };
    }

    // Verify email
    await this.prisma.user.update({
      where: { id: verificationToken.userId },
      data: {
        emailVerified: true,
        status: 'ACTIVE',
      },
    });

    // Mark token as used
    await this.prisma.emailVerificationToken.update({
      where: { id: verificationToken.id },
      data: { verifiedAt: new Date() },
    });

    // Audit log
    await this.auditService.log({
      userId: verificationToken.userId,
      action: 'EMAIL_VERIFIED',
      resource: 'User',
      resourceId: verificationToken.userId,
      newValues: { email: verificationToken.email },
    });

    return { message: 'Email has been verified successfully' };
  }

  async resendVerification(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerified) {
      return { message: 'Email is already verified' };
    }

    return this.sendVerificationEmail(userId);
  }

  async validateVerificationToken(token: string) {
    const verificationToken = await this.prisma.emailVerificationToken.findUnique({
      where: { token },
    });

    if (!verificationToken) {
      return { valid: false, message: 'Invalid verification token' };
    }

    if (verificationToken.expiresAt < new Date()) {
      return { valid: false, message: 'Verification token has expired' };
    }

    if (verificationToken.verifiedAt) {
      return { valid: false, message: 'Email is already verified' };
    }

    return { valid: true, message: 'Verification token is valid' };
  }
}
