import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FactoryService } from './factory.service';
import { CurrentUser } from '../../core/common/decorators/current-user.decorator';
import { RequirePermissions } from '../../core/rbac/permissions.decorator';
import { PermissionsGuard } from '../../core/rbac/permissions.guard';
import { TenantGuard } from '../../core/tenant/tenant.guard';
import { RequireTenant } from '../../core/tenant/tenant.service';

@ApiTags('Factory')
@Controller('factory/:organizationId')
@UseGuards(AuthGuard('jwt'), PermissionsGuard, TenantGuard)
@ApiBearerAuth()
export class FactoryController {
  constructor(private readonly factoryService: FactoryService) {}

  // Dashboard
  @Get('dashboard')
  @RequireTenant()
  @RequirePermissions('factories.view')
  @ApiOperation({ summary: 'Get factory dashboard' })
  @ApiResponse({ status: 200, description: 'Factory dashboard data' })
  async getDashboard(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.factoryService.getDashboard(organizationId, userId);
  }

  // Profile
  @Get('profile')
  @RequireTenant()
  @RequirePermissions('factories.view')
  @ApiOperation({ summary: 'Get factory profile' })
  @ApiResponse({ status: 200, description: 'Factory profile' })
  async getProfile(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.factoryService.getProfile(organizationId, userId);
  }

  @Put('profile')
  @RequireTenant()
  @RequirePermissions('factories.update')
  @ApiOperation({ summary: 'Update factory profile' })
  @ApiResponse({ status: 200, description: 'Factory profile updated' })
  async updateProfile(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: {
      name?: string;
      description?: string;
      logo?: string;
      website?: string;
      email?: string;
      phone?: string;
      address?: string;
      province?: string;
      city?: string;
      postalCode?: string;
    },
  ) {
    return this.factoryService.updateProfile(organizationId, userId, dto);
  }

  // Legal Info
  @Put('legal')
  @RequireTenant()
  @RequirePermissions('factories.update')
  @ApiOperation({ summary: 'Update factory legal information' })
  @ApiResponse({ status: 200, description: 'Legal info updated' })
  async updateLegalInfo(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: {
      legalName?: string;
      nationalId?: string;
      economicCode?: string;
      registrationNumber?: string;
    },
  ) {
    return this.factoryService.updateLegalInfo(organizationId, userId, dto);
  }

  // Bank Info
  @Put('bank')
  @RequireTenant()
  @RequirePermissions('factories.update')
  @ApiOperation({ summary: 'Update factory bank information' })
  @ApiResponse({ status: 200, description: 'Bank info updated' })
  async updateBankInfo(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: {
      bankName?: string;
      bankAccountNumber?: string;
      bankCardNumber?: string;
      bankShebaNumber?: string;
    },
  ) {
    return this.factoryService.updateBankInfo(organizationId, userId, dto);
  }

  // Settings
  @Put('settings')
  @RequireTenant()
  @RequirePermissions('factories.update')
  @ApiOperation({ summary: 'Update factory settings' })
  @ApiResponse({ status: 200, description: 'Settings updated' })
  async updateSettings(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
    @Body() settings: Record<string, any>,
  ) {
    return this.factoryService.updateSettings(organizationId, userId, settings);
  }

  // Members
  @Get('members')
  @RequireTenant()
  @RequirePermissions('factories.view')
  @ApiOperation({ summary: 'Get factory members' })
  @ApiResponse({ status: 200, description: 'Factory members' })
  async getMembers(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.factoryService.getMembers(organizationId, userId);
  }

  @Post('members')
  @RequireTenant()
  @RequirePermissions('organizations.manage_members')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add member to factory' })
  @ApiResponse({ status: 201, description: 'Member added' })
  async addMember(
    @Param('organizationId') organizationId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: { email: string; role: string },
  ) {
    return this.factoryService.addMember(organizationId, userId, dto);
  }

  @Put('members/:memberId/role')
  @RequireTenant()
  @RequirePermissions('organizations.manage_members')
  @ApiOperation({ summary: 'Update member role' })
  @ApiResponse({ status: 200, description: 'Member role updated' })
  async updateMemberRole(
    @Param('organizationId') organizationId: string,
    @Param('memberId') memberId: string,
    @CurrentUser('sub') userId: string,
    @Body('role') role: string,
  ) {
    return this.factoryService.updateMemberRole(organizationId, userId, memberId, role);
  }

  @Delete('members/:memberId')
  @RequireTenant()
  @RequirePermissions('organizations.manage_members')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove member from factory' })
  @ApiResponse({ status: 200, description: 'Member removed' })
  async removeMember(
    @Param('organizationId') organizationId: string,
    @Param('memberId') memberId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.factoryService.removeMember(organizationId, userId, memberId);
  }
}
