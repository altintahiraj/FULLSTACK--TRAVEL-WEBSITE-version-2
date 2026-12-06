 import { Module } from '@nestjs/common';
import { SendEmailController } from './send-email.controller';
import { SendEmailService } from './send-email.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: {
          host: config.get<string>('SMTP_HOST') || 'localhost',
          port: Number(config.get<string>('SMTP_PORT')) || 587,
          secure: config.get<string>('SMTP_SECURE') === 'true',
          ...(config.get<string>('SMTP_USER') && config.get<string>('SMTP_PASS')
            ? { auth: { user: config.get<string>('SMTP_USER'), pass: config.get<string>('SMTP_PASS') } }
            : {}),
        },
      }),
    }),
  ],
  controllers: [SendEmailController],
  providers: [SendEmailService],
  exports: [SendEmailService],
})
export class SendEmailModule {}
