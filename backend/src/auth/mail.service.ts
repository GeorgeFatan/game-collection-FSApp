import { Injectable, InternalServerErrorException } from '@nestjs/common';

@Injectable()
export class MailService {
  async sendTwoFactorCode(to: string, code: string) {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: {
          name: 'Game Collection',
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: to }],
        subject: 'Your 2FA Verification Code',
        htmlContent: `<h2>Your 2FA code is: <b>${code}</b></h2><p>Expires in 5 minutes.</p>`,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new InternalServerErrorException(`Brevo error: ${err}`);
    }
  }
}