import type { ReactNode } from 'react';
import { Sidebar } from '../../components/layout/sidebar';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="grid min-h-[calc(100vh-2rem)] gap-6 lg:grid-cols-[280px_1fr]">
        <Sidebar />
        <section className="rounded-[2rem] bg-white/65 p-6 shadow-panel backdrop-blur">{children}</section>
      </div>
    </main>
  );
}
