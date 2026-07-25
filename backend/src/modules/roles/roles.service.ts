import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';

@Injectable()
export class RolesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    const roles = await this.prisma.role.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        createdAt: true,
        updatedAt: true,
        permissions: {
          select: {
            permission: {
              select: {
                id: true,
                name: true,
                module: true,
                action: true,
                description: true,
              },
            },
          },
        },
        _count: {
          select: {
            users: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return {
      data: roles.map((role) => ({
        ...role,
        permissions: role.permissions.map((rp) => rp.permission),
        userCount: role._count.users,
      })),
    };
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        createdAt: true,
        updatedAt: true,
        permissions: {
          select: {
            permission: {
              select: {
                id: true,
                name: true,
                module: true,
                action: true,
                description: true,
              },
            },
          },
        },
        users: {
          select: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return {
      ...role,
      permissions: role.permissions.map((rp) => rp.permission),
      users: role.users.map((ur) => ur.user),
    };
  }

  async create(dto: CreateRoleDto, createdBy?: string) {
    // Check if name already exists
    const existingRole = await this.prisma.role.findUnique({
      where: { name: dto.name },
    });

    if (existingRole) {
      throw new ConflictException('Role name already exists');
    }

    // Create role
    const role = await this.prisma.role.create({
      data: {
        name: dto.name,
        description: dto.description,
      },
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        createdAt: true,
      },
    });

    // Assign permissions if provided
    if (dto.permissionIds && dto.permissionIds.length > 0) {
      await this.prisma.rolePermission.createMany({
        data: dto.permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
      });
    }

    // Audit log
    await this.auditService.log({
      userId: createdBy,
      action: 'ROLE_CREATED',
      resource: 'Role',
      resourceId: role.id,
      newValues: {
        name: role.name,
        description: role.description,
      },
    });

    return role;
  }

  async update(id: string, dto: UpdateRoleDto, updatedBy?: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Check if system role
    if (role.isSystem) {
      throw new ConflictException('Cannot modify system role');
    }

    // Check if name already exists (if changing)
    if (dto.name && dto.name !== role.name) {
      const existingRole = await this.prisma.role.findUnique({
        where: { name: dto.name },
      });

      if (existingRole) {
        throw new ConflictException('Role name already exists');
      }
    }

    // Update role
    const updatedRole = await this.prisma.role.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
      },
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        updatedAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: updatedBy,
      action: 'ROLE_UPDATED',
      resource: 'Role',
      resourceId: id,
      oldValues: {
        name: role.name,
        description: role.description,
      },
      newValues: {
        name: updatedRole.name,
        description: updatedRole.description,
      },
    });

    return updatedRole;
  }

  async remove(id: string, deletedBy?: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Check if system role
    if (role.isSystem) {
      throw new ConflictException('Cannot delete system role');
    }

    // Check if role has users
    if (role._count.users > 0) {
      throw new ConflictException('Cannot delete role with assigned users');
    }

    // Delete role permissions first
    await this.prisma.rolePermission.deleteMany({
      where: { roleId: id },
    });

    // Delete role
    await this.prisma.role.delete({
      where: { id },
    });

    // Audit log
    await this.auditService.log({
      userId: deletedBy,
      action: 'ROLE_DELETED',
      resource: 'Role',
      resourceId: id,
      oldValues: {
        name: role.name,
        description: role.description,
      },
    });

    return { message: 'Role deleted successfully' };
  }

  async assignPermission(dto: AssignPermissionDto, assignedBy?: string) {
    const role = await this.prisma.role.findUnique({
      where: { id: dto.roleId },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const permission = await this.prisma.permission.findUnique({
      where: { id: dto.permissionId },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    // Check if already assigned
    const existingAssignment = await this.prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: dto.roleId,
          permissionId: dto.permissionId,
        },
      },
    });

    if (existingAssignment) {
      throw new ConflictException('Permission already assigned to this role');
    }

    await this.prisma.rolePermission.create({
      data: {
        roleId: dto.roleId,
        permissionId: dto.permissionId,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: assignedBy,
      action: 'PERMISSION_ASSIGNED',
      resource: 'Role',
      resourceId: dto.roleId,
      newValues: { permissionId: dto.permissionId, permissionName: permission.name },
    });

    return { message: 'Permission assigned successfully' };
  }

  async removePermission(roleId: string, permissionId: string, removedBy?: string) {
    const rolePermission = await this.prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId,
          permissionId,
        },
      },
    });

    if (!rolePermission) {
      throw new NotFoundException('Permission not assigned to this role');
    }

    await this.prisma.rolePermission.delete({
      where: {
        roleId_permissionId: {
          roleId,
          permissionId,
        },
      },
    });

    // Audit log
    await this.auditService.log({
      userId: removedBy,
      action: 'PERMISSION_REMOVED',
      resource: 'Role',
      resourceId: roleId,
      oldValues: { permissionId },
    });

    return { message: 'Permission removed successfully' };
  }
}
