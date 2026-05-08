"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, FileSpreadsheet, FolderCog, LayoutDashboard, ScrollText, Settings, ShieldCheck, UploadCloud, Users } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

const items = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/upload-center', label: 'Upload Center', icon: UploadCloud },
  { href: '/mappings', label: 'Mappings', icon: FolderCog },
  { href: '/validation-reports', label: 'Validation Reports', icon: FileSpreadsheet },
  { href: '/nad-upload-status', label: 'NAD Upload Status', icon: ShieldCheck },
  { href: '/audit-logs', label: 'Audit Logs', icon: ScrollText },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/user-management', label: 'User Management', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-full flex-col rounded-[2rem] bg-slate-950 p-5 text-white shadow-panel">
      <div className="mb-8">
        <p className="font-heading text-2xl font-semibold">NAD</p>
        <p className="text-sm text-slate-300">Automation Platform</p>
      </div>
      <nav className="space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white',
                pathname === item.href && 'bg-white text-slate-950',
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
