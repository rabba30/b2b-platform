import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { TenantService } from './tenant.service';

@Injectable()
export class DataIsolationService {
  constructor(private tenantService: TenantService) {}

  /**
   * Create a where clause that filters by organization ID
   * This ensures multi-tenant data isolation
   */
  createOrganizationFilter(requestId: string): Prisma.OrganizationWhereInput {
    const organizationId = this.tenantService.getOrganizationId(requestId);
    if (!organizationId) {
      throw new Error('Organization ID not found in tenant context');
    }
    return { id: organizationId };
  }

  /**
   * Create a where clause for organization members
   */
  createMemberFilter(requestId: string): Prisma.OrganizationMemberWhereInput {
    const organizationId = this.tenantService.getOrganizationId(requestId);
    if (!organizationId) {
      throw new Error('Organization ID not found in tenant context');
    }
    return { organizationId };
  }

  /**
   * Create a where clause for branches
   */
  createBranchFilter(requestId: string): Prisma.BranchWhereInput {
    const organizationId = this.tenantService.getOrganizationId(requestId);
    if (!organizationId) {
      throw new Error('Organization ID not found in tenant context');
    }
    return { organizationId };
  }

  /**
   * Create a where clause for products
   */
  createProductFilter(requestId: string): Prisma.ProductWhereInput {
    const organizationId = this.tenantService.getOrganizationId(requestId);
    if (!organizationId) {
      throw new Error('Organization ID not found in tenant context');
    }
    return { organizationId };
  }

  /**
   * Create a where clause for orders
   */
  createOrderFilter(requestId: string): Prisma.OrderWhereInput {
    const organizationId = this.tenantService.getOrganizationId(requestId);
    if (!organizationId) {
      throw new Error('Organization ID not found in tenant context');
    }
    return {
      OR: [
        { factoryId: organizationId },
        { storeId: organizationId },
      ],
    };
  }

  /**
   * Create a where clause for invoices
   */
  createInvoiceFilter(requestId: string): Prisma.InvoiceWhereInput {
    const organizationId = this.tenantService.getOrganizationId(requestId);
    if (!organizationId) {
      throw new Error('Organization ID not found in tenant context');
    }
    return {
      OR: [
        { factoryId: organizationId },
        { storeId: organizationId },
      ],
    };
  }

  /**
   * Check if user can access organization
   */
  canAccessOrganization(requestId: string, organizationId: string): boolean {
    const contextOrganizationId = this.tenantService.getOrganizationId(requestId);
    return contextOrganizationId === organizationId;
  }

  /**
   * Check if user is owner of organization
   */
  isOwner(requestId: string, userId: string): boolean {
    return this.tenantService.isOwner(requestId, userId);
  }

  /**
   * Check if user is admin of organization
   */
  isAdmin(requestId: string): boolean {
    return this.tenantService.isAdmin(requestId);
  }

  /**
   * Check if user has required role
   */
  hasRole(requestId: string, roles: string[]): boolean {
    return this.tenantService.hasRole(requestId, roles);
  }
}
