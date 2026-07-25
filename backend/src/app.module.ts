import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './core/database/database.module';
import { AuthModule } from './core/auth/auth.module';
import { AuditModule } from './core/audit/audit.module';
import { LoggerModule } from './core/logger/logger.module';
import { RBACModule } from './core/rbac/rbac.module';
import { TenantModule } from './core/tenant/tenant.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { BranchesModule } from './modules/branches/branches.module';
import { OrganizationDocumentsModule } from './modules/organization-documents/organization-documents.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { BrandsModule } from './modules/brands/brands.module';
import { UnitsModule } from './modules/units/units.module';
import { ProductsModule } from './modules/products/products.module';
import { FactoryModule } from './modules/factory/factory.module';
import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TenantMiddleware } from './core/tenant/tenant.middleware';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Core modules
    DatabaseModule,
    LoggerModule,
    AuditModule,
    AuthModule,
    RBACModule,
    TenantModule,

    // Business modules
    UsersModule,
    RolesModule,
    PermissionsModule,
    OrganizationsModule,
    BranchesModule,
    OrganizationDocumentsModule,
    CategoriesModule,
    BrandsModule,
    UnitsModule,
    ProductsModule,
    FactoryModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .forRoutes('organizations', 'branches', 'organization-documents', 'products', 'factory');
  }
}
