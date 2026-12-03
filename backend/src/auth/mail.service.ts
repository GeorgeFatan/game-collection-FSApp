import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  async sendTwoFactorCode(to: string, code: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await this.transporter.sendMail({
      from: `"Game Collection" <${process.env.MAIL_USER}>`,
      to,
      subject: 'Your 2FA Verification Code',
      text: `Your verification code is: ${code}. It expires in 5 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 16px;">
          <h2>Two-Factor Authentication</h2>
          <p>Use the following code to complete your login:</p>
          <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px;">${code}</p>
          <p>This code will expire in <strong>5 minutes</strong>.</p>
        </div>
      `,
    });
  }
}