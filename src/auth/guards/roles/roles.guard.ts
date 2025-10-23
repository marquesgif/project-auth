/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    // 1. Obtém os papéis necessários para a rota (usando o decorator @Roles)
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [
        context.getHandler(), // Verifica o método (ex: getAdminData)
        context.getClass(), // Verifica o controlador (ex: UsersController)
      ],
    );

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    // CRUCIAL: O JwtStrategy deve ter injetado 'user.roles'
    // 'user.roles' deve ser um array de strings ['ADMIN', 'USER']
    if (!user || !user.roles || user.roles.length === 0) {
      // Usuário não autenticado ou sem roles (o JwtAuthGuard deveria pegar isso, mas é uma segurança extra)
      return false;
    }

    // 3. Verifica se o usuário tem PELO MENOS UM dos papéis requeridos
    // Retorna true se houver interseção entre os papéis do usuário e os papéis requeridos
    return requiredRoles.some((role) => user.roles.includes(role));
  }
}
