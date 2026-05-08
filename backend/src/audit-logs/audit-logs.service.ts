import { Injectable } from '@nestjs/common';
import { AuditAction, Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';

interface AuditLogRecord {
  userId?: string;
  collegeId?: string;
  action: AuditAction | keyof typeof AuditAction;
  ipAddress?: string;
  entityType?: string;
  entityId?: string;
  metadata?: Prisma.InputJsonValue;
}

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  record(entry: AuditLogRecord) {
    return this.prisma.auditLog.create({
      data: {
        userId: entry.userId,
        collegeId: entry.collegeId,
        action: entry.action as AuditAction,
        ipAddress: entry.ipAddress,
        entityType: entry.entityType,
        entityId: entry.entityId,
        metadata: entry.metadata,
      },
    });
  }

  list(currentUser: AuthenticatedUser) {
    return this.prisma.auditLog.findMany({
      where: currentUser.role === 'Super Admin' ? {} : { collegeId: currentUser.collegeId },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }
}
