import { Topbar } from '../../../components/layout/topbar';
import { UploadDropzone } from '../../../components/uploads/upload-dropzone';
import { Card } from '../../../components/ui/card';

export default function UploadCenterPage() {
  return (
    <div>
      <Topbar title="Upload Center" subtitle="Store files first, process them asynchronously, and monitor every stage of the NAD pipeline." />
      <UploadDropzone />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ['1. Storage', 'Raw files land in MinIO/S3 before any parsing starts.'],
          ['2. Mapping', 'The worker infers NAD fields using fuzzy matching and saved templates.'],
          ['3. Validation', 'Errors are persisted with row-level details for downloadable remediation.'],
        ].map(([title, text]) => (
          <Card key={title}>
            <p className="font-heading text-lg font-semibold text-slate-950">{title}</p>
            <p className="mt-2 text-sm text-slate-600">{text}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
