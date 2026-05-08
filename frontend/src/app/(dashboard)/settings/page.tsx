import { Topbar } from '../../../components/layout/topbar';
import { Card } from '../../../components/ui/card';

export default function SettingsPage() {
  return (
    <div>
      <Topbar title="Settings" subtitle="Manage NAD credentials, tenant defaults, storage policies, and retry behaviour." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="font-heading text-lg font-semibold text-slate-950">Tenant Defaults</p>
          <p className="mt-2 text-sm text-slate-600">Set default NAD schema, preferred upload mode, and validation strictness.</p>
        </Card>
        <Card>
          <p className="font-heading text-lg font-semibold text-slate-950">Automation Credentials</p>
          <p className="mt-2 text-sm text-slate-600">Securely store API secrets and portal credentials through backend-managed encrypted configuration.</p>
        </Card>
      </div>
    </div>
  );
}
