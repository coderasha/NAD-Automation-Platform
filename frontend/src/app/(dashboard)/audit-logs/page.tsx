import { Topbar } from '../../../components/layout/topbar';
import { Card } from '../../../components/ui/card';

const logs = [
  ['2026-05-08 10:10', 'admin@gfu.edu', 'FILE_UPLOADED', 'degree_batch_april.xlsx'],
  ['2026-05-08 10:14', 'admin@gfu.edu', 'MAPPING_UPDATED', 'Default Degree Mapping'],
  ['2026-05-08 10:22', 'operator@gfu.edu', 'NAD_UPLOAD_TRIGGERED', 'Batch-001'],
];

export default function AuditLogsPage() {
  return (
    <div>
      <Topbar title="Audit Logs" subtitle="Full traceability for uploads, mapping edits, validations, and NAD delivery actions." />
      <Card>
        <div className="grid grid-cols-4 gap-4 border-b border-slate-200 pb-3 text-sm font-medium text-slate-500">
          <span>Timestamp</span>
          <span>User</span>
          <span>Action</span>
          <span>Metadata</span>
        </div>
        <div className="divide-y divide-slate-100">
          {logs.map((row) => (
            <div key={row.join('-')} className="grid grid-cols-4 gap-4 py-4 text-sm text-slate-700">
              {row.map((cell) => <span key={cell}>{cell}</span>)}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
