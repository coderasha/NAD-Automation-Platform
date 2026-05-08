# NAD Automation Platform

NAD Automation Platform is a multi-tenant SaaS application for colleges and universities to transform academic spreadsheets into NAD-ready output, validate records at scale, and automate downstream NAD uploads through API or browser automation.

## Monorepo Structure
- `frontend`: Next.js 15 App Router UI
- `backend`: NestJS API, queues, Prisma schema, and workers
- `infra`: container and Kubernetes deployment assets
- `docs`: architecture notes
- `samples`: sample input data and schema assets

## Core Capabilities
- Multi-tenant college onboarding with RBAC
- JWT authentication with refresh tokens and secure cookies
- Async file ingestion backed by MinIO/S3 and BullMQ
- Smart column mapping using Fuse.js and reusable templates
- Validation engine for mandatory fields, duplicates, dates, marks, Aadhaar, registration numbers, and year rules
- NAD schema generation for CSV, JSON, and XML from configurable schema data
- NAD outbound integration via API mode or Playwright portal automation mode
- Audit logs, notifications, reports, and analytics surfaces

## Local Development
1. Copy `.env.example` to `.env` and update secrets.
2. Install dependencies with `pnpm install`.
3. Start infrastructure with `docker-compose up -d postgres redis minio`.
4. Generate Prisma client with `pnpm --filter backend prisma:generate`.
5. Run migrations with `pnpm --filter backend prisma:migrate`.
6. Seed initial data with `pnpm seed`.
7. Start both apps with `pnpm dev`.

## Docker
- `docker-compose.yml` provisions `frontend`, `backend`, `postgres`, `redis`, and `minio`.
- Backend listens on `:4000` and frontend on `:3000`.
- MinIO console is exposed on `:9001`.

## API Highlights
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `POST /api/upload`
- `GET /api/jobs`
- `GET /api/jobs/:id`
- `GET /api/jobs/:id/errors`
- `POST /api/jobs/:id/generate`
- `POST /api/jobs/:id/upload`
- `GET /api/templates`
- `POST /api/templates`
- `GET /api/audit-logs`
- `GET /api/reports`

Swagger UI is served from `/api/docs`.

## Background Processing
- `file-processing`
- `validation`
- `nad-generation`
- `nad-upload`
- `retry-failures`

All heavy file parsing and NAD operations run outside the request-response cycle.

## Sample Assets
- `samples/sample_degree_upload.csv`
- `samples/nad-schema-default.json`
- `samples/generate-sample-xlsx.js`

## Deployment
- Docker build files exist under `backend/Dockerfile` and `frontend/Dockerfile`.
- Kubernetes-ready manifests are under `infra/k8s`.
- GitHub Actions CI is under `.github/workflows/ci.yml`.

## Notes
- The repo currently contains a production-oriented scaffold with concrete module boundaries, APIs, queue workers, and UI surfaces.
- Before running end-to-end, install dependencies, apply Prisma migrations, and verify environment-specific NAD credentials/selectors.
