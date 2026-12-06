import { Injectable, HttpException, HttpStatus, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { UserEntity } from '../users/entity/user.entity';
import { RegisterDto, LoginDto, VerifyEmailDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.dto';
import { SendEmailService } from '../send-email/send-email.service';

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthService.name);
  private readonly codeExpiresInMinutes = 10;

  constructor(
    @InjectRepository(UserEntity)
    private usersRepository: Repository<UserEntity>,
    private jwtService: JwtService,
    private sendEmailService: SendEmailService,
  ) {}

  async onApplicationBootstrap() {
    await this.seedAdmin();
  }

  async register(dto: RegisterDto): Promise<{ token: string; user: any }> {
    const existing = await this.usersRepository.findOne({
      where: { email: dto.email.toLowerCase() },
    });

    if (existing) {
      throw new HttpException('Email already registered', HttpStatus.CONFLICT);
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email.toLowerCase(),
      password: hashedPassword,
      role: 'user',
      emailVerified: true, // ✅ gjithmonë true
    });

    const saved = await this.usersRepository.save(user);

    return {
      token: this.generateToken(saved),
      user: {
        id: saved.id,
        name: saved.name,
        email: saved.email,
        role: saved.role,
      },
    };
  }

  async verifyEmail(dto: VerifyEmailDto): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { email: dto.email.toLowerCase() } });
    if (!user || user.emailVerified || !this.isValidCode(dto.code, user.verificationCode) || !this.isCodeCurrent(user.verificationCodeExpiresAt)) {
      throw new HttpException('Verification code is invalid or expired', HttpStatus.BAD_REQUEST);
    }
    user.emailVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpiresAt = null;
    await this.usersRepository.save(user);
    return { message: 'Email verified successfully' };
  }

  async resendVerificationEmail(dto: ForgotPasswordDto): Promise<{ message: string }> {
    if (!this.sendEmailService.isConfigured()) {
      throw new HttpException('Email service is not configured.', HttpStatus.SERVICE_UNAVAILABLE);
    }
    const user = await this.usersRepository.findOne({ where: { email: dto.email.toLowerCase() } });
    if (!user || user.emailVerified) return { message: 'If the account needs verification, a code has been sent.' };

    const code = this.createCode();
    user.verificationCode = this.hashCode(code);
    user.verificationCodeExpiresAt = this.codeExpiry();
    await this.usersRepository.save(user);
    try {
      await this.sendEmailService.sendVerificationCode(user.email, code, this.codeExpiresInMinutes);
    } catch {
      this.logger.warn('Verification email could not be delivered.');
    }
    return { message: 'If the account needs verification, a code has been sent.' };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    if (!this.sendEmailService.isConfigured()) {
      throw new HttpException('Email service is not configured.', HttpStatus.SERVICE_UNAVAILABLE);
    }
    const user = await this.usersRepository.findOne({ where: { email: dto.email.toLowerCase() } });
    if (!user) return { message: 'If an account exists for that email, a reset code has been sent.' };

    const code = this.createCode();
    user.resetPasswordCode = this.hashCode(code);
    user.resetPasswordCodeExpiresAt = this.codeExpiry();
    await this.usersRepository.save(user);
    try {
      await this.sendEmailService.sendPasswordResetCode(user.email, code, this.codeExpiresInMinutes);
    } catch {
      this.logger.warn('Password reset email could not be delivered.');
    }
    return { message: 'If an account exists for that email, a reset code has been sent.' };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { email: dto.email.toLowerCase() } });
    if (!user || !this.isValidCode(dto.code, user.resetPasswordCode) || !this.isCodeCurrent(user.resetPasswordCodeExpiresAt)) {
      throw new HttpException('Reset code is invalid or expired', HttpStatus.BAD_REQUEST);
    }
    user.password = await bcrypt.hash(dto.password, 10);
    user.resetPasswordCode = null;
    user.resetPasswordCodeExpiresAt = null;
    await this.usersRepository.save(user);
    return { message: 'Password updated successfully' };
  }

  private createCode(): string {
    return randomBytes(24).toString('base64url');
  }

  private hashCode(code: string): string {
    return createHash('sha256').update(code.trim()).digest('hex');
  }

  private isValidCode(code: string, storedHash: string | null): boolean {
    if (!storedHash || !/^[a-f0-9]{64}$/i.test(storedHash)) return false;
    return timingSafeEqual(Buffer.from(this.hashCode(code), 'hex'), Buffer.from(storedHash, 'hex'));
  }

  private isCodeCurrent(expiresAt: Date | null): boolean {
    return Boolean(expiresAt && new Date(expiresAt).getTime() > Date.now());
  }

  private codeExpiry(): Date {
    return new Date(Date.now() + this.codeExpiresInMinutes * 60 * 1000);
  }

  async login(dto: LoginDto): Promise<{ token: string; user: any }> {
    const user = await this.usersRepository.findOne({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new HttpException('Invalid email or password', HttpStatus.UNAUTHORIZED);
    }
    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new HttpException('Invalid email or password', HttpStatus.UNAUTHORIZED);
    }
    const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (user.role === 'admin' && user.email !== configuredAdminEmail) {
      throw new HttpException('Invalid email or password', HttpStatus.UNAUTHORIZED);
    }
    const token = this.generateToken(user);
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  private generateToken(user: UserEntity): string {
    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
  }

  async seedAdmin(): Promise<void> {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) return;

    const existing = await this.usersRepository.findOne({
      where: { email: adminEmail },
    });

    const hashed = await bcrypt.hash(adminPassword, 10);
    if (existing) {
      existing.name = 'Travel Admin';
      existing.password = hashed;
      existing.role = 'admin';
      existing.emailVerified = true;
      await this.usersRepository.save(existing);
    } else {
      await this.usersRepository.save({
        name: 'Travel Admin',
        email: adminEmail,
        password: hashed,
        role: 'admin',
        emailVerified: true,
      });

      console.log(`Configured admin account for ${adminEmail}.`);
    }
  }
}
