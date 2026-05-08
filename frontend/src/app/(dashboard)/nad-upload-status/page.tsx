import { Topbar } from '../../../components/layout/topbar';
import { Card } from '../../../components/ui/card';

const statuses = [
  ['Batch-001', 'API', 'SUCCESS'],
  ['Batch-002', 'PORTAL_AUTOMATION', 'RETRYING'],
  ['Batch-003', 'API', 'FAILED'],
];

export default function NadUploadStatusPage() {
  return (
    <div>
      <Topbar title="NAD Upload Status" subtitle="Observe outbound NAD submissions across API and portal automation modes." />
      <div className="grid gap-4 md:grid-cols-3">
        {statuses.map(([batch, mode, status]) => (
          <Card key={batch}>
            <p className="font-heading text-lg font-semibold text-slate-950">{batch}</p>
            <p className="mt-2 text-sm text-slate-500">Mode: {mode}</p>
            <p className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{status}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
