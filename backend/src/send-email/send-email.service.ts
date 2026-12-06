import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

type EmailData = {
  to?: string;
  name?: string;
  email?: string;
  subject: string;
  message: string;
};

@Injectable()
export class SendEmailService {
  constructor(private readonly mailerService: MailerService) {}

  isConfigured(): boolean {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  }

  sendContactFormNotification(data: { name: string; email: string; subject: string; message: string }) {
    return this.sendEmail({
      ...data,
      to: process.env.CONTACT_INBOX_EMAIL || process.env.SMTP_USER,
    });
  }

  sendPasswordResetCode(email: string, code: string, expiresInMinutes: number) {
    return this.sendEmail({
      to: email,
      subject: 'Password reset code',
      message: `Your reset code is ${code}. It expires in ${expiresInMinutes} minutes.`,
    });
  }

  sendVerificationCode(email: string, code: string, expiresInMinutes: number) {
    return this.sendEmail({
      to: email,
      subject: 'Email verification code',
      message: `Your verification code is ${code}. It expires in ${expiresInMinutes} minutes.`,
    });
  }

  async sendEmail(data: EmailData): Promise<void> {
    if (!this.isConfigured()) {
      throw new HttpException('Email service is not configured.', HttpStatus.SERVICE_UNAVAILABLE);
    }

    const text = data.name
      ? `Name: ${data.name}\nEmail: ${data.email || ''}\n\n${data.message}`
      : data.message;
    const html = data.name
      ? `<div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;"><h2>New Contact Form Submission</h2><p><strong>Name:</strong> ${this.escapeHtml(data.name)}</p><p><strong>Email:</strong> ${this.escapeHtml(data.email || '')}</p><p><strong>Message:</strong><br/>${this.escapeHtml(data.message).replace(/\n/g, '<br/>')}</p></div>`
      : `<p>${this.escapeHtml(data.message).replace(/\n/g, '<br/>')}</p>`;

    try {
      await this.mailerService.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to: data.to || process.env.CONTACT_INBOX_EMAIL || process.env.SMTP_USER,
        subject: data.subject,
        text,
        html,
      });
    } catch {
      throw new HttpException('Email could not be sent.', HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character]);
  }
}
