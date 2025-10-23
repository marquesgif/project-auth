/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    console.log(req.user);
    return {
      message: 'Dados do usuário obtidos com sucesso',
      user: req.user,
    };
  }

  // Rota pública
  @Get()
  getHello(): string {
    return 'Olá, esta é uma rota pública!';
  }
}
