import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'roles';

/**
 * Decorator para especificar quais papéis (roles) são permitidos para acessar uma rota.
 * Exemplo de uso: @Roles('ADMIN', 'EDITOR')
 */

export const Permissions = (...permissions: string[]) =>
  SetMetadata(PERMISSION_KEY, permissions);
