process.loadEnvFile?.('.env');
import { PrismaClient, GeneratedFileFormat, Prisma } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const rolePermissionMap: Record<string, string[]> = {
  'Super Admin': ['users.manage', 'colleges.manage', 'uploads.manage', 'reports.read', 'audit.read', 'settings.manage'],
  'College Admin': ['users.manage', 'uploads.manage', 'reports.read', 'audit.read', 'settings.manage'],
  Operator: ['uploads.manage', 'reports.read'],
  Viewer: ['reports.read'],
};

async function main() {
  for (const key of new Set(Object.values(rolePermissionMap).flat())) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: key },
    });
  }

  for (const [name, permissions] of Object.entries(rolePermissionMap)) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} role` },
    });

    for (const permissionKey of permissions) {
      const permission = await prisma.permission.findUniqueOrThrow({ where: { key: permissionKey } });
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }

  const college = await prisma.college.upsert({
    where: { tenantSlug: 'greenfield-university' },
    update: {},
    create: {
      code: 'GFU001',
      name: 'Greenfield University',
      tenantSlug: 'greenfield-university',
      email: 'nad@gfu.edu',
      contactNumber: '+91-9876543210',
      nadInstitutionId: 'NAD-GFU-001',
    },
  });

  const schema = await prisma.nadSchema.upsert({
    where: { id: 'seed-nad-schema-v1' },
    update: {},
    create: {
      id: 'seed-nad-schema-v1',
      name: 'Default NAD CSV Schema',
      version: '2026.1',
      format: GeneratedFileFormat.CSV,
      isDefault: true,
      config: {
        delimiter: ',',
        rootNode: 'students',
        fields: [
          { key: 'candidate_name', label: 'Candidate Name', required: true },
          { key: 'registration_number', label: 'Registration Number', required: true },
          { key: 'degree_name', label: 'Degree Name', required: true },
          { key: 'passing_year', label: 'Passing Year', required: true }
        ]
      },
    },
  });

  const superAdminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'Super Admin' } });
  const passwordHash = await argon2.hash('ChangeMe123!');

  await prisma.user.upsert({
    where: { email: 'superadmin@nad-platform.local' },
    update: {},
    create: {
      name: 'Platform Super Admin',
      email: 'superadmin@nad-platform.local',
      passwordHash,
      roleId: superAdminRole.id,
    },
  });

  const collegeAdminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'College Admin' } });
  await prisma.user.upsert({
    where: { email: 'admin@gfu.edu' },
    update: {},
    create: {
      name: 'GFU College Admin',
      email: 'admin@gfu.edu',
      passwordHash,
      roleId: collegeAdminRole.id,
      collegeId: college.id,
    },
  });

  await prisma.mappingTemplate.create({
    data: {
      collegeId: college.id,
      name: 'Default Degree Mapping',
      sourceColumns: ['Student Name', 'Registration No', 'Degree', 'Passing Year'] as Prisma.InputJsonValue,
      targetSchema: (schema.config ?? {}) as Prisma.InputJsonValue,
      confidence: 0.92,
    },
  }).catch(() => undefined);
}

main()
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
