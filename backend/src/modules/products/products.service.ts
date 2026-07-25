import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus, Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(
    organizationId: string,
    params: {
      page?: number;
      limit?: number;
      status?: ProductStatus;
      search?: string;
      categoryId?: string;
      brandId?: string;
    },
  ) {
    const { page = 1, limit = 20, status, search, categoryId, brandId } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      organizationId,
      deletedAt: null,
      ...(status && { status }),
      ...(categoryId && { categoryId }),
      ...(brandId && { brandId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
          { barcode: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          unit: { select: { id: true, name: true, symbol: true } },
          images: { where: { isPrimary: true }, take: 1 },
          _count: { select: { variants: true, images: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, organizationId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        category: true,
        brand: true,
        unit: true,
        variants: { where: { deletedAt: null }, orderBy: { createdAt: 'asc' } },
        images: { orderBy: { sortOrder: 'asc' } },
        prices: { orderBy: { minQuantity: 'asc' } },
        inventory: {
          include: { branch: { select: { id: true, name: true, isHeadquarters: true } } },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findBySlug(organizationId: string, slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { organizationId, slug, deletedAt: null },
      include: {
        category: true,
        brand: true,
        unit: true,
        variants: { where: { deletedAt: null } },
        images: { orderBy: { sortOrder: 'asc' } },
        prices: { orderBy: { minQuantity: 'asc' } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(organizationId: string, dto: CreateProductDto, userId: string) {
    // Check slug uniqueness within organization
    const existing = await this.prisma.product.findFirst({
      where: { organizationId, slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException('Product slug already exists in this organization');
    }

    // Validate category exists if provided
    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });
      if (!category || category.deletedAt) {
        throw new NotFoundException('Category not found');
      }
    }

    // Validate brand exists if provided
    if (dto.brandId) {
      const brand = await this.prisma.brand.findUnique({
        where: { id: dto.brandId },
      });
      if (!brand || brand.deletedAt) {
        throw new NotFoundException('Brand not found');
      }
    }

    // Validate unit exists if provided
    if (dto.unitId) {
      const unit = await this.prisma.unit.findUnique({
        where: { id: dto.unitId },
      });
      if (!unit) {
        throw new NotFoundException('Unit not found');
      }
    }

    const product = await this.prisma.product.create({
      data: {
        organizationId,
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        sku: dto.sku,
        barcode: dto.barcode,
        weight: dto.weight,
        width: dto.width,
        height: dto.height,
        depth: dto.depth,
        categoryId: dto.categoryId,
        brandId: dto.brandId,
        unitId: dto.unitId,
        status: dto.status ?? 'DRAFT',
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        unit: { select: { id: true, name: true, symbol: true } },
      },
    });

    // Create default price if provided
    if (dto.price !== undefined) {
      await this.prisma.productPrice.create({
        data: {
          productId: product.id,
          price: dto.price,
          compareAtPrice: dto.compareAtPrice,
          costPrice: dto.costPrice,
          minQuantity: 1,
        },
      });
    }

    await this.auditService.log({
      action: 'PRODUCT_CREATED',
      entity: 'Product',
      entityId: product.id,
      userId,
      details: {
        organizationId,
        name: dto.name,
        slug: dto.slug,
        sku: dto.sku,
      },
    });

    return product;
  }

  async update(id: string, organizationId: string, dto: UpdateProductDto, userId: string) {
    const product = await this.findOne(id, organizationId);

    // Check slug uniqueness if changed
    if (dto.slug && dto.slug !== product.slug) {
      const existing = await this.prisma.product.findFirst({
        where: { organizationId, slug: dto.slug, NOT: { id } },
      });
      if (existing) {
        throw new ConflictException('Product slug already exists');
      }
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.slug && { slug: dto.slug }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.sku !== undefined && { sku: dto.sku }),
        ...(dto.barcode !== undefined && { barcode: dto.barcode }),
        ...(dto.weight !== undefined && { weight: dto.weight }),
        ...(dto.width !== undefined && { width: dto.width }),
        ...(dto.height !== undefined && { height: dto.height }),
        ...(dto.depth !== undefined && { depth: dto.depth }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
        ...(dto.brandId !== undefined && { brandId: dto.brandId }),
        ...(dto.unitId !== undefined && { unitId: dto.unitId }),
        ...(dto.status && { status: dto.status }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.isPublished !== undefined && {
          isPublished: dto.isPublished,
          publishedAt: dto.isPublished ? new Date() : null,
        }),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        unit: { select: { id: true, name: true, symbol: true } },
      },
    });

    await this.auditService.log({
      action: 'PRODUCT_UPDATED',
      entity: 'Product',
      entityId: id,
      userId,
      details: { organizationId, changes: dto },
    });

    return updated;
  }

  async remove(id: string, organizationId: string, userId: string) {
    const product = await this.findOne(id, organizationId);

    await this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.auditService.log({
      action: 'PRODUCT_DELETED',
      entity: 'Product',
      entityId: id,
      userId,
      details: { organizationId, name: product.name, slug: product.slug },
    });

    return { message: 'Product deleted successfully' };
  }

  // Variant management
  async addVariant(productId: string, organizationId: string, dto: any, userId: string) {
    await this.findOne(productId, organizationId);

    const variant = await this.prisma.productVariant.create({
      data: {
        productId,
        name: dto.name,
        sku: dto.sku,
        barcode: dto.barcode,
        price: dto.price,
        compareAtPrice: dto.compareAtPrice,
        costPrice: dto.costPrice,
        stock: dto.stock ?? 0,
      },
    });

    await this.auditService.log({
      action: 'PRODUCT_VARIANT_CREATED',
      entity: 'ProductVariant',
      entityId: variant.id,
      userId,
      details: { productId, name: dto.name },
    });

    return variant;
  }

  async updateVariant(variantId: string, organizationId: string, dto: any, userId: string) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: { select: { organizationId: true } } },
    });

    if (!variant || variant.product.organizationId !== organizationId) {
      throw new NotFoundException('Variant not found');
    }

    const updated = await this.prisma.productVariant.update({
      where: { id: variantId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.sku !== undefined && { sku: dto.sku }),
        ...(dto.barcode !== undefined && { barcode: dto.barcode }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.compareAtPrice !== undefined && { compareAtPrice: dto.compareAtPrice }),
        ...(dto.costPrice !== undefined && { costPrice: dto.costPrice }),
        ...(dto.stock !== undefined && { stock: dto.stock }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });

    await this.auditService.log({
      action: 'PRODUCT_VARIANT_UPDATED',
      entity: 'ProductVariant',
      entityId: variantId,
      userId,
      details: { productId: variant.productId, changes: dto },
    });

    return updated;
  }

  async removeVariant(variantId: string, organizationId: string, userId: string) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: { select: { organizationId: true } } },
    });

    if (!variant || variant.product.organizationId !== organizationId) {
      throw new NotFoundException('Variant not found');
    }

    await this.prisma.productVariant.delete({ where: { id: variantId } });

    await this.auditService.log({
      action: 'PRODUCT_VARIANT_DELETED',
      entity: 'ProductVariant',
      entityId: variantId,
      userId,
      details: { productId: variant.productId, name: variant.name },
    });

    return { message: 'Variant deleted successfully' };
  }
}
