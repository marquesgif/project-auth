/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private mailService: MailService,
    private jwtService: JwtService,
  ) {}

  login(user: any) {
    const userRoles = user.roles.map((role) => role.name);
    const payload = { email: user.email, sub: user.id, roles: userRoles };

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user_id: user.id,
    };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);

      const user = await this.usersService.findOneByEmail(payload.email);

      if (!user) {
        throw new UnauthorizedException(
          'Refresh Token inválido ou usuário não encontrado.',
        );
      }

      return this.login(user);
    } catch (error) {
      throw new UnauthorizedException(
        'Refresh Token expirado ou inválido. Faça login novamente.',
      );
    }
  }

  // =========================================================
  // 1. FLUXO DE VALIDAÇÃO DE E-MAIL
  // =========================================================

  async sendVerificationLink(email: string, name: string) {
    const token = this.jwtService.sign(
      { email },
      {
        secret: process.env.VERIFICATION_SECRET,
        expiresIn: '10m',
      },
    );

    await this.mailService.sendUserConfirmation(email, name, token);
  }

  async confirmEmail(token: string) {
    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.VERIFICATION_SECRET,
      });

      await this.usersService.updateVerificationStatus(payload.email, true);

      return { message: 'E-mail confirmado com sucesso.' };
    } catch (e) {
      throw new UnauthorizedException(
        'Link de verificação inválido ou expirado.',
      );
    }
  }

  // =========================================================
  // 2. FLUXO DE RECUPERAÇÃO DE SENHA
  // =========================================================
  async sendPasswordResetLink(email: string) {
    const user = await this.usersService.findOneByEmail(email);

    if (!user)
      return {
        message: 'Se o e-mail estiver cadastrado, um link será enviado',
      };

    const token = this.jwtService.sign(
      { userId: user.id, email: user.email },
      {
        secret: process.env.RESET_SECRET,
        expiresIn: '15m',
      },
    );
    await this.mailService.sendPasswordReset(email, user.name!, token);

    return {
      message: 'Se o e-mail estiver cadastrado, um link será enviado.',
    };
  }

  async resetPassword(token: string, newPassword: string) {
    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.RESET_SECRET,
      });
      console.log(payload);
      // Hash da nova senha
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(newPassword, salt);

      // Atualiza a senha do usuário no DB
      await this.usersService.updatePassword(payload.email, hashedPassword);

      return { message: 'Senha redefinida com sucesso!' };
    } catch (e) {
      console.log('só tirando');
      throw new UnauthorizedException(
        'Token de redefinição inválido ou expirado.',
      );
    }
  }

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findOneByEmail(email);

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);

      if (isMatch) {
        const { password, ...result } = user;
        return result;
      }
    }
    return null;
  }
}
