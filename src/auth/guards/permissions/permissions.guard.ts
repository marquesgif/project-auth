/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../../decorators/permission.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    // 1. Obtém os papéis necessários para a rota (usando o decorator @Roles)
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSION_KEY,
      [
        context.getHandler(), // Verifica o método (ex: getAdminData)
        context.getClass(), // Verifica o controlador (ex: UsersController)
      ],
    );

    if (!requiredPermissions) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    // CRUCIAL: O JwtStrategy deve ter injetado 'user.permissions'
    // 'user.permissions' deve ser um array de strings ['ADMIN', 'USER']
    if (!user || !user.permissions || user.permissions.length === 0) {
      // Usuário não autenticado ou sem permissions (o JwtAuthGuard deveria pegar isso, mas é uma segurança extra)
      return false;
    }

    // 3. Verifica se o usuário tem PELO MENOS UM dos papéis requeridos
    // Retorna true se houver interseção entre os papéis do usuário e os papéis requeridos
    return requiredPermissions.some((permission) =>
      user.permissions.includes(permission),
    );
  }
}
