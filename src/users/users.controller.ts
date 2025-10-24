/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { User } from '../auth/decorators/user.decorator';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private userService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@User('userId') userId: number) {
    const data = await this.userService.findOneById(userId);
    return {
      message: 'Dados do usuário obtidos com sucesso',
      user: data,
    };
  }

  // Rota pública
  @Get()
  getHello(): string {
    return 'Olá, esta é uma rota pública!';
  }

  @Roles('ADMIN') // Papel exigido
  @UseGuards(JwtAuthGuard, RolesGuard) // Ordem: 1. Autentica (JWT), 2. Autoriza (Roles)
  @Get('all')
  async getAdminData() {
    const result = await this.userService.findAll();
    return {
      message: 'Dados de todos os usuários obtidos com sucesso',
      users: result,
    };
  }

  // Rota para Administradores atribuírem roles a outros usuários
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Patch(':userId/roles')
  async assignRole(
    @Param('userId') targetId: number,
    @Body('roles') roles: string[],
    @User('userId') adminId: number,
  ) {
    const result = await this.userService.assignRolesToUser(+targetId, roles);

    return {
      message: `Roles atribuídas com sucesso pelo admin de ID ${adminId}`,
      result,
    };
  }
}
