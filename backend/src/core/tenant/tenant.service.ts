import { Injectable, SetMetadata } from '@nestjs/common';

export const TENANT_KEY = 'tenant';
export const RequireTenant = () => SetMetadata(TENANT_KEY, true);

export interface TenantContext {
  organizationId: string;
  organizationType: string;
  userId: string;
  role: string;
}

@Injectable()
export class TenantService {
  private readonly tenantContext = new Map<string, TenantContext>();

  setContext(requestId: string, context: TenantContext) {
    this.tenantContext.set(requestId, context);
  }

  getContext(requestId: string): TenantContext | undefined {
    return this.tenantContext.get(requestId);
  }

  clearContext(requestId: string) {
    this.tenantContext.delete(requestId);
  }

  getOrganizationId(requestId: string): string | undefined {
    return this.tenantContext.get(requestId)?.organizationId;
  }

  isOwner(requestId: string, userId: string): boolean {
    const context = this.tenantContext.get(requestId);
    return context?.userId === userId;
  }

  isAdmin(requestId: string): boolean {
    const context = this.tenantContext.get(requestId);
    return context?.role === 'OWNER' || context?.role === 'ADMIN';
  }

  hasRole(requestId: string, roles: string[]): boolean {
    const context = this.tenantContext.get(requestId);
    return context ? roles.includes(context.role) : false;
  }
}
