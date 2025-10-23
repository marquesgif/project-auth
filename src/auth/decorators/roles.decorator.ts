import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Decorator para especificar quais papéis (roles) são permitidos para acessar uma rota.
 * Exemplo de uso: @Roles('ADMIN', 'EDITOR')
 */

export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
