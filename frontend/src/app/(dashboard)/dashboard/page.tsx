"use client";

import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Topbar } from '../../../components/layout/topbar';
import { StatCard } from '../../../components/dashboard/stat-card';
import { Card } from '../../../components/ui/card';
import { useDashboard } from '../../../hooks/use-dashboard';

const fallbackChart = [
  { name: 'Mon', uploads: 3 },
  { name: 'Tue', uploads: 8 },
  { name: 'Wed', uploads: 5 },
  { name: 'Thu', uploads: 11 },
  { name: 'Fri', uploads: 7 },
];

export default function DashboardPage() {
  const dashboard = useDashboard();
  const summary = dashboard.data?.summary ?? {
    totalColleges: 12,
    totalJobs: 184,
    completedJobs: 162,
    failedJobs: 7,
    validationFailures: 46,
    uploadSuccessRate: 88.04,
  };

  return (
    <div>
      <Topbar title="Platform Dashboard" subtitle="Cross-college NAD processing health, throughput, and risk overview." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tenant Colleges" value={String(summary.totalColleges)} hint="Active institutions onboarded" />
        <StatCard label="Jobs Processed" value={String(summary.totalJobs)} hint="Upload and transformation workload" />
        <StatCard label="Completed" value={String(summary.completedJobs)} hint="Successful NAD-ready batches" />
        <StatCard label="Success Rate" value={`${summary.uploadSuccessRate}%`} hint="Recent upload completion rate" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <p className="font-heading text-xl font-semibold text-slate-950">Weekly Processing Volume</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fallbackChart}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="uploads" fill="#0f172a" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <p className="font-heading text-xl font-semibold text-slate-950">Operational Priorities</p>
          <div className="mt-6 space-y-4 text-sm text-slate-600">
            <div className="rounded-2xl bg-amber-50 p-4">Mappings with confidence under 80% should be reviewed before bulk generation.</div>
            <div className="rounded-2xl bg-emerald-50 p-4">Queue-backed processing keeps heavy Excel parsing out of the request cycle.</div>
            <div className="rounded-2xl bg-sky-50 p-4">Per-college templates reduce repeated column correction effort across batches.</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
