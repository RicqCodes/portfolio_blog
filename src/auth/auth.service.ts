import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { LoginLimiter } from './login-limiter';
import { safeEqual, verifyPassword } from './password';

export class TooManyAttempts extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super('Too many failed logins');
  }
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly limiter: LoginLimiter,
  ) {}

  async login(loginDto: LoginDto, clientKey: string) {
    if (this.limiter.isBlocked(clientKey)) {
      throw new TooManyAttempts(this.limiter.retryAfterSeconds(clientKey));
    }
    const { username, password } = loginDto;
    const isUser = safeEqual(username, process.env.ADMIN_USERNAME ?? '');
    const isPassword = verifyPassword(password, {
      hash: process.env.ADMIN_PASSWORD_HASH,
      plain: process.env.ADMIN_PASSWORD,
    });
    if (!isUser || !isPassword) {
      this.limiter.recordFailure(clientKey);
      throw new UnauthorizedException('Invalid credentials');
    }
    this.limiter.reset(clientKey);
    const payload = { username, role: 'admin' };
    return {
      access_token: this.jwtService.sign(payload),
      user: { username, role: 'admin' },
    };
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
