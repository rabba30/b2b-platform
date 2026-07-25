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
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { CurrentUser } from '../../core/common/decorators/current-user.decorator';
import { OrganizationType, OrganizationStatus } from '@prisma/client';
import { Roles } from '../../core/rbac/roles.decorator';
import { RequirePermissions } from '../../core/rbac/permissions.decorator';
import { PermissionsGuard } from '../../core/rbac/permissions.guard';
import { TenantGuard } from '../../core/tenant/tenant.guard';
import { RequireTenant } from '../../core/tenant/tenant.service';

@ApiTags('Organizations')
@Controller('organizations')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@ApiBearerAuth()
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  @UseGuards(TenantGuard)
  @RequirePermissions('organizations.view')
  @ApiOperation({ summary: 'Get all organizations' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, enum: OrganizationType })
  @ApiQuery({ name: 'status', required: false, enum: OrganizationStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Organizations list' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: OrganizationType,
    @Query('status') status?: OrganizationStatus,
    @Query('search') search?: string,
  ) {
    return this.organizationsService.findAll({ page, limit, type, status, search });
  }

  @Get('my')
  @RequirePermissions('organizations.view')
  @ApiOperation({ summary: 'Get my organizations' })
  @ApiResponse({ status: 200, description: 'My organizations' })
  async getMyOrganizations(@CurrentUser('sub') userId: string) {
    return this.organizationsService.getMyOrganizations(userId);
  }

  @Get(':id')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.view')
  @ApiOperation({ summary: 'Get organization by ID' })
  @ApiResponse({ status: 200, description: 'Organization details' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async findOne(@Param('id') id: string) {
    return this.organizationsService.findOne(id);
  }

  @Post()
  @RequirePermissions('organizations.create')
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiResponse({ status: 201, description: 'Organization created' })
  @ApiResponse({ status: 409, description: 'Slug or national ID already exists' })
  async create(
    @Body() dto: CreateOrganizationDto,
    @CurrentUser('sub') ownerId: string,
  ) {
    return this.organizationsService.create(dto, ownerId);
  }

  @Put(':id')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.update')
  @ApiOperation({ summary: 'Update organization' })
  @ApiResponse({ status: 200, description: 'Organization updated' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateOrganizationDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.organizationsService.update(id, dto, userId);
  }

  @Delete(':id')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete organization' })
  @ApiResponse({ status: 200, description: 'Organization deleted' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.organizationsService.remove(id, userId);
  }

  @Post(':id/approve')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.approve')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve organization' })
  @ApiResponse({ status: 200, description: 'Organization approved' })
  async approve(
    @Param('id') id: string,
    @CurrentUser('sub') approvedBy: string,
  ) {
    return this.organizationsService.approve(id, approvedBy);
  }

  @Post(':id/reject')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.approve')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject organization' })
  @ApiResponse({ status: 200, description: 'Organization rejected' })
  async reject(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentUser('sub') rejectedBy: string,
  ) {
    return this.organizationsService.reject(id, rejectedBy, reason);
  }

  @Post(':id/suspend')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.update')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend organization' })
  @ApiResponse({ status: 200, description: 'Organization suspended' })
  async suspend(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentUser('sub') suspendedBy: string,
  ) {
    return this.organizationsService.suspend(id, suspendedBy, reason);
  }

  @Post(':id/members')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.manage_members')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add member to organization' })
  @ApiResponse({ status: 200, description: 'Member added' })
  async addMember(
    @Param('id') id: string,
    @Body('userId') userId: string,
    @Body('role') role: string,
    @CurrentUser('sub') addedBy: string,
  ) {
    return this.organizationsService.addMember(id, userId, role, addedBy);
  }

  @Delete(':id/members/:userId')
  @UseGuards(TenantGuard)
  @RequireTenant()
  @RequirePermissions('organizations.manage_members')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove member from organization' })
  @ApiResponse({ status: 200, description: 'Member removed' })
  async removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @CurrentUser('sub') removedBy: string,
  ) {
    return this.organizationsService.removeMember(id, userId, removedBy);
  }
}
