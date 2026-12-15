import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { MailService } from './mail.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async register(email: string, password: string, username: string) {
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedUsername = username.trim();

    const existingUser = await this.usersService.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new Error('User already exists');
    }

    const user = await this.usersService.create(
      normalizedEmail,
      password,
      normalizedUsername,
    );

    return {
      id: user.id,
      email: user.email,
      username: user.username,
    };
  }

  async login(email: string, password: string) {
    const user = await this.usersService.validateCredentials(email, password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // const payload = { email: user.email, sub: user.id };
    // const token = await this.jwtService.signAsync(payload)

    const code = Math.floor(100000 + Math.random() * 900000).toString(); // generate a 6-digit code
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // codul expira in 5 min

    await this.usersService.setTwoFactorCode(user.id, code, expiresAt);
    // temp log
    console.log(
      `2fa code for ${user.email}: ${code} (expires at ${expiresAt.toISOString()})`,
    );
    await this.mailService.sendTwoFactorCode(user.email, code);

    return {
      requires2FA: true,
      email: user.email,
    };
  }

  // eslint-disable-next-line prettier/prettier
  async verify2FA(email: string, code: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user || !user.twoFactorCode || !user.twoFactorExpiresAt) {
      throw new BadRequestException('No 2FA code found');
    }

    if (user.twoFactorAttempts >= 5) {
      await this.usersService.clearTwoFactorCode(user.id); // clear the code after 5 failed attempts
      throw new UnauthorizedException(
        'Too many failed attempts. Please request a new code.',
      );
    }

    if (new Date() > new Date(user.twoFactorExpiresAt)) {
      await this.usersService.clearTwoFactorCode(user.id); // clear the code after expiration
      throw new UnauthorizedException(
        '2FA code has expired. Please request a new code.',
      );
    }

    const isValidCode = await bcrypt.compare(code, user.twoFactorCode);

    if (!isValidCode) {
      await this.usersService.incrementTwoFactorAttempts(user.id);
      throw new UnauthorizedException('Invalid 2FA code');
    }

    await this.usersService.clearTwoFactorCode(user.id); // clear the code after successful verification

    const payload = { email: user.email, sub: user.id };
    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
    };
  }
}
