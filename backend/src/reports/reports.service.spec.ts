import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  it('computes dashboard summary metrics', async () => {
    const prisma = {
      uploadJob: {
        findMany: jest.fn().mockResolvedValue([{ status: 'COMPLETED' }, { status: 'FAILED' }]),
        count: jest
          .fn()
          .mockResolvedValueOnce(2)
          .mockResolvedValueOnce(1)
          .mockResolvedValueOnce(1),
      },
      validationError: {
        count: jest.fn().mockResolvedValue(3),
      },
      college: {
        count: jest.fn().mockResolvedValue(5),
      },
    };

    const service = new ReportsService(prisma as never);
    const result = await service.dashboard({
      sub: 'user-1',
      email: 'admin@example.com',
      role: 'Super Admin',
      permissions: [],
    });

    expect(result.summary).toEqual({
      totalColleges: 5,
      totalJobs: 2,
      completedJobs: 1,
      failedJobs: 1,
      validationFailures: 3,
      uploadSuccessRate: 50,
    });
    expect(result.recentJobs).toHaveLength(2);
  });
});
