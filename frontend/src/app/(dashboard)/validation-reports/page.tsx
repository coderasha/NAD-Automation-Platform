import { Topbar } from '../../../components/layout/topbar';
import { Card } from '../../../components/ui/card';

const rows = [
  ['12', 'aadhaar_number', '1234', 'FORMAT', 'Aadhaar number must be 12 digits'],
  ['18', 'passing_year', '2045', 'RANGE', 'Passing year is invalid'],
  ['27', 'registration_number', 'AB12', 'FORMAT', 'Registration number format invalid'],
];

export default function ValidationReportsPage() {
  return (
    <div>
      <Topbar title="Validation Reports" subtitle="Detailed remediation queue for mandatory fields, format violations, duplicates, and NAD schema issues." />
      <Card>
        <div className="grid grid-cols-5 gap-4 border-b border-slate-200 pb-3 text-sm font-medium text-slate-500">
          <span>Row</span>
          <span>Field</span>
          <span>Value</span>
          <span>Type</span>
          <span>Message</span>
        </div>
        <div className="divide-y divide-slate-100">
          {rows.map((row) => (
            <div key={row.join('-')} className="grid grid-cols-5 gap-4 py-4 text-sm text-slate-700">
              {row.map((cell) => <span key={cell}>{cell}</span>)}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
