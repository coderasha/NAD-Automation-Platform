import { Topbar } from '../../../components/layout/topbar';
import { Card } from '../../../components/ui/card';

export default function AnalyticsPage() {
  return (
    <div>
      <Topbar title="Analytics" subtitle="Track processing latency, validation density, and upload throughput by tenant." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="font-heading text-lg font-semibold text-slate-950">Processing Time</p>
          <p className="mt-3 text-sm text-slate-600">Median file-to-validation completion time can be surfaced from BullMQ job metrics and upload timestamps.</p>
        </Card>
        <Card>
          <p className="font-heading text-lg font-semibold text-slate-950">College Activity</p>
          <p className="mt-3 text-sm text-slate-600">Tenant usage trends help separate healthy self-service colleges from high-support accounts.</p>
        </Card>
      </div>
    </div>
  );
}
