/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { MailService } from './mail.service';

@Module({
  imports: [
    MailerModule.forRootAsync({
      useFactory: () => ({
        transport: {
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: {
            user: process.env.MAIL_USER || '',
            pass: process.env.MAIL_PASSWORD || '',
          },
        },
        defaults: {
          from: `"No Reply" <${process.env.MAIL_FROM || ''}>`,
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
