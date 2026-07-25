import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(module?: string) {
    const where: any = {};

    if (module) {
      where.module = module;
    }

    const permissions = await this.prisma.permission.findMany({
      where,
      select: {
        id: true,
        name: true,
        module: true,
        action: true,
        description: true,
        createdAt: true,
        _count: {
          select: {
            roles: true,
          },
        },
      },
      orderBy: [{ module: 'asc' }, { action: 'asc' }],
    });

    // Group by module
    const grouped = permissions.reduce((acc, permission) => {
      if (!acc[permission.module]) {
        acc[permission.module] = [];
      }
      acc[permission.module].push({
        ...permission,
        roleCount: permission._count.roles,
      });
      return acc;
    }, {} as Record<string, any[]>);

    return {
      data: grouped,
      total: permissions.length,
    };
  }

  async findOne(id: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        module: true,
        action: true,
        description: true,
        createdAt: true,
        roles: {
          select: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
          },
        },
      },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return {
      ...permission,
      roles: permission.roles.map((rp) => rp.role),
    };
  }

  async create(dto: CreatePermissionDto, createdBy?: string) {
    // Check if name already exists
    const existingPermission = await this.prisma.permission.findUnique({
      where: { name: dto.name },
    });

    if (existingPermission) {
      throw new ConflictException('Permission name already exists');
    }

    // Create permission
    const permission = await this.prisma.permission.create({
      data: {
        name: dto.name,
        module: dto.module,
        action: dto.action,
        description: dto.description,
      },
      select: {
        id: true,
        name: true,
        module: true,
        action: true,
        description: true,
        createdAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: createdBy,
      action: 'PERMISSION_CREATED',
      resource: 'Permission',
      resourceId: permission.id,
      newValues: {
        name: permission.name,
        module: permission.module,
        action: permission.action,
      },
    });

    return permission;
  }

  async update(id: string, dto: UpdatePermissionDto, updatedBy?: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    // Check if name already exists (if changing)
    if (dto.name && dto.name !== permission.name) {
      const existingPermission = await this.prisma.permission.findUnique({
        where: { name: dto.name },
      });

      if (existingPermission) {
        throw new ConflictException('Permission name already exists');
      }
    }

    // Update permission
    const updatedPermission = await this.prisma.permission.update({
      where: { id },
      data: {
        name: dto.name,
        module: dto.module,
        action: dto.action,
        description: dto.description,
      },
      select: {
        id: true,
        name: true,
        module: true,
        action: true,
        description: true,
        updatedAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: updatedBy,
      action: 'PERMISSION_UPDATED',
      resource: 'Permission',
      resourceId: id,
      oldValues: {
        name: permission.name,
        module: permission.module,
        action: permission.action,
      },
      newValues: {
        name: updatedPermission.name,
        module: updatedPermission.module,
        action: updatedPermission.action,
      },
    });

    return updatedPermission;
  }

  async remove(id: string, deletedBy?: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            roles: true,
          },
        },
      },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    // Check if permission has roles
    if (permission._count.roles > 0) {
      throw new ConflictException('Cannot delete permission with assigned roles');
    }

    // Delete permission
    await this.prisma.permission.delete({
      where: { id },
    });

    // Audit log
    await this.auditService.log({
      userId: deletedBy,
      action: 'PERMISSION_DELETED',
      resource: 'Permission',
      resourceId: id,
      oldValues: {
        name: permission.name,
        module: permission.module,
        action: permission.action,
      },
    });

    return { message: 'Permission deleted successfully' };
  }

  async getModules() {
    const modules = await this.prisma.permission.findMany({
      select: {
        module: true,
      },
      distinct: ['module'],
      orderBy: { module: 'asc' },
    });

    return {
      data: modules.map((m) => m.module),
    };
  }
}
