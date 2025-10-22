import { Body, Controller, Post } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private usersService: UsersService) {}

  @Post('register')
  async register(@Body() registerDTO: RegisterDto) {
    const user = await this.usersService.create(registerDTO);
    return {
      message: 'Usuário registrado com sucesso',
      user,
    };
  }
}
