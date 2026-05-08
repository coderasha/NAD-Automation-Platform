import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { extname } from 'path';
import * as Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { JobsService } from '../jobs/jobs.service';
import { MappingsService } from '../mappings/mappings.service';
import { NotificationsService } from '../notifications/notifications.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly jobsService: JobsService,
    private readonly mappingsService: MappingsService,
    private readonly auditLogsService: AuditLogsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createUpload(file: Express.Multer.File, currentUser: AuthenticatedUser) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const extension = extname(file.originalname).toLowerCase();
    if (!['.xlsx', '.xls', '.csv'].includes(extension)) {
      throw new BadRequestException('Unsupported file format');
    }
    if (file.size > 50 * 1024 * 1024) {
      throw new BadRequestException('File exceeds 50MB limit');
    }

    const storageKey = `uploads/${currentUser.collegeId ?? 'global'}/${Date.now()}-${file.originalname}`;
    await this.storage.uploadBuffer(process.env.MINIO_BUCKET_UPLOADS ?? 'nad-uploads', storageKey, file.buffer, file.mimetype);

    const uploadJob = await this.prisma.uploadJob.create({
      data: {
        collegeId: currentUser.collegeId ?? '',
        uploadedById: currentUser.sub,
        fileName: file.originalname,
        originalFileName: file.originalname,
        fileType: extension === '.csv' ? 'CSV' : extension === '.xls' ? 'XLS' : 'XLSX',
        status: 'UPLOADED',
        storageKey,
        fileSize: BigInt(file.size),
      },
    });

    await this.jobsService.enqueueFileProcessing(uploadJob.id);
    await this.auditLogsService.record({
      userId: currentUser.sub,
      collegeId: currentUser.collegeId,
      action: 'FILE_UPLOADED',
      entityType: 'UploadJob',
      entityId: uploadJob.id,
      metadata: { fileName: file.originalname },
    });
    await this.notificationsService.create({
      collegeId: currentUser.collegeId,
      type: 'INFO',
      title: 'Upload received',
      message: `${file.originalname} has been queued for background processing`,
      payload: { uploadJobId: uploadJob.id },
    });

    return uploadJob;
  }

  async listJobs(currentUser: AuthenticatedUser) {
    return this.prisma.uploadJob.findMany({
      where: this.scope(currentUser),
      include: { generatedFiles: true, nadUploads: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getJob(id: string, currentUser: AuthenticatedUser) {
    const job = await this.prisma.uploadJob.findUnique({
      where: { id },
      include: { uploadedFiles: true, generatedFiles: true, nadUploads: true, validationErrors: true },
    });
    this.ensureScope(job, currentUser);
    return job;
  }

  async getErrors(id: string, currentUser: AuthenticatedUser) {
    await this.getJob(id, currentUser);
    return this.prisma.validationError.findMany({ where: { uploadJobId: id }, orderBy: [{ rowNumber: 'asc' }, { fieldName: 'asc' }] });
  }

  async processUploadJob(uploadJobId: string) {
    const uploadJob = await this.prisma.uploadJob.findUnique({ where: { id: uploadJobId } });
    if (!uploadJob) {
      throw new NotFoundException('Upload job not found');
    }

    await this.prisma.uploadJob.update({ where: { id: uploadJobId }, data: { status: 'PROCESSING' } });
    const buffer = await this.storage.downloadBuffer(process.env.MINIO_BUCKET_UPLOADS ?? 'nad-uploads', uploadJob.storageKey);

    const { headers, rows, sheetName } = parseDataset(uploadJob.fileType, buffer);
    const mapping = await this.mappingsService.suggestMappings(headers, uploadJob.collegeId);
    const normalizedRows = rows.map((row) => normalizeRow(row, mapping));
    const normalizedDataKey = `normalized/${uploadJob.collegeId}/${uploadJob.id}.json`;
    await this.storage.uploadBuffer(
      process.env.MINIO_BUCKET_REPORTS ?? 'nad-reports',
      normalizedDataKey,
      Buffer.from(JSON.stringify(normalizedRows)),
      'application/json',
    );

    await this.prisma.uploadedFile.create({
      data: {
        uploadJobId,
        sheetName,
        columnPreview: headers as Prisma.InputJsonValue,
        rowPreview: normalizedRows.slice(0, 5) as Prisma.InputJsonValue,
      },
    });

    await this.prisma.uploadJob.update({
      where: { id: uploadJobId },
      data: {
        status: 'MAPPED',
        sheetName,
        totalRows: normalizedRows.length,
        metadata: {
          headers,
          mapping,
          normalizedDataKey,
        } as Prisma.InputJsonValue,
      },
    });

    await this.jobsService.enqueueValidation(uploadJobId);
    return { uploadJobId, totalRows: normalizedRows.length, sheetName, mapping };
  }

  private scope(currentUser: AuthenticatedUser) {
    return currentUser.role === 'Super Admin' ? {} : { collegeId: currentUser.collegeId };
  }

  private ensureScope(job: { collegeId: string } | null, currentUser: AuthenticatedUser) {
    if (!job) {
      throw new NotFoundException('Upload job not found');
    }
    if (currentUser.role !== 'Super Admin' && job.collegeId !== currentUser.collegeId) {
      throw new ForbiddenException('Access denied');
    }
  }
}

function parseDataset(fileType: 'XLSX' | 'XLS' | 'CSV', buffer: Buffer) {
  if (fileType === 'CSV') {
    const parsed = Papa.parse<Record<string, unknown>>(buffer.toString(), { header: true, skipEmptyLines: true });
    return { headers: parsed.meta.fields ?? [], rows: parsed.data, sheetName: 'Sheet1' };
  }
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  return { headers, rows, sheetName };
}

function normalizeRow(row: Record<string, unknown>, mapping: Array<{ sourceColumn: string; targetField: string | null }>) {
  const normalized: Record<string, unknown> = {};
  for (const entry of mapping) {
    if (entry.targetField) {
      normalized[entry.targetField] = row[entry.sourceColumn];
    }
  }
  return { ...row, ...normalized };
}
