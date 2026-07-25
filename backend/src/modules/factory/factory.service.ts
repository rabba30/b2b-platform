import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { OrganizationStatus, OrderStatus, Prisma } from '@prisma/client';

@Injectable()
export class FactoryService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async getDashboard(organizationId: string, userId: string) {
    await this.verifyFactoryAccess(organizationId, userId);

    const [
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalRevenue,
      recentOrders,
      topProducts,
      orderStatusBreakdown,
      monthlyRevenue,
    ] = await Promise.all([
      // Product counts
      this.prisma.product.count({
        where: { organizationId, deletedAt: null },
      }),
      this.prisma.product.count({
        where: { organizationId, deletedAt: null, status: 'ACTIVE' },
      }),

      // Order counts
      this.prisma.order.count({
        where: { organizationId },
      }),
      this.prisma.order.count({
        where: { organizationId, status: OrderStatus.PENDING },
      }),

      // Total revenue (completed orders)
      this.prisma.order.aggregate({
        where: { organizationId, status: OrderStatus.COMPLETED },
        _sum: { totalAmount: true },
      }),

      // Recent orders
      this.prisma.order.findMany({
        where: { organizationId },
        include: {
          store: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),

      // Top products by order count
      this.prisma.orderItem.groupBy({
        by: ['productId'],
        where: {
          order: { organizationId, status: OrderStatus.COMPLETED },
        },
        _sum: { quantity: true, totalPrice: true },
        _count: true,
        orderBy: { _sum: { totalPrice: 'desc' } },
        take: 5,
      }),

      // Order status breakdown
      this.prisma.order.groupBy({
        by: ['status'],
        where: { organizationId },
        _count: true,
      }),

      // Monthly revenue (last 12 months)
      this.getMonthlyRevenue(organizationId),
    ]);

    // Get product details for top products
    const topProductIds = topProducts.map((p) => p.productId);
    const topProductDetails = await this.prisma.product.findMany({
      where: { id: { in: topProductIds } },
      select: { id: true, name: true, sku: true },
    });

    const topProductsWithDetails = topProducts.map((p) => ({
      ...p,
      product: topProductDetails.find((d) => d.id === p.productId),
    }));

    return {
      summary: {
        totalProducts,
        activeProducts,
        totalOrders,
        pendingOrders,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
      },
      recentOrders,
      topProducts: topProductsWithDetails,
      orderStatusBreakdown,
      monthlyRevenue,
    };
  }

  private async getMonthlyRevenue(organizationId: string) {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const revenue = await this.prisma.order.groupBy({
      by: ['createdAt'],
      where: {
        organizationId,
        status: OrderStatus.COMPLETED,
        createdAt: { gte: twelveMonthsAgo },
      },
      _sum: { totalAmount: true },
      _count: true,
    });

    // Group by month
    const monthlyData: Record<string, { revenue: number; orderCount: number }> = {};

    revenue.forEach((item) => {
      const month = item.createdAt.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyData[month]) {
        monthlyData[month] = { revenue: 0, orderCount: 0 };
      }
      monthlyData[month].revenue += item._sum.totalAmount || 0;
      monthlyData[month].orderCount += item._count;
    });

    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      ...data,
    }));
  }

  async getProfile(organizationId: string, userId: string) {
    await this.verifyFactoryAccess(organizationId, userId);

    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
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
            phone: true,
          },
        },
        _count: {
          select: {
            members: true,
            branches: true,
            products: true,
            documents: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Factory not found');
    }

    return organization;
  }

  async updateProfile(
    organizationId: string,
    userId: string,
    dto: {
      name?: string;
      description?: string;
      logo?: string;
      website?: string;
      email?: string;
      phone?: string;
      address?: string;
      province?: string;
      city?: string;
      postalCode?: string;
    },
  ) {
    await this.verifyFactoryOwnership(organizationId, userId);

    const organization = await this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.logo !== undefined && { logo: dto.logo }),
        ...(dto.website !== undefined && { website: dto.website }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.province !== undefined && { province: dto.province }),
        ...(dto.city !== undefined && { city: dto.city }),
        ...(dto.postalCode !== undefined && { postalCode: dto.postalCode }),
      },
      select: {
        id: true,
        name: true,
        description: true,
        logo: true,
        website: true,
        email: true,
        phone: true,
        address: true,
        province: true,
        city: true,
        postalCode: true,
      },
    });

    await this.auditService.log({
      action: 'FACTORY_PROFILE_UPDATED',
      entity: 'Organization',
      entityId: organizationId,
      userId,
      details: { changes: dto },
    });

    return organization;
  }

  async updateLegalInfo(
    organizationId: string,
    userId: string,
    dto: {
      legalName?: string;
      nationalId?: string;
      economicCode?: string;
      registrationNumber?: string;
    },
  ) {
    await this.verifyFactoryOwnership(organizationId, userId);

    const organization = await this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        ...(dto.legalName !== undefined && { legalName: dto.legalName }),
        ...(dto.nationalId !== undefined && { nationalId: dto.nationalId }),
        ...(dto.economicCode !== undefined && { economicCode: dto.economicCode }),
        ...(dto.registrationNumber !== undefined && { registrationNumber: dto.registrationNumber }),
      },
      select: {
        id: true,
        legalName: true,
        nationalId: true,
        economicCode: true,
        registrationNumber: true,
      },
    });

    await this.auditService.log({
      action: 'FACTORY_LEGAL_INFO_UPDATED',
      entity: 'Organization',
      entityId: organizationId,
      userId,
      details: { changes: dto },
    });

    return organization;
  }

  async updateBankInfo(
    organizationId: string,
    userId: string,
    dto: {
      bankName?: string;
      bankAccountNumber?: string;
      bankCardNumber?: string;
      bankShebaNumber?: string;
    },
  ) {
    await this.verifyFactoryOwnership(organizationId, userId);

    const organization = await this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        ...(dto.bankName !== undefined && { bankName: dto.bankName }),
        ...(dto.bankAccountNumber !== undefined && { bankAccountNumber: dto.bankAccountNumber }),
        ...(dto.bankCardNumber !== undefined && { bankCardNumber: dto.bankCardNumber }),
        ...(dto.bankShebaNumber !== undefined && { bankShebaNumber: dto.bankShebaNumber }),
      },
      select: {
        id: true,
        bankName: true,
        bankAccountNumber: true,
        bankCardNumber: true,
        bankShebaNumber: true,
      },
    });

    await this.auditService.log({
      action: 'FACTORY_BANK_INFO_UPDATED',
      entity: 'Organization',
      entityId: organizationId,
      userId,
      details: { bankName: dto.bankName },
    });

    return organization;
  }

  async updateSettings(
    organizationId: string,
    userId: string,
    settings: Record<string, any>,
  ) {
    await this.verifyFactoryOwnership(organizationId, userId);

    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { settings: true },
    });

    const currentSettings = (organization?.settings as Record<string, any>) || {};
    const updatedSettings = { ...currentSettings, ...settings };

    const updated = await this.prisma.organization.update({
      where: { id: organizationId },
      data: { settings: updatedSettings },
      select: { id: true, settings: true },
    });

    await this.auditService.log({
      action: 'FACTORY_SETTINGS_UPDATED',
      entity: 'Organization',
      entityId: organizationId,
      userId,
      details: { settings },
    });

    return updated;
  }

  async getMembers(organizationId: string, userId: string) {
    await this.verifyFactoryAccess(organizationId, userId);

    const members = await this.prisma.organizationMember.findMany({
      where: { organizationId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
            lastLoginAt: true,
          },
        },
      },
      orderBy: { joinedAt: 'asc' },
    });

    return members;
  }

  async addMember(
    organizationId: string,
    userId: string,
    dto: { email: string; role: string },
  ) {
    await this.verifyFactoryOwnership(organizationId, userId);

    // Find user by email
    const userToAdd = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!userToAdd) {
      throw new NotFoundException('User not found with this email');
    }

    // Check if already a member
    const existingMember = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: userToAdd.id,
          organizationId,
        },
      },
    });

    if (existingMember) {
      throw new BadRequestException('User is already a member of this factory');
    }

    const member = await this.prisma.organizationMember.create({
      data: {
        userId: userToAdd.id,
        organizationId,
        role: dto.role,
        invitedBy: userId,
      },
      include: {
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
    });

    await this.auditService.log({
      action: 'FACTORY_MEMBER_ADDED',
      entity: 'OrganizationMember',
      entityId: member.id,
      userId,
      details: {
        organizationId,
        newMemberId: userToAdd.id,
        newMemberEmail: dto.email,
        role: dto.role,
      },
    });

    return member;
  }

  async removeMember(organizationId: string, userId: string, memberId: string) {
    await this.verifyFactoryOwnership(organizationId, userId);

    const member = await this.prisma.organizationMember.findUnique({
      where: { id: memberId },
    });

    if (!member || member.organizationId !== organizationId) {
      throw new NotFoundException('Member not found');
    }

    if (member.isOwner) {
      throw new BadRequestException('Cannot remove the owner');
    }

    await this.prisma.organizationMember.delete({
      where: { id: memberId },
    });

    await this.auditService.log({
      action: 'FACTORY_MEMBER_REMOVED',
      entity: 'OrganizationMember',
      entityId: memberId,
      userId,
      details: { organizationId, removedUserId: member.userId },
    });

    return { message: 'Member removed successfully' };
  }

  async updateMemberRole(
    organizationId: string,
    userId: string,
    memberId: string,
    role: string,
  ) {
    await this.verifyFactoryOwnership(organizationId, userId);

    const member = await this.prisma.organizationMember.findUnique({
      where: { id: memberId },
    });

    if (!member || member.organizationId !== organizationId) {
      throw new NotFoundException('Member not found');
    }

    const updated = await this.prisma.organizationMember.update({
      where: { id: memberId },
      data: { role },
      include: {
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
    });

    await this.auditService.log({
      action: 'FACTORY_MEMBER_ROLE_UPDATED',
      entity: 'OrganizationMember',
      entityId: memberId,
      userId,
      details: { organizationId, memberId, newRole: role },
    });

    return updated;
  }

  private async verifyFactoryAccess(organizationId: string, userId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { type: true, ownerId: true },
    });

    if (!organization) {
      throw new NotFoundException('Factory not found');
    }

    if (organization.type !== 'FACTORY') {
      throw new BadRequestException('Organization is not a factory');
    }

    const isOwner = organization.ownerId === userId;
    if (isOwner) return true;

    const isMember = await this.prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: { userId, organizationId },
      },
    });

    if (!isMember) {
      throw new ForbiddenException('You do not have access to this factory');
    }
  }

  private async verifyFactoryOwnership(organizationId: string, userId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { type: true, ownerId: true },
    });

    if (!organization) {
      throw new NotFoundException('Factory not found');
    }

    if (organization.type !== 'FACTORY') {
      throw new BadRequestException('Organization is not a factory');
    }

    if (organization.ownerId !== userId) {
      const isMember = await this.prisma.organizationMember.findUnique({
        where: {
          userId_organizationId: { userId, organizationId },
        },
      });

      if (!isMember || !['OWNER', 'ADMIN', 'MANAGER'].includes(isMember.role)) {
        throw new ForbiddenException('You do not have permission to modify this factory');
      }
    }
  }
}
