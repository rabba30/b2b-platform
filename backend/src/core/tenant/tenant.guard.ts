import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TenantService, TENANT_KEY } from './tenant.service';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private tenantService: TenantService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requireTenant = this.reflector.getAllAndOverride<boolean>(TENANT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requireTenant) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const organizationId = request.params.organizationId;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (!organizationId) {
      throw new ForbiddenException('Organization ID not provided');
    }

    // Check if user is SUPER_ADMIN (bypass tenant check)
    if (user.roles?.includes('SUPER_ADMIN')) {
      return true;
    }

    // Verify user is a member of the organization
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: user.sub,
          organizationId,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this organization');
    }

    // Check if user is the owner or has required role
    const context = this.tenantService.getContext(request.id);
    if (context) {
      // Context already set by interceptor
      return true;
    }

    // Set context if not already set
    this.tenantService.setContext(request.id, {
      organizationId,
      organizationType: '',
      userId: user.sub,
      role: membership.role,
    });

    return true;
  }
}
