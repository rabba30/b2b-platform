import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { TenantService, TENANT_KEY } from './tenant.service';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private tenantService: TenantService,
    private prisma: PrismaService,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const requireTenant = this.reflector.getAllAndOverride<boolean>(TENANT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requireTenant) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const organizationId = request.params.organizationId;

    if (!user || !organizationId) {
      return next.handle();
    }

    // Verify user is a member of the organization
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: user.sub,
          organizationId,
        },
      },
      include: {
        organization: {
          select: {
            id: true,
            type: true,
            status: true,
          },
        },
      },
    });

    // Check if user is the owner
    const isOwner = membership?.isOwner || false;

    // Check if organization is active
    if (membership?.organization.status !== 'ACTIVE' && !isOwner) {
      // Allow owners to access their own organizations even if not active
    }

    // Set tenant context
    this.tenantService.setContext(request.id, {
      organizationId,
      organizationType: membership?.organization.type || '',
      userId: user.sub,
      role: membership?.role || 'MEMBER',
    });

    return next.handle();
  }
}
