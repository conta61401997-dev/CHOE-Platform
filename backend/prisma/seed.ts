import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const permissions = [
    { code: 'USERS_READ' as const, name: 'Read users' },
    { code: 'USERS_WRITE' as const, name: 'Write users' },
    { code: 'ROLES_MANAGE' as const, name: 'Manage roles' },
    { code: 'AUDIT_READ' as const, name: 'Read audit logs' },
    { code: 'STUDY_PLAN_MANAGE' as const, name: 'Manage study plans' },
    { code: 'STUDY_SESSION_MANAGE' as const, name: 'Manage study sessions' },
    { code: 'AI_INTERACTION_USE' as const, name: 'Use AI interaction' },
    { code: 'CONTENT_MANAGE' as const, name: 'Manage content' },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { code: permission.code as any },
      update: {},
      create: permission,
    });
  }

  const roles = [
    { name: 'ADMIN' as const, description: 'Super administrator' },
    { name: 'MANAGER' as const, description: 'Manager' },
    { name: 'INSTRUCTOR' as const, description: 'Instructor' },
    { name: 'STUDENT' as const, description: 'Student' },
    { name: 'VIEWER' as const, description: 'Viewer' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name as any },
      update: {},
      create: role,
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  const instructorRole = await prisma.role.findUnique({ where: { name: 'INSTRUCTOR' } });
  const studentRole = await prisma.role.findUnique({ where: { name: 'STUDENT' } });

  for (const role of [adminRole, instructorRole, studentRole]) {
    if (!role) continue;
    const selectedPermissions = role.name === 'STUDENT'
      ? allPermissions.filter((p: { code: string }) => ['STUDY_PLAN_MANAGE', 'STUDY_SESSION_MANAGE', 'AI_INTERACTION_USE'].includes(p.code))
      : allPermissions;

    for (const permission of selectedPermissions) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const superAdminPassword = await argon2.hash('SuperAdmin123!');
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@choe.local' },
    update: {},
    create: {
      email: 'superadmin@choe.local',
      username: 'superadmin',
      name: 'Super Admin',
      passwordHash: superAdminPassword,
      status: 'ACTIVE',
    },
  });

  const adminRoleRecord = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  if (adminRoleRecord) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: superAdmin.id, roleId: adminRoleRecord.id } },
      update: {},
      create: { userId: superAdmin.id, roleId: adminRoleRecord.id },
    });
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});
