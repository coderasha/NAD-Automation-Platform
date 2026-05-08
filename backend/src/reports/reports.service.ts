import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard(currentUser: AuthenticatedUser) {
    const where = currentUser.role === 'Super Admin' ? {} : { collegeId: currentUser.collegeId };
    const [recentJobs, totalJobs, totalErrors, colleges, completedJobs, failedJobs] = await Promise.all([
      this.prisma.uploadJob.findMany({ where, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.uploadJob.count({ where }),
      this.prisma.validationError.count({ where: currentUser.role === 'Super Admin' ? {} : { uploadJob: { is: { collegeId: currentUser.collegeId } } } }),
      this.prisma.college.count(),
      this.prisma.uploadJob.count({ where: { ...where, status: 'COMPLETED' } }),
      this.prisma.uploadJob.count({ where: { ...where, status: 'FAILED' } }),
    ]);

    const uploadSuccessRate = totalJobs === 0 ? 0 : Number(((completedJobs / totalJobs) * 100).toFixed(2));

    return {
      summary: {
        totalColleges: colleges,
        totalJobs,
        completedJobs,
        failedJobs,
        validationFailures: totalErrors,
        uploadSuccessRate,
      },
      recentJobs,
    };
  }
}
