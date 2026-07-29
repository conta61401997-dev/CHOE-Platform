import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as argon2 from 'argon2';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedPermissions();
    await this.seedRoles();
    await this.seedUsers();
  }

  private async seedPermissions() {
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
      await this.prisma.permission.upsert({
        where: { code: permission.code as any },
        update: {},
        create: permission,
      });
    }
  }

  private async seedRoles() {
    const roles = [
      { name: 'ADMIN' as const, description: 'Super administrator' },
      { name: 'MANAGER' as const, description: 'Manager' },
      { name: 'INSTRUCTOR' as const, description: 'Instructor' },
      { name: 'STUDENT' as const, description: 'Student' },
      { name: 'VIEWER' as const, description: 'Viewer' },
    ];

    for (const role of roles) {
      await this.prisma.role.upsert({
        where: { name: role.name as any },
        update: {},
        create: role,
      });
    }

    const adminRole = await this.prisma.role.findUnique({ where: { name: 'ADMIN' } });
    const managerRole = await this.prisma.role.findUnique({ where: { name: 'MANAGER' } });
    const instructorRole = await this.prisma.role.findUnique({ where: { name: 'INSTRUCTOR' } });
    const studentRole = await this.prisma.role.findUnique({ where: { name: 'STUDENT' } });
    const permissions = await this.prisma.permission.findMany();

    for (const role of [adminRole, managerRole, instructorRole, studentRole]) {
      if (!role) continue;
      const selected = permissions.filter((p: { code: string }) => role.name !== 'STUDENT' || ['STUDY_PLAN_MANAGE', 'STUDY_SESSION_MANAGE', 'AI_INTERACTION_USE'].includes(p.code));
      for (const permission of selected) {
        await this.prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
          update: {},
          create: { roleId: role.id, permissionId: permission.id },
        });
      }
    }
  }

  private async seedUsers() {
    const passwordHash = await argon2.hash('Password123!');
    const users = [
      { email: 'superadmin@choe.local', username: 'superadmin', name: 'Super Admin', role: 'ADMIN' },
      { email: 'admin@choe.local', username: 'admin', name: 'Admin', role: 'ADMIN' },
      { email: 'instructor@choe.local', username: 'instructor', name: 'Instructor', role: 'INSTRUCTOR' },
      { email: 'student@choe.local', username: 'student', name: 'Student', role: 'STUDENT' },
    ];

    for (const userData of users) {
      const existing = await this.prisma.user.findUnique({ where: { email: userData.email } });
      if (!existing) {
        const user = await this.prisma.user.create({ data: { email: userData.email, username: userData.username, name: userData.name, passwordHash } });
        const role = await this.prisma.role.findUnique({ where: { name: userData.role as any } });
        if (role) {
          await this.prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
        }
      }
    }
  }
}
