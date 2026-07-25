import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private tenantService: TenantService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Extract organization ID from various sources
    const organizationId = this.extractOrganizationId(req);

    if (organizationId && req.user) {
      // Set basic tenant context (will be enriched by interceptor if needed)
      this.tenantService.setContext(req.id, {
        organizationId,
        organizationType: '',
        userId: (req.user as any).sub,
        role: 'MEMBER',
      });
    }

    next();
  }

  private extractOrganizationId(req: Request): string | undefined {
    // 1. From URL params
    if (req.params.organizationId) {
      return req.params.organizationId;
    }

    // 2. From query params
    if (req.query.organizationId) {
      return req.query.organizationId as string;
    }

    // 3. From headers
    const orgHeader = req.headers['x-organization-id'];
    if (orgHeader) {
      return orgHeader as string;
    }

    // 4. From JWT payload (if organization is included)
    if (req.user && (req.user as any).organizationId) {
      return (req.user as any).organizationId;
    }

    return undefined;
  }
}
