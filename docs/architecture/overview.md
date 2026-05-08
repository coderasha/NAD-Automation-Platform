# NAD Automation Platform Architecture

```mermaid
flowchart LR
  FE[Next.js Frontend] --> API[NestJS API]
  API --> PG[(PostgreSQL)]
  API --> R[(Redis / BullMQ)]
  API --> S3[(MinIO / S3)]
  R --> W[Background Workers]
  W --> S3
  W --> NAD[NAD API or Portal Automation]
```

## Processing Flow
1. User uploads CSV/XLS/XLSX from the Upload Center.
2. Backend stores the file in object storage and creates an `UploadJob`.
3. BullMQ queues worker processing outside the request-response cycle.
4. Smart mapping infers NAD fields using fuzzy search and tenant templates.
5. Validation rules persist row-level errors for remediation.
6. NAD schema generator emits CSV, JSON, or XML from database-driven schema config.
7. NAD uploader sends the generated file through API mode or Playwright portal mode.
8. Audit logs and notifications capture operational activity.
