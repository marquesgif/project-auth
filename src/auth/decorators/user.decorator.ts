/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator para extrair o usuário ou uma propriedade específica dele (ex: 'userId')
 * injetado pelo JwtStrategy em req.user.
 * * Uso:
 * @User() user: { userId: number, email: string }
 * @User('userId') userId: number
 */

export const User = createParamDecorator(
  (data: keyof any, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    if (data) {
      return user ? user[data] : undefined;
    }

    return user;
  },
);
