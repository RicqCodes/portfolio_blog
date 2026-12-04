import { Body, Controller, HttpException, HttpStatus, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService, TooManyAttempts } from './auth.service';
import { LoginDto } from './dto/login.dto';

/** The API sits behind Cloudflare, so the visitor's address arrives in this header rather than as the socket peer. */
const clientKey = (req: Request): string => {
  const forwarded = req.headers['cf-connecting-ip'];
  return (Array.isArray(forwarded) ? forwarded[0] : forwarded) || req.ip || 'unknown';
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    try {
      return await this.authService.login(loginDto, clientKey(req));
    } catch (error) {
      if (!(error instanceof TooManyAttempts)) throw error;
      res.setHeader('Retry-After', String(error.retryAfterSeconds));
      throw new HttpException('Too many failed logins. Try again later.', HttpStatus.TOO_MANY_REQUESTS);
    }
  }
}
