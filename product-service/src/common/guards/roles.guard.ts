import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    // Route tanpa @Roles() bersifat publik
    if (!roles) return true;

    // Simulasi: role dikirim lewat header x-user-role (nyata: dari JWT)
    const role = context.switchToHttp().getRequest().headers['x-user-role'];
    if (!roles.includes(role)) {
      throw new ForbiddenException(`Akses ditolak. Role yang diizinkan: ${roles.join(', ')}`);
    }
    return true;
  }
}
