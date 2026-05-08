import { Topbar } from '../../../components/layout/topbar';
import { Card } from '../../../components/ui/card';

const suggestions = [
  ['Student Name', 'candidate_name', '98%'],
  ['Reg No', 'registration_number', '94%'],
  ['Course', 'degree_name', '89%'],
  ['Year Of Passing', 'passing_year', '96%'],
];

export default function MappingsPage() {
  return (
    <div>
      <Topbar title="Mapping Interface" subtitle="Review fuzzy matches, override low-confidence fields, and save reusable templates per college." />
      <Card>
        <div className="grid grid-cols-[1fr_1fr_120px] gap-4 border-b border-slate-200 pb-3 text-sm font-medium text-slate-500">
          <span>Source Column</span>
          <span>NAD Field</span>
          <span>Confidence</span>
        </div>
        <div className="divide-y divide-slate-100">
          {suggestions.map(([source, target, score]) => (
            <div key={source} className="grid grid-cols-[1fr_1fr_120px] gap-4 py-4 text-sm text-slate-700">
              <span>{source}</span>
              <span>{target}</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-center text-emerald-700">{score}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
