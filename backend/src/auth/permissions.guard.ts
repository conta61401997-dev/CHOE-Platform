import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../common/prisma.service';
import { PERMISSIONS_KEY } from './permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);
    if (!requiredPermissions || requiredPermissions.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user;
    if (!user) throw new ForbiddenException();

    const roles = await this.prisma.userRole.findMany({
      where: { userId: user.id, deletedAt: null },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    });

    const permissions = roles.flatMap((role: { role: { permissions: Array<{ permission: { code: string } }> } }) => role.role.permissions.map((entry: { permission: { code: string } }) => entry.permission.code));
    const allowed = requiredPermissions.every((permission) => permissions.includes(permission));
    if (!allowed) throw new ForbiddenException('Insufficient permissions');
    return true;
  }
}
