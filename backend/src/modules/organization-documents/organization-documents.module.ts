import { Module } from '@nestjs/common';
import { OrganizationDocumentsService } from './organization-documents.service';
import { OrganizationDocumentsController } from './organization-documents.controller';
import { DatabaseModule } from '../../core/database/database.module';
import { AuditModule } from '../../core/audit/audit.module';

@Module({
  imports: [DatabaseModule, AuditModule],
  controllers: [OrganizationDocumentsController],
  providers: [OrganizationDocumentsService],
  exports: [OrganizationDocumentsService],
})
export class OrganizationDocumentsModule {}
