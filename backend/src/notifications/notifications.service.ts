import { Injectable } from '@nestjs/common';
import { NotificationType, Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  listMine(currentUser: AuthenticatedUser) {
    return this.prisma.notification.findMany({
      where: {
        OR: [{ userId: currentUser.sub }, { collegeId: currentUser.collegeId }],
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  create(params: {
    title: string;
    message: string;
    type: NotificationType;
    userId?: string;
    collegeId?: string;
    payload?: Prisma.InputJsonValue;
  }) {
    return this.prisma.notification.create({
      data: {
        title: params.title,
        message: params.message,
        type: params.type,
        userId: params.userId,
        collegeId: params.collegeId,
        payload: params.payload,
      },
    });
  }
}
