import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';

@Injectable()
export class UnitsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    return this.prisma.unit.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!unit) {
      throw new NotFoundException('Unit not found');
    }

    return unit;
  }

  async create(dto: CreateUnitDto, userId: string) {
    const existing = await this.prisma.unit.findFirst({
      where: { OR: [{ name: dto.name }, { symbol: dto.symbol }] },
    });

    if (existing) {
      throw new ConflictException('Unit name or symbol already exists');
    }

    const unit = await this.prisma.unit.create({ data: dto });

    await this.auditService.log({
      action: 'UNIT_CREATED',
      entity: 'Unit',
      entityId: unit.id,
      userId,
      details: { name: dto.name, symbol: dto.symbol },
    });

    return unit;
  }

  async update(id: string, dto: UpdateUnitDto, userId: string) {
    await this.findOne(id);

    if (dto.name || dto.symbol) {
      const existing = await this.prisma.unit.findFirst({
        where: {
          OR: [
            ...(dto.name ? [{ name: dto.name }] : []),
            ...(dto.symbol ? [{ symbol: dto.symbol }] : []),
          ],
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictException('Unit name or symbol already exists');
      }
    }

    const updated = await this.prisma.unit.update({
      where: { id },
      data: dto,
    });

    await this.auditService.log({
      action: 'UNIT_UPDATED',
      entity: 'Unit',
      entityId: id,
      userId,
      details: { changes: dto },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const unit = await this.findOne(id);

    if (unit._count.products > 0) {
      throw new ConflictException('Cannot delete unit with products');
    }

    await this.prisma.unit.delete({ where: { id } });

    await this.auditService.log({
      action: 'UNIT_DELETED',
      entity: 'Unit',
      entityId: id,
      userId,
      details: { name: unit.name, symbol: unit.symbol },
    });

    return { message: 'Unit deleted successfully' };
  }
}
