"use client";

import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../../store/theme-store';
import { Button } from '../ui/button';

export function Topbar({ title, subtitle }: { title: string; subtitle: string }) {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="font-heading text-3xl font-semibold text-slate-950">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
      <Button variant="secondary" className="gap-2 self-start" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
      </Button>
    </div>
  );
}
