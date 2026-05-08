"use client";

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  return (
    <main className="grid min-h-screen place-items-center px-6 py-12">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] bg-slate-950 p-10 text-white shadow-panel">
          <p className="text-sm uppercase tracking-[0.2em] text-amber-300">Enterprise NAD Workflow</p>
          <h1 className="mt-4 font-heading text-5xl font-semibold">Automate uploads, validation, and NAD delivery across colleges.</h1>
          <p className="mt-6 max-w-xl text-base text-slate-300">Multi-tenant SaaS architecture for academic data onboarding, smart mapping, NAD file generation, and automated portal/API submission.</p>
        </section>
        <Card className="p-8">
          <h2 className="font-heading text-2xl font-semibold text-slate-950">Sign in</h2>
          <form
            className="mt-6 space-y-4"
            onSubmit={form.handleSubmit(async () => {
              toast.success('Authentication flow scaffolded. Connect this form to /api/auth/login to go live.');
              router.push('/dashboard');
            })}
          >
            <div>
              <label className="mb-2 block text-sm text-slate-600">Email</label>
              <Input {...form.register('email')} placeholder="admin@college.edu" />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-600">Password</label>
              <Input type="password" {...form.register('password')} placeholder="••••••••" />
            </div>
            <Button type="submit" className="w-full">Access Platform</Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
