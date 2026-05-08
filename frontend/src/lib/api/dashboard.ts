import { apiFetch } from './client';

export async function getDashboard() {
  return apiFetch<{
    summary: {
      totalColleges: number;
      totalJobs: number;
      completedJobs: number;
      failedJobs: number;
      validationFailures: number;
      uploadSuccessRate: number;
    };
    recentJobs: Array<Record<string, unknown>>;
  }>('/reports');
}
