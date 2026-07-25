import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { AuditService } from '../../core/audit/audit.service';
import { CreateOrganizationDocumentDto } from './dto/create-organization-document.dto';
import { UpdateOrganizationDocumentDto } from './dto/update-organization-document.dto';
import { DocumentStatus, DocumentType, Prisma } from '@prisma/client';

@Injectable()
export class OrganizationDocumentsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(
    organizationId: string,
    params: {
      page?: number;
      limit?: number;
      type?: DocumentType;
      status?: DocumentStatus;
    },
  ) {
    const { page = 1, limit = 10, type, status } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.OrganizationDocumentWhereInput = {
      organizationId,
      ...(type && { type }),
      ...(status && { status }),
    };

    const [documents, total] = await Promise.all([
      this.prisma.organizationDocument.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.organizationDocument.count({ where }),
    ]);

    return {
      data: documents,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, organizationId: string) {
    const document = await this.prisma.organizationDocument.findFirst({
      where: {
        id,
        organizationId,
      },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  async create(
    organizationId: string,
    dto: CreateOrganizationDocumentDto,
    userId: string,
  ) {
    // Verify organization exists
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    const document = await this.prisma.organizationDocument.create({
      data: {
        organizationId,
        type: dto.type,
        name: dto.name,
        fileUrl: dto.fileUrl,
        mimeType: dto.mimeType,
        fileSize: dto.fileSize,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      },
    });

    await this.auditService.log({
      action: 'DOCUMENT_UPLOADED',
      entity: 'OrganizationDocument',
      entityId: document.id,
      userId,
      details: {
        organizationId,
        documentType: dto.type,
        documentName: dto.name,
      },
    });

    return document;
  }

  async update(
    id: string,
    organizationId: string,
    dto: UpdateOrganizationDocumentDto,
    userId: string,
  ) {
    const document = await this.findOne(id, organizationId);

    const updated = await this.prisma.organizationDocument.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.type && { type: dto.type }),
        ...(dto.fileUrl && { fileUrl: dto.fileUrl }),
        ...(dto.mimeType !== undefined && { mimeType: dto.mimeType }),
        ...(dto.fileSize !== undefined && { fileSize: dto.fileSize }),
        ...(dto.expiresAt !== undefined && {
          expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        }),
      },
    });

    await this.auditService.log({
      action: 'DOCUMENT_UPDATED',
      entity: 'OrganizationDocument',
      entityId: id,
      userId,
      details: { organizationId, changes: dto },
    });

    return updated;
  }

  async remove(id: string, organizationId: string, userId: string) {
    const document = await this.findOne(id, organizationId);

    await this.prisma.organizationDocument.delete({
      where: { id },
    });

    await this.auditService.log({
      action: 'DOCUMENT_DELETED',
      entity: 'OrganizationDocument',
      entityId: id,
      userId,
      details: {
        organizationId,
        documentType: document.type,
        documentName: document.name,
      },
    });

    return { message: 'Document deleted successfully' };
  }

  async verify(
    id: string,
    organizationId: string,
    status: DocumentStatus.APPROVED | DocumentStatus.REJECTED,
    verifiedBy: string,
  ) {
    const document = await this.findOne(id, organizationId);

    if (document.status !== DocumentStatus.PENDING) {
      throw new BadRequestException('Document has already been reviewed');
    }

    const updated = await this.prisma.organizationDocument.update({
      where: { id },
      data: {
        status,
        verifiedAt: new Date(),
        verifiedBy,
      },
    });

    await this.auditService.log({
      action: status === DocumentStatus.APPROVED ? 'DOCUMENT_APPROVED' : 'DOCUMENT_REJECTED',
      entity: 'OrganizationDocument',
      entityId: id,
      userId: verifiedBy,
      details: {
        organizationId,
        documentType: document.type,
        documentName: document.name,
      },
    });

    return updated;
  }
}
