import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { BrandStatus, Prisma } from '@prisma/client';

@Injectable()
export class BrandsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    status?: BrandStatus;
    search?: string;
  }) {
    const { page = 1, limit = 50, status, search } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.BrandWhereInput = {
      deletedAt: null,
      ...(status && { status }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [brands, total] = await Promise.all([
      this.prisma.brand.findMany({
        where,
        include: { _count: { select: { products: true } } },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.brand.count({ where }),
    ]);

    return {
      data: brands,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!brand || brand.deletedAt) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async findBySlug(slug: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { slug },
      include: { _count: { select: { products: true } } },
    });

    if (!brand || brand.deletedAt) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async create(dto: CreateBrandDto, userId: string) {
    const existing = await this.prisma.brand.findUnique({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException('Slug already exists');
    }

    const brand = await this.prisma.brand.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        logo: dto.logo,
        website: dto.website,
      },
    });

    await this.auditService.log({
      action: 'BRAND_CREATED',
      entity: 'Brand',
      entityId: brand.id,
      userId,
      details: { name: dto.name, slug: dto.slug },
    });

    return brand;
  }

  async update(id: string, dto: UpdateBrandDto, userId: string) {
    const brand = await this.findOne(id);

    if (dto.slug && dto.slug !== brand.slug) {
      const existing = await this.prisma.brand.findUnique({
        where: { slug: dto.slug },
      });
      if (existing) {
        throw new ConflictException('Slug already exists');
      }
    }

    const updated = await this.prisma.brand.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.slug && { slug: dto.slug }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.logo !== undefined && { logo: dto.logo }),
        ...(dto.website !== undefined && { website: dto.website }),
        ...(dto.status && { status: dto.status }),
      },
    });

    await this.auditService.log({
      action: 'BRAND_UPDATED',
      entity: 'Brand',
      entityId: id,
      userId,
      details: { changes: dto },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const brand = await this.findOne(id);

    if (brand._count.products > 0) {
      throw new ConflictException('Cannot delete brand with products');
    }

    await this.prisma.brand.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.auditService.log({
      action: 'BRAND_DELETED',
      entity: 'Brand',
      entityId: id,
      userId,
      details: { name: brand.name, slug: brand.slug },
    });

    return { message: 'Brand deleted successfully' };
  }
}
