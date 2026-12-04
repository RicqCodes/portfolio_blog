import { LoginLimiter } from './login-limiter';

describe('LoginLimiter', () => {
  const minute = 60_000;

  it('blocks an address after too many failures inside the window', () => {
    let now = 0;
    const limiter = new LoginLimiter(3, 15 * minute, () => now);
    for (let i = 0; i < 3; i++) limiter.recordFailure('1.2.3.4');
    expect(limiter.isBlocked('1.2.3.4')).toBe(true);
    expect(limiter.isBlocked('5.6.7.8')).toBe(false);
    now = 16 * minute;
    expect(limiter.isBlocked('1.2.3.4')).toBe(false);
  });

  it('forgets failures once a login succeeds', () => {
    const limiter = new LoginLimiter(2, 15 * minute, () => 0);
    limiter.recordFailure('a');
    limiter.reset('a');
    limiter.recordFailure('a');
    expect(limiter.isBlocked('a')).toBe(false);
  });

  it('says how long until the address can try again', () => {
    let now = 0;
    const limiter = new LoginLimiter(1, 10 * minute, () => now);
    limiter.recordFailure('a');
    now = 4 * minute;
    expect(limiter.retryAfterSeconds('a')).toBe(6 * 60);
  });

  it('keeps its memory bounded when many addresses fail once', () => {
    let now = 0;
    const limiter = new LoginLimiter(5, 1000, () => now, 3);
    ['a', 'b', 'c', 'd'].forEach((key) => limiter.recordFailure(key));
    expect(limiter.size).toBeLessThanOrEqual(3);
    now = 5000;
    limiter.recordFailure('e');
    expect(limiter.size).toBe(1);
  });
});
