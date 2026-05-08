"use client";

import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

export function UploadDropzone() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState('');

  return (
    <Card className="border-dashed border-slate-300 bg-gradient-to-br from-amber-50 via-white to-sky-50">
      <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
        <div className="rounded-full bg-slate-950 p-4 text-white">
          <UploadCloud className="h-6 w-6" />
        </div>
        <div>
          <p className="font-heading text-xl text-slate-950">Drop NAD source files here</p>
          <p className="text-sm text-slate-500">Supports CSV, XLS, and XLSX. Files are stored first and processed asynchronously.</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".csv,.xls,.xlsx"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setFileName(file.name);
            toast.success(`${file.name} selected. Hook this to the backend upload endpoint.`);
          }}
        />
        <Button onClick={() => inputRef.current?.click()}>Choose File</Button>
        {fileName ? <p className="text-sm text-slate-600">Selected: {fileName}</p> : null}
      </div>
    </Card>
  );
}
