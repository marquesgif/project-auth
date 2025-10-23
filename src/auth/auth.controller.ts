/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Request,
  Res,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto/register.dto';
import { JwtService } from '@nestjs/jwt';
import { LocalAuthGuard } from './guards/local-auth/local-auth.guard';
import { AuthService } from './auth.service';
import { type Response, type CookieOptions } from 'express';
import { ResetPasswordDTO } from './dto/reset-password.dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(
    private usersService: UsersService,
    private authService: AuthService,
  ) {}

  @Post('register')
  async register(@Body() registerDTO: RegisterDto) {
    const { result } = await this.usersService.create(registerDTO);
    await this.authService.sendVerificationLink(result.email, result.name!);

    return {
      message: 'Usuário registrado com sucesso',
      user: result,
    };
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Request() req, @Res({ passthrough: true }) res: Response) {
    console.log(req.user);
    const tokens = this.authService.login(req.user);

    const cookieOptions: CookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    };

    res.cookie('access_token', tokens.access_token, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000, // (15 min)
    });

    res.cookie('refresh_token', tokens.refresh_token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000, // (7 dias)
    });

    return {
      message: 'Login Efetuado com sucesso!',
      id: tokens.user_id,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    console.log(process.env.RESET_SECRET);
    const cookieOptions: CookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'true',
      sameSite: 'lax',
    };
    res.clearCookie('access_token', cookieOptions);
    res.clearCookie('refresh_token', cookieOptions);

    return { message: 'Logout realizado com sucesso!' };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Req() req, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies['refresh_token'];
    console.log(refreshToken);
    if (!refreshToken) {
      throw new ForbiddenException(
        'Refresh token não encontrado, faça login novamente!',
      );
    }

    const newTokens = await this.authService.refreshTokens(refreshToken);

    const cookieOptions: CookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    };

    res.cookie('access_token', newTokens.access_token, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000, // (15 min)
    });

    res.cookie('refresh_token', newTokens.refresh_token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000, // (7 dias)
    });

    return { message: 'Tokens renovados com sucesso!' };
  }

  // FLUXO DE CONFIRMAÇÃO
  // Rota de confirmação de e-mail (chamada pelo link do e-mail)
  @Get('confirm')
  @HttpCode(HttpStatus.OK)
  async confirm(@Query('token') token: string) {
    return await this.authService.confirmEmail(token);
  }

  // FLUXO DE RECUPERAÇÃO DE SENHA
  //1. Envio do link
  @Throttle({ default: { limit: 3, ttl: 300000 } })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body('email') email: string) {
    // Assume que você precisa de uma função para buscar o nome do usuário
    const user = await this.usersService.findOneByEmail(email);

    if (user) {
      await this.authService.sendPasswordResetLink(email);
    }

    return {
      message:
        'Se o e-mail estiver cadastrado, um link de redefinição será enviado.',
    };
  }

  @Post('reset-password')
  async resetPassword(@Body() { token, password }: ResetPasswordDTO) {
    return await this.authService.resetPassword(token, password);
  }
}
