import { Module, Global } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { TenantInterceptor } from './tenant.interceptor';
import { TenantGuard } from './tenant.guard';
import { TenantMiddleware } from './tenant.middleware';
import { DataIsolationService } from './data-isolation.service';
import { DatabaseModule } from '../database/database.module';

@Global()
@Module({
  imports: [DatabaseModule],
  providers: [TenantService, TenantInterceptor, TenantGuard, TenantMiddleware, DataIsolationService],
  exports: [TenantService, TenantInterceptor, TenantGuard, TenantMiddleware, DataIsolationService],
})
export class TenantModule {}
