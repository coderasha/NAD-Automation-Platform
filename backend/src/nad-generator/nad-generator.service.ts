import { Injectable, NotFoundException } from '@nestjs/common';
import { create } from 'xmlbuilder2';
import { PrismaService } from '../common/prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class NadGeneratorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async generateForJob(uploadJobId: string) {
    const uploadJob = await this.prisma.uploadJob.findUnique({ where: { id: uploadJobId } });
    if (!uploadJob) {
      throw new NotFoundException('Upload job not found');
    }

    const schema = await this.prisma.nadSchema.findFirst({
      where: { OR: [{ collegeId: uploadJob.collegeId }, { isDefault: true }] },
      orderBy: [{ collegeId: 'desc' }, { updatedAt: 'desc' }],
    });
    if (!schema) {
      throw new NotFoundException('NAD schema not configured');
    }

    const normalizedKey = (uploadJob.metadata as Record<string, unknown> | null)?.normalizedDataKey as string | undefined;
    if (!normalizedKey) {
      throw new NotFoundException('Normalized dataset missing');
    }

    const data = await this.storage.downloadBuffer(process.env.MINIO_BUCKET_REPORTS ?? 'nad-reports', normalizedKey);
    const rows = JSON.parse(data.toString()) as Record<string, unknown>[];
    const config = schema.config as { fields?: Array<{ key: string; label: string }> };
    const fields = config.fields ?? [];

    let content = '';
    let extension = schema.format.toLowerCase();
    if (schema.format === 'CSV') {
      const header = fields.map((field) => field.label).join(',');
      const body = rows.map((row) => fields.map((field) => escapeCsv(row[field.key])).join(',')).join('\n');
      content = `${header}\n${body}`;
      extension = 'csv';
    } else if (schema.format === 'JSON') {
      content = JSON.stringify(rows.map((row) => pickFields(row, fields)), null, 2);
      extension = 'json';
    } else {
      content = create({ version: '1.0' })
        .ele('students')
        .ele(rows.map((row) => ({ student: pickFields(row, fields) })))
        .end({ prettyPrint: true });
      extension = 'xml';
    }

    const fileName = `${uploadJob.id}.${extension}`;
    const storageKey = `generated/${uploadJob.collegeId}/${fileName}`;
    await this.storage.uploadBuffer(
      process.env.MINIO_BUCKET_GENERATED ?? 'nad-generated',
      storageKey,
      Buffer.from(content),
      schema.format === 'XML' ? 'application/xml' : schema.format === 'JSON' ? 'application/json' : 'text/csv',
    );

    const generated = await this.prisma.generatedFile.create({
      data: {
        uploadJobId,
        schemaId: schema.id,
        format: schema.format,
        storageKey,
        fileName,
      },
    });

    await this.prisma.uploadJob.update({ where: { id: uploadJobId }, data: { status: 'GENERATED' } });
    return generated;
  }
}

function pickFields(row: Record<string, unknown>, fields: Array<{ key: string; label: string }>) {
  return Object.fromEntries(fields.map((field) => [field.key, row[field.key] ?? '']));
}

function escapeCsv(value: unknown) {
  const stringValue = String(value ?? '');
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}
