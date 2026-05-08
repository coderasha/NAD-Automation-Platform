import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import Fuse from 'fuse.js';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuthenticatedUser } from '../common/types/authenticated-request.type';
import { CreateTemplateDto } from './dto/create-template.dto';

const canonicalFields = [
  { key: 'candidate_name', synonyms: ['student name', 'candidate name', 'student_name', 'name of student'] },
  { key: 'registration_number', synonyms: ['registration no', 'reg no', 'registration number', 'enrollment number'] },
  { key: 'degree_name', synonyms: ['degree', 'program', 'course name'] },
  { key: 'passing_year', synonyms: ['passing year', 'year of passing', 'graduation year'] },
  { key: 'marks_obtained', synonyms: ['marks', 'obtained marks', 'total marks'] },
  { key: 'aadhaar_number', synonyms: ['aadhaar', 'aadhaar no', 'aadhar number'] },
  { key: 'date_of_birth', synonyms: ['dob', 'date of birth', 'birth date'] },
];

@Injectable()
export class MappingsService {
  constructor(private readonly prisma: PrismaService) {}

  async suggestMappings(columns: string[], collegeId?: string) {
    const templates = collegeId
      ? await this.prisma.mappingTemplate.findMany({ where: { collegeId }, orderBy: { updatedAt: 'desc' }, take: 10 })
      : [];

    return columns.map((column) => {
      const normalized = column.toLowerCase().replace(/[_\-]+/g, ' ').trim();
      const candidates = canonicalFields.flatMap((field) =>
        field.synonyms.map((synonym) => ({ field: field.key, label: synonym })),
      );
      const fuse = new Fuse(candidates, { keys: ['label'], includeScore: true, threshold: 0.4 });
      const [best] = fuse.search(normalized);
      const templateMatch = templates.find((template) =>
        (template.sourceColumns as string[]).some((value) => value.toLowerCase() === normalized),
      );

      return {
        sourceColumn: column,
        targetField: templateMatch ? normalizedToTarget(templateMatch, column) : best?.item.field ?? null,
        confidence: templateMatch ? 0.98 : Number((1 - (best?.score ?? 1)).toFixed(2)),
      };
    });
  }

  listTemplates(currentUser: AuthenticatedUser) {
    return this.prisma.mappingTemplate.findMany({
      where: currentUser.role === 'Super Admin' ? {} : { collegeId: currentUser.collegeId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  createTemplate(dto: CreateTemplateDto, currentUser: AuthenticatedUser) {
    const data: Prisma.MappingTemplateCreateInput = {
      name: dto.name,
      description: dto.description,
      sourceColumns: dto.sourceColumns as Prisma.InputJsonValue,
      targetSchema: dto.targetSchema as Prisma.InputJsonValue,
      confidence: dto.confidence,
      college: {
        connect: {
          id: currentUser.collegeId ?? '',
        },
      },
    };

    return this.prisma.mappingTemplate.create({ data });
  }
}

function normalizedToTarget(template: { targetSchema: unknown }, column: string) {
  const schema = template.targetSchema as Record<string, unknown>;
  const mappings = (schema.mappings as Record<string, string> | undefined) ?? {};
  return mappings[column] ?? null;
}
