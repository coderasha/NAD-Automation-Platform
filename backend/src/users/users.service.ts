import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByIdWithRole(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });
  }

  list(currentUser: AuthenticatedUser) {
    return this.prisma.user.findMany({
      where: currentUser.role === 'Super Admin' ? {} : { collegeId: currentUser.collegeId },
      include: { role: true, college: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateUserDto, currentUser: AuthenticatedUser) {
    const passwordHash = await argon2.hash(dto.password);
    return this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        roleId: dto.roleId,
        collegeId: currentUser.role === 'Super Admin' ? dto.collegeId : currentUser.collegeId,
      },
      include: { role: true, college: true },
    });
  }

  async updateRefreshToken(userId: string, refreshToken: string) {
    const hash = await argon2.hash(refreshToken);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hash, lastLoginAt: new Date() },
    });
  }

  clearRefreshToken(userId: string) {
    return this.prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
  }
}
