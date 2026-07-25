import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UnitsService } from './units.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { CurrentUser } from '../../core/common/decorators/current-user.decorator';
import { RequirePermissions } from '../../core/rbac/permissions.decorator';
import { PermissionsGuard } from '../../core/rbac/permissions.guard';

@ApiTags('Units')
@Controller('units')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@ApiBearerAuth()
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Get()
  @RequirePermissions('units.view')
  @ApiOperation({ summary: 'Get all units' })
  @ApiResponse({ status: 200, description: 'Units list' })
  async findAll() {
    return this.unitsService.findAll();
  }

  @Get(':id')
  @RequirePermissions('units.view')
  @ApiOperation({ summary: 'Get unit by ID' })
  @ApiResponse({ status: 200, description: 'Unit details' })
  @ApiResponse({ status: 404, description: 'Unit not found' })
  async findOne(@Param('id') id: string) {
    return this.unitsService.findOne(id);
  }

  @Post()
  @RequirePermissions('units.create')
  @ApiOperation({ summary: 'Create a new unit' })
  @ApiResponse({ status: 201, description: 'Unit created' })
  @ApiResponse({ status: 409, description: 'Unit already exists' })
  async create(
    @Body() dto: CreateUnitDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.unitsService.create(dto, userId);
  }

  @Put(':id')
  @RequirePermissions('units.update')
  @ApiOperation({ summary: 'Update unit' })
  @ApiResponse({ status: 200, description: 'Unit updated' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUnitDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.unitsService.update(id, dto, userId);
  }

  @Delete(':id')
  @RequirePermissions('units.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete unit' })
  @ApiResponse({ status: 200, description: 'Unit deleted' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.unitsService.remove(id, userId);
  }
}
