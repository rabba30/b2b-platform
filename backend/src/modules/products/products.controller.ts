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
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CurrentUser } from '../../core/common/decorators/current-user.decorator';
import { RequirePermissions } from '../../core/rbac/permissions.decorator';
import { PermissionsGuard } from '../../core/rbac/permissions.guard';
import { TenantGuard } from '../../core/tenant/tenant.guard';
import { RequireTenant } from '../../core/tenant/tenant.service';
import { ProductStatus } from '@prisma/client';

@ApiTags('Products')
@Controller('organizations/:organizationId/products')
@UseGuards(AuthGuard('jwt'), PermissionsGuard, TenantGuard)
@ApiBearerAuth()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @RequireTenant()
  @RequirePermissions('products.view')
  @ApiOperation({ summary: 'Get all products of an organization' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ProductStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'brandId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Products list' })
  async findAll(
    @Param('organizationId') organizationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ProductStatus,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('brandId') brandId?: string,
  ) {
    return this.productsService.findAll(organizationId, {
      page,
      limit,
      status,
      search,
      categoryId,
      brandId,
    });
  }

  @Get(':id')
  @RequireTenant()
  @RequirePermissions('products.view')
  @ApiOperation({ summary: 'Get product by ID' })
  @ApiResponse({ status: 200, description: 'Product details' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findOne(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
  ) {
    return this.productsService.findOne(id, organizationId);
  }

  @Get('slug/:slug')
  @RequireTenant()
  @RequirePermissions('products.view')
  @ApiOperation({ summary: 'Get product by slug' })
  @ApiResponse({ status: 200, description: 'Product details' })
  async findBySlug(
    @Param('organizationId') organizationId: string,
    @Param('slug') slug: string,
  ) {
    return this.productsService.findBySlug(organizationId, slug);
  }

  @Post()
  @RequireTenant()
  @RequirePermissions('products.create')
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created' })
  @ApiResponse({ status: 409, description: 'Slug already exists' })
  async create(
    @Param('organizationId') organizationId: string,
    @Body() dto: CreateProductDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.productsService.create(organizationId, dto, userId);
  }

  @Put(':id')
  @RequireTenant()
  @RequirePermissions('products.update')
  @ApiOperation({ summary: 'Update product' })
  @ApiResponse({ status: 200, description: 'Product updated' })
  async update(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.productsService.update(id, organizationId, dto, userId);
  }

  @Delete(':id')
  @RequireTenant()
  @RequirePermissions('products.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete product' })
  @ApiResponse({ status: 200, description: 'Product deleted' })
  async remove(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.productsService.remove(id, organizationId, userId);
  }

  // Variant endpoints
  @Post(':id/variants')
  @RequireTenant()
  @RequirePermissions('products.create')
  @ApiOperation({ summary: 'Add variant to product' })
  @ApiResponse({ status: 201, description: 'Variant created' })
  async addVariant(
    @Param('organizationId') organizationId: string,
    @Param('id') id: string,
    @Body() dto: any,
    @CurrentUser('sub') userId: string,
  ) {
    return this.productsService.addVariant(id, organizationId, dto, userId);
  }

  @Put(':productId/variants/:variantId')
  @RequireTenant()
  @RequirePermissions('products.update')
  @ApiOperation({ summary: 'Update product variant' })
  @ApiResponse({ status: 200, description: 'Variant updated' })
  async updateVariant(
    @Param('organizationId') organizationId: string,
    @Param('variantId') variantId: string,
    @Body() dto: any,
    @CurrentUser('sub') userId: string,
  ) {
    return this.productsService.updateVariant(variantId, organizationId, dto, userId);
  }

  @Delete(':productId/variants/:variantId')
  @RequireTenant()
  @RequirePermissions('products.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete product variant' })
  @ApiResponse({ status: 200, description: 'Variant deleted' })
  async removeVariant(
    @Param('organizationId') organizationId: string,
    @Param('variantId') variantId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.productsService.removeVariant(variantId, organizationId, userId);
  }
}
