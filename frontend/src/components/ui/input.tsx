import { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils/cn';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none ring-0 transition focus:border-slate-950', props.className)} />;
}
