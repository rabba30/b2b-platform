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
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { CurrentUser } from '../../core/common/decorators/current-user.decorator';
import { RequirePermissions } from '../../core/rbac/permissions.decorator';
import { PermissionsGuard } from '../../core/rbac/permissions.guard';
import { TenantGuard } from '../../core/tenant/tenant.guard';
import { RequireTenant } from '../../core/tenant/tenant.service';

@ApiTags('Branches')
@Controller('organizations/:organizationId/branches')
@UseGuards(AuthGuard('jwt'), PermissionsGuard, TenantGuard)
@ApiBearerAuth()
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Get()
  @RequireTenant()
  @RequirePermissions('branches.view')
  @ApiOperation({ summary: 'Get all branches of an organization' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Branches list' })
  async findAll(
    @Param('organizationId') organizationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.branchesService.findAll(organizationId, { page, limit });
  }

  @Get(':id')
  @RequireTenant()
  @RequirePermissions('branches.view')
  @ApiOperation({ summary: 'Get branch by ID' })
  @ApiResponse({ status: 200, description: 'Branch details' })
  @ApiResponse({ status: 404, description: 'Branch not found' })
  async findOne(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
  ) {
    return this.branchesService.findOne(id, organizationId);
  }

  @Post()
  @RequireTenant()
  @RequirePermissions('branches.create')
  @ApiOperation({ summary: 'Create a new branch' })
  @ApiResponse({ status: 201, description: 'Branch created' })
  @ApiResponse({ status: 409, description: 'Branch code already exists' })
  async create(
    @Param('organizationId') organizationId: string,
    @Body() dto: CreateBranchDto,
    @CurrentUser('sub') createdBy: string,
  ) {
    return this.branchesService.create(organizationId, dto, createdBy);
  }

  @Put(':id')
  @RequireTenant()
  @RequirePermissions('branches.update')
  @ApiOperation({ summary: 'Update branch' })
  @ApiResponse({ status: 200, description: 'Branch updated' })
  @ApiResponse({ status: 404, description: 'Branch not found' })
  async update(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @Body() dto: UpdateBranchDto,
    @CurrentUser('sub') updatedBy: string,
  ) {
    return this.branchesService.update(id, organizationId, dto, updatedBy);
  }

  @Delete(':id')
  @RequireTenant()
  @RequirePermissions('branches.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete branch' })
  @ApiResponse({ status: 200, description: 'Branch deleted' })
  @ApiResponse({ status: 404, description: 'Branch not found' })
  async remove(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @CurrentUser('sub') deletedBy: string,
  ) {
    return this.branchesService.remove(id, organizationId, deletedBy);
  }
}
