import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationType, OrganizationStatus } from '@prisma/client';

@Injectable()
export class OrganizationsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(params?: {
    page?: number;
    limit?: number;
    type?: OrganizationType;
    status?: OrganizationStatus;
    search?: string;
    ownerId?: string;
  }) {
    const page = params?.page || 1;
    const limit = params?.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (params?.type) {
      where.type = params.type;
    }

    if (params?.status) {
      where.status = params.status;
    }

    if (params?.ownerId) {
      where.ownerId = params.ownerId;
    }

    if (params?.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { slug: { contains: params.search, mode: 'insensitive' } },
        { legalName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [organizations, total] = await Promise.all([
      this.prisma.organization.findMany({
        where,
        select: {
          id: true,
          name: true,
          slug: true,
          type: true,
          status: true,
          description: true,
          logo: true,
          email: true,
          phone: true,
          province: true,
          city: true,
          createdAt: true,
          owner: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          _count: {
            select: {
              members: true,
              branches: true,
              products: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.organization.count({ where }),
    ]);

    return {
      data: organizations,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId?: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        status: true,
        description: true,
        logo: true,
        website: true,
        email: true,
        phone: true,
        address: true,
        province: true,
        city: true,
        postalCode: true,
        legalName: true,
        nationalId: true,
        economicCode: true,
        registrationNumber: true,
        bankName: true,
        bankAccountNumber: true,
        bankCardNumber: true,
        bankShebaNumber: true,
        settings: true,
        approvedAt: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        members: {
          select: {
            id: true,
            role: true,
            isOwner: true,
            joinedAt: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                avatar: true,
              },
            },
          },
        },
        branches: {
          select: {
            id: true,
            name: true,
            isHeadquarters: true,
            status: true,
            phone: true,
            city: true,
          },
        },
        _count: {
          select: {
            products: true,
            orders: true,
            invoices: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Check access if userId provided
    if (userId) {
      const isMember = organization.members.some((m) => m.user.id === userId);
      const isOwner = organization.owner.id === userId;

      if (!isMember && !isOwner) {
        throw new ForbiddenException('You do not have access to this organization');
      }
    }

    return organization;
  }

  async findBySlug(slug: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        status: true,
        description: true,
        logo: true,
        website: true,
        phone: true,
        province: true,
        city: true,
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async create(dto: CreateOrganizationDto, ownerId: string) {
    // Check if slug already exists
    const existingOrg = await this.prisma.organization.findUnique({
      where: { slug: dto.slug },
    });

    if (existingOrg) {
      throw new ConflictException('Organization slug already exists');
    }

    // Check if national ID already exists (for factories)
    if (dto.nationalId) {
      const existingNationalId = await this.prisma.organization.findFirst({
        where: { nationalId: dto.nationalId },
      });

      if (existingNationalId) {
        throw new ConflictException('National ID already registered');
      }
    }

    // Create organization
    const organization = await this.prisma.organization.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        type: dto.type,
        description: dto.description,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        province: dto.province,
        city: dto.city,
        postalCode: dto.postalCode,
        legalName: dto.legalName,
        nationalId: dto.nationalId,
        economicCode: dto.economicCode,
        registrationNumber: dto.registrationNumber,
        bankName: dto.bankName,
        bankAccountNumber: dto.bankAccountNumber,
        bankCardNumber: dto.bankCardNumber,
        bankShebaNumber: dto.bankShebaNumber,
        ownerId,
        status: OrganizationStatus.PENDING_REVIEW,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        status: true,
        createdAt: true,
      },
    });

    // Add owner as member
    await this.prisma.organizationMember.create({
      data: {
        userId: ownerId,
        organizationId: organization.id,
        role: 'OWNER',
        isOwner: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: ownerId,
      action: 'ORGANIZATION_CREATED',
      resource: 'Organization',
      resourceId: organization.id,
      newValues: {
        name: organization.name,
        type: organization.type,
        slug: organization.slug,
      },
    });

    return organization;
  }

  async update(id: string, dto: UpdateOrganizationDto, userId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        members: {
          where: { userId },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Check ownership or admin role
    const isOwner = organization.ownerId === userId;
    const isAdmin = organization.members.some(
      (m) => m.userId === userId && (m.role === 'OWNER' || m.role === 'ADMIN'),
    );

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('You do not have permission to update this organization');
    }

    // Check if slug already exists (if changing)
    if (dto.slug && dto.slug !== organization.slug) {
      const existingOrg = await this.prisma.organization.findUnique({
        where: { slug: dto.slug },
      });

      if (existingOrg) {
        throw new ConflictException('Organization slug already exists');
      }
    }

    // Update organization
    const updatedOrganization = await this.prisma.organization.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        logo: dto.logo,
        website: dto.website,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        province: dto.province,
        city: dto.city,
        postalCode: dto.postalCode,
        legalName: dto.legalName,
        nationalId: dto.nationalId,
        economicCode: dto.economicCode,
        registrationNumber: dto.registrationNumber,
        bankName: dto.bankName,
        bankAccountNumber: dto.bankAccountNumber,
        bankCardNumber: dto.bankCardNumber,
        bankShebaNumber: dto.bankShebaNumber,
        settings: dto.settings,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        status: true,
        updatedAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId,
      action: 'ORGANIZATION_UPDATED',
      resource: 'Organization',
      resourceId: id,
      oldValues: {
        name: organization.name,
        slug: organization.slug,
      },
      newValues: {
        name: updatedOrganization.name,
        slug: updatedOrganization.slug,
      },
    });

    return updatedOrganization;
  }

  async remove(id: string, userId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Check ownership
    if (organization.ownerId !== userId) {
      throw new ForbiddenException('Only the owner can delete this organization');
    }

    // Soft delete
    await this.prisma.organization.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: OrganizationStatus.SUSPENDED,
      },
    });

    // Audit log
    await this.auditService.log({
      userId,
      action: 'ORGANIZATION_DELETED',
      resource: 'Organization',
      resourceId: id,
      oldValues: {
        name: organization.name,
        type: organization.type,
      },
    });

    return { message: 'Organization deleted successfully' };
  }

  async approve(id: string, approvedBy: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    if (organization.status !== OrganizationStatus.PENDING_REVIEW) {
      throw new ConflictException('Organization is not pending review');
    }

    const updatedOrganization = await this.prisma.organization.update({
      where: { id },
      data: {
        status: OrganizationStatus.ACTIVE,
        approvedAt: new Date(),
        approvedBy,
      },
      select: {
        id: true,
        name: true,
        status: true,
        approvedAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: approvedBy,
      action: 'ORGANIZATION_APPROVED',
      resource: 'Organization',
      resourceId: id,
      newValues: { status: 'ACTIVE' },
    });

    return updatedOrganization;
  }

  async reject(id: string, rejectedBy: string, reason: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    const updatedOrganization = await this.prisma.organization.update({
      where: { id },
      data: {
        status: OrganizationStatus.REJECTED,
      },
      select: {
        id: true,
        name: true,
        status: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: rejectedBy,
      action: 'ORGANIZATION_REJECTED',
      resource: 'Organization',
      resourceId: id,
      newValues: { status: 'REJECTED', reason },
    });

    return updatedOrganization;
  }

  async suspend(id: string, suspendedBy: string, reason: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    const updatedOrganization = await this.prisma.organization.update({
      where: { id },
      data: {
        status: OrganizationStatus.SUSPENDED,
        suspendedAt: new Date(),
        suspendedBy,
        suspendedReason: reason,
      },
      select: {
        id: true,
        name: true,
        status: true,
        suspendedAt: true,
      },
    });

    // Audit log
    await this.auditService.log({
      userId: suspendedBy,
      action: 'ORGANIZATION_SUSPENDED',
      resource: 'Organization',
      resourceId: id,
      newValues: { status: 'SUSPENDED', reason },
    });

    return updatedOrganization;
  }

  async addMember(organizationId: string, userId: string, role: string, addedBy: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Check if user is already a member
    const existingMember = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (existingMember) {
      throw new ConflictException('User is already a member of this organization');
    }

    // Add member
    const member = await this.prisma.organizationMember.create({
      data: {
        userId,
        organizationId,
        role,
        invitedBy: addedBy,
      },
      select: {
        id: true,
        role: true,
        joinedAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    // Audit log
    await this.auditService.log({
      userId: addedBy,
      action: 'ORGANIZATION_MEMBER_ADDED',
      resource: 'Organization',
      resourceId: organizationId,
      newValues: { userId, role },
    });

    return member;
  }

  async removeMember(organizationId: string, userId: string, removedBy: string) {
    const member = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    if (member.isOwner) {
      throw new ConflictException('Cannot remove the owner');
    }

    await this.prisma.organizationMember.delete({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    // Audit log
    await this.auditService.log({
      userId: removedBy,
      action: 'ORGANIZATION_MEMBER_REMOVED',
      resource: 'Organization',
      resourceId: organizationId,
      oldValues: { userId, role: member.role },
    });

    return { message: 'Member removed successfully' };
  }

  async getMyOrganizations(userId: string) {
    const organizations = await this.prisma.organization.findMany({
      where: {
        deletedAt: null,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        status: true,
        logo: true,
        members: {
          where: { userId },
          select: {
            role: true,
            isOwner: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: organizations.map((org) => ({
        ...org,
        myRole: org.members[0]?.role,
        isOwner: org.members[0]?.isOwner,
      })),
    };
  }
}
