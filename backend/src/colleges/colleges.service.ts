import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateCollegeDto } from './dto/create-college.dto';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';

@Injectable()
export class CollegesService {
  constructor(private readonly prisma: PrismaService) {}

  list(currentUser: AuthenticatedUser) {
    return this.prisma.college.findMany({
      where: currentUser.role === 'Super Admin' ? {} : { id: currentUser.collegeId },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(dto: CreateCollegeDto) {
    return this.prisma.college.create({ data: dto });
  }
}
