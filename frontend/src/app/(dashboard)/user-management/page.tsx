import { Topbar } from '../../../components/layout/topbar';
import { Card } from '../../../components/ui/card';

const users = [
  ['Platform Super Admin', 'superadmin@nad-platform.local', 'Super Admin'],
  ['GFU College Admin', 'admin@gfu.edu', 'College Admin'],
  ['GFU Operator', 'operator@gfu.edu', 'Operator'],
];

export default function UserManagementPage() {
  return (
    <div>
      <Topbar title="User Management" subtitle="Control access through tenant-aware RBAC for admins, operators, and read-only users." />
      <Card>
        <div className="grid grid-cols-3 gap-4 border-b border-slate-200 pb-3 text-sm font-medium text-slate-500">
          <span>Name</span>
          <span>Email</span>
          <span>Role</span>
        </div>
        <div className="divide-y divide-slate-100">
          {users.map((row) => (
            <div key={row.join('-')} className="grid grid-cols-3 gap-4 py-4 text-sm text-slate-700">
              {row.map((cell) => <span key={cell}>{cell}</span>)}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
