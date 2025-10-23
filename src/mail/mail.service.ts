import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private readonly mailserService: MailerService) {}

  async sendUserConfirmation(toEmail: string, name: string, token: string) {
    const url = `${process.env.FRONTEND_URL}/auth/confirm?token=${token}`;

    await this.mailserService.sendMail({
      to: toEmail,
      subject: 'Bem-vindo! Confirme seu E-mail para Ativar sua Conta',
      html: `
        <h1>Olá, ${name}!</h1>
        <p>Obrigado por se registrar. Por favor, clique no link abaixo para confirmar seu endereço de e-mail e ativar sua conta:</p>
        <p><a href="${url}">CONFIRMAR CONTA</a></p>
        <p>Se você não se cadastrou, ignore este e-mail.</p>
      `,
    });
  }

  async sendPasswordReset(toEmail: string, name: string, token: string) {
    const url = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
    await this.mailserService.sendMail({
      to: toEmail,
      subject: 'Recuperação de Senha',
      html: `
        <h1>Redefinição de Senha</h1>
        <h2>Olá, ${name}!</h2>
        <p>Você solicitou a redefinição de senha para sua conta. Clique no link para continuar:</p>
        <p><a href="${url}">REDEFINIR SENHA</a></p>
        <p>Este link expirará em 15 minutos. Se você não solicitou esta redefinição, ignore este e-mail.</p>
      `,
    });
  }
}
