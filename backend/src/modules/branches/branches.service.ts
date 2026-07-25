import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { BranchStatus } from '@prisma/client';

@Injectable()
export class BranchesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(organizationId: string, params?: { page?: number; limit?: number }) {
    const page = params?.page || 1;
    const limit = params?.limit || 50;
    const skip = (page - 1) * limit;

    const where = {
      organizationId,
      deletedAt: null,
    };

    const [branches, total] = await Promise.all([
      this.prisma.branch.findMany({
        where,
        select: {
          id: true,
          name: true,
          code: true,
          isHeadquarters: true,
          isWarehouse: true,
          status: true,
          phone: true,
          address: true,
          province: true,
          city: true,
          manager: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          _count: {
            select: {
              inventory: true,
            },
          },
          createdAt: true,
        },
        orderBy: { isHeadquarters: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.branch.count({ where }),
    ]);

    return {
      data: branches,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, organizationId: string) {
    const branch = await this.prisma.branch.findFirst({
      where: {
        id,
        organizationId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        code: true,
        isHeadquarters: true,
        isWarehouse: true,
        status: true,
        phone: true,
        address: true,
        province: true,
        city: true,
        postalCode: true,
        settings: true,
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        inventory: {
          select: {
            id: true,
            quantity: true,
            reservedQuantity: true,
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
              },
            },
          },
          take: 10,
        },
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    return branch;
  }

  async create(organizationId: string, dto: CreateBranchDto, createdBy: string) {
    // Check if branch code already exists in this organization
    if (dto.code) {
      const existingBranch = await this.prisma.branch.findFirst({
        where: {
          organizationId,
          code: dto.code,
          deletedAt: null,
        },
      });

      if (existingBranch) {
        throw new ConflictException('Branch code already exists in this organization');
      }
    }

    // If this is the first branch, make it headquarters
    const branchCount = await this.prisma.branch.count({
      where: {
        organizationId,
        deletedAt: null,
      },
    });

    const isHeadquarters = branchCount === 0 ? true : dto.isHeadquarters;

    // If marking as headquarters, unset other headquarters
    if (isHeadquarters) {
      await this.prisma.branch.updateMany({
        where: {
          organizationId,
          isHeadquarters: true,
        },
        data: {
          isHeadquarters: false,
        },
      });
    }

    // Create branch
    const branch = await this.prisma.branch.create({
      data: {
        organizationId,
        name: dto.name,
        code: dto.code,
        isHeadquarters,
        isWarehouse: dto.isWarehouse,
        phone: dto.phone,
        address: dto.address,
        province: dto.province,
        city: dto.city,
        postalCode: dto.postalCode,
        managerId: dto.managerId,
        settings: dto.settings,
      },
      select: {
        id: true,
        name: true,
        code: true,
        isHeadquarters: true,
        isWarehouse: true,
        status: true,
        createdAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: createdBy,
      action: 'BRANCH_CREATED',
      resource: 'Branch',
      resourceId: branch.id,
      newValues: {
        name: branch.name,
        organizationId,
      },
    });

    return branch;
  }

  async update(id: string, organizationId: string, dto: UpdateBranchDto, updatedBy: string) {
    const branch = await this.prisma.branch.findFirst({
      where: {
        id,
        organizationId,
        deletedAt: null,
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    // Check if branch code already exists (if changing)
    if (dto.code && dto.code !== branch.code) {
      const existingBranch = await this.prisma.branch.findFirst({
        where: {
          organizationId,
          code: dto.code,
          deletedAt: null,
          id: { not: id },
        },
      });

      if (existingBranch) {
        throw new ConflictException('Branch code already exists in this organization');
      }
    }

    // If marking as headquarters, unset other headquarters
    if (dto.isHeadquarters && !branch.isHeadquarters) {
      await this.prisma.branch.updateMany({
        where: {
          organizationId,
          isHeadquarters: true,
        },
        data: {
          isHeadquarters: false,
        },
      });
    }

    // Update branch
    const updatedBranch = await this.prisma.branch.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code,
        isHeadquarters: dto.isHeadquarters,
        isWarehouse: dto.isWarehouse,
        status: dto.status,
        phone: dto.phone,
        address: dto.address,
        province: dto.province,
        city: dto.city,
        postalCode: dto.postalCode,
        managerId: dto.managerId,
        settings: dto.settings,
      },
      select: {
        id: true,
        name: true,
        code: true,
        isHeadquarters: true,
        isWarehouse: true,
        status: true,
        updatedAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: updatedBy,
      action: 'BRANCH_UPDATED',
      resource: 'Branch',
      resourceId: id,
      oldValues: {
        name: branch.name,
      },
      newValues: {
        name: updatedBranch.name,
      },
    });

    return updatedBranch;
  }

  async remove(id: string, organizationId: string, deletedBy: string) {
    const branch = await this.prisma.branch.findFirst({
      where: {
        id,
        organizationId,
        deletedAt: null,
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    if (branch.isHeadquarters) {
      throw new ConflictException('Cannot delete headquarters branch');
    }

    // Soft delete
    await this.prisma.branch.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: BranchStatus.INACTIVE,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: deletedBy,
      action: 'BRANCH_DELETED',
      resource: 'Branch',
      resourceId: id,
      oldValues: {
        name: branch.name,
        organizationId,
      },
    });

    return { message: 'Branch deleted successfully' };
  }
}
