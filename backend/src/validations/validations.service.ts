import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

interface StudentRecord {
  candidate_name?: string;
  registration_number?: string;
  degree_name?: string;
  passing_year?: string | number;
  aadhaar_number?: string;
  date_of_birth?: string;
  marks_obtained?: string | number;
  [key: string]: unknown;
}

@Injectable()
export class ValidationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async runForJob(uploadJobId: string) {
    const uploadJob = await this.prisma.uploadJob.findUnique({ where: { id: uploadJobId } });
    if (!uploadJob) {
      throw new NotFoundException('Upload job not found');
    }

    const normalizedKey = (uploadJob.metadata as Record<string, unknown> | null)?.normalizedDataKey as string | undefined;
    if (!normalizedKey) {
      throw new NotFoundException('Normalized dataset not found for job');
    }

    const data = await this.storage.downloadBuffer(process.env.MINIO_BUCKET_REPORTS ?? 'nad-reports', normalizedKey);
    const rows = JSON.parse(data.toString()) as StudentRecord[];

    await this.prisma.validationError.deleteMany({ where: { uploadJobId } });

    const seen = new Set<string>();
    const errors = rows.flatMap((row, index) => {
      const rowNumber = index + 2;
      const currentErrors: Array<{ rowNumber: number; fieldName: string; invalidValue?: string; errorType: string; message: string }> = [];
      for (const field of ['candidate_name', 'registration_number', 'degree_name', 'passing_year'] as const) {
        if (!row[field]) {
          currentErrors.push({ rowNumber, fieldName: field, invalidValue: '', errorType: 'MANDATORY_FIELD', message: `${field} is required` });
        }
      }
      if (row.registration_number) {
        const registration = String(row.registration_number);
        if (seen.has(registration)) {
          currentErrors.push({ rowNumber, fieldName: 'registration_number', invalidValue: registration, errorType: 'DUPLICATE', message: 'Duplicate registration number' });
        }
        if (!/^[A-Za-z0-9\-\/]{6,30}$/.test(registration)) {
          currentErrors.push({ rowNumber, fieldName: 'registration_number', invalidValue: registration, errorType: 'FORMAT', message: 'Registration number format invalid' });
        }
        seen.add(registration);
      }
      if (row.aadhaar_number && String(row.aadhaar_number).replace(/\D/g, '').length !== 12) {
        currentErrors.push({ rowNumber, fieldName: 'aadhaar_number', invalidValue: String(row.aadhaar_number), errorType: 'FORMAT', message: 'Aadhaar number must be 12 digits' });
      }
      if (row.passing_year) {
        const year = Number(row.passing_year);
        const currentYear = new Date().getFullYear();
        if (Number.isNaN(year) || year < 1950 || year > currentYear) {
          currentErrors.push({ rowNumber, fieldName: 'passing_year', invalidValue: String(row.passing_year), errorType: 'RANGE', message: 'Passing year is invalid' });
        }
      }
      if (row.marks_obtained) {
        const marks = Number(row.marks_obtained);
        if (Number.isNaN(marks) || marks < 0 || marks > 1000) {
          currentErrors.push({ rowNumber, fieldName: 'marks_obtained', invalidValue: String(row.marks_obtained), errorType: 'RANGE', message: 'Marks are out of range' });
        }
      }
      if (row.date_of_birth && Number.isNaN(Date.parse(String(row.date_of_birth)))) {
        currentErrors.push({ rowNumber, fieldName: 'date_of_birth', invalidValue: String(row.date_of_birth), errorType: 'DATE', message: 'Date of birth is invalid' });
      }
      return currentErrors;
    });

    if (errors.length > 0) {
      await this.prisma.validationError.createMany({ data: errors.map((error) => ({ ...error, uploadJobId })) });
    }

    await this.prisma.uploadJob.update({
      where: { id: uploadJobId },
      data: {
        status: 'VALIDATED',
        totalRows: rows.length,
        processedRows: rows.length,
        successRows: Math.max(0, rows.length - errors.length),
        failedRows: errors.length,
      },
    });

    return { uploadJobId, totalRows: rows.length, errors: errors.length };
  }
}
