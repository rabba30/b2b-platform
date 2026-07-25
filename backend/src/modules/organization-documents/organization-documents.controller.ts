import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { OrganizationDocumentsService } from './organization-documents.service';
import { CreateOrganizationDocumentDto } from './dto/create-organization-document.dto';
import { UpdateOrganizationDocumentDto } from './dto/update-organization-document.dto';
import { CurrentUser } from '../../core/common/decorators/current-user.decorator';
import { RequirePermissions } from '../../core/rbac/permissions.decorator';
import { PermissionsGuard } from '../../core/rbac/permissions.guard';
import { TenantGuard } from '../../core/tenant/tenant.guard';
import { RequireTenant } from '../../core/tenant/tenant.service';
import { DocumentType, DocumentStatus } from '@prisma/client';

@ApiTags('Organization Documents')
@Controller('organizations/:organizationId/documents')
@UseGuards(AuthGuard('jwt'), PermissionsGuard, TenantGuard)
@ApiBearerAuth()
export class OrganizationDocumentsController {
  constructor(
    private readonly documentsService: OrganizationDocumentsService,
  ) {}

  @Get()
  @RequireTenant()
  @RequirePermissions('organization_documents.view')
  @ApiOperation({ summary: 'Get all documents of an organization' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, enum: DocumentType })
  @ApiQuery({ name: 'status', required: false, enum: DocumentStatus })
  @ApiResponse({ status: 200, description: 'Documents list' })
  async findAll(
    @Param('organizationId') organizationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: DocumentType,
    @Query('status') status?: DocumentStatus,
  ) {
    return this.documentsService.findAll(organizationId, {
      page,
      limit,
      type,
      status,
    });
  }

  @Get(':id')
  @RequireTenant()
  @RequirePermissions('organization_documents.view')
  @ApiOperation({ summary: 'Get document by ID' })
  @ApiResponse({ status: 200, description: 'Document details' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async findOne(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
  ) {
    return this.documentsService.findOne(id, organizationId);
  }

  @Post()
  @RequireTenant()
  @RequirePermissions('organization_documents.upload')
  @ApiOperation({ summary: 'Upload a new document' })
  @ApiResponse({ status: 201, description: 'Document uploaded' })
  async create(
    @Param('organizationId') organizationId: string,
    @Body() dto: CreateOrganizationDocumentDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.documentsService.create(organizationId, dto, userId);
  }

  @Put(':id')
  @RequireTenant()
  @RequirePermissions('organization_documents.upload')
  @ApiOperation({ summary: 'Update document' })
  @ApiResponse({ status: 200, description: 'Document updated' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async update(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @Body() dto: UpdateOrganizationDocumentDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.documentsService.update(id, organizationId, dto, userId);
  }

  @Delete(':id')
  @RequireTenant()
  @RequirePermissions('organization_documents.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete document' })
  @ApiResponse({ status: 200, description: 'Document deleted' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async remove(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.documentsService.remove(id, organizationId, userId);
  }

  @Post(':id/verify')
  @RequireTenant()
  @RequirePermissions('organization_documents.verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify document (approve/reject)' })
  @ApiResponse({ status: 200, description: 'Document verified' })
  async verify(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @Body('status') status: DocumentStatus.APPROVED | DocumentStatus.REJECTED,
    @CurrentUser('sub') verifiedBy: string,
  ) {
    return this.documentsService.verify(id, organizationId, status, verifiedBy);
  }
}
