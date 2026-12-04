import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AuthModule } from './auth.module';
import { jwtSecret } from './jwt-secret';
import { hashPassword } from './password';

describe('POST /auth/login', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.ADMIN_USERNAME = 'captain';
    process.env.ADMIN_PASSWORD_HASH = hashPassword('right-pass');
    process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-hs256';
    const moduleRef = await Test.createTestingModule({ imports: [AuthModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.ADMIN_PASSWORD_HASH;
  });

  it('returns a token for the right username and password', async () => {
    const res = await request(app.getHttpServer()).post('/auth/login').send({ username: 'captain', password: 'right-pass' });
    expect(res.status).toBe(201);
    expect(typeof res.body.access_token).toBe('string');
  });

  it('refuses a wrong password', async () => {
    const res = await request(app.getHttpServer()).post('/auth/login').set('X-Forwarded-For', '10.0.0.1').send({ username: 'captain', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('blocks an address after five failures, even with the right password, and says when to retry', async () => {
    const server = app.getHttpServer();
    for (let i = 0; i < 5; i++) await request(server).post('/auth/login').send({ username: 'captain', password: 'nope' });
    const res = await request(server).post('/auth/login').send({ username: 'captain', password: 'right-pass' });
    expect(res.status).toBe(429);
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
  });
});

describe('jwtSecret', () => {
  const env = process.env.NODE_ENV;
  afterEach(() => { process.env.NODE_ENV = env; });

  it('refuses to start in production without a real secret', () => {
    process.env.NODE_ENV = 'production';
    expect(() => jwtSecret(undefined)).toThrow();
    expect(() => jwtSecret('short')).toThrow();
    expect(jwtSecret('a-long-enough-production-secret-value-1234')).toBe('a-long-enough-production-secret-value-1234');
  });

  it('allows a development fallback outside production', () => {
    process.env.NODE_ENV = 'development';
    expect(jwtSecret(undefined).length).toBeGreaterThan(0);
  });
});
