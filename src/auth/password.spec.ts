import { hashPassword, safeEqual, verifyPassword } from './password';

describe('verifyPassword', () => {
  it('accepts the right password against a stored scrypt hash and rejects others', () => {
    const stored = hashPassword('harbour-lights');
    expect(stored).toMatch(/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
    expect(verifyPassword('harbour-lights', { hash: stored })).toBe(true);
    expect(verifyPassword('harbour-light', { hash: stored })).toBe(false);
  });

  it('still accepts a plain password from the environment, so existing deploys keep working', () => {
    expect(verifyPassword('local-pass', { plain: 'local-pass' })).toBe(true);
    expect(verifyPassword('local-pas', { plain: 'local-pass' })).toBe(false);
  });

  it('prefers the hash when both are set, and refuses when neither is', () => {
    const stored = hashPassword('new-pass');
    expect(verifyPassword('old-pass', { hash: stored, plain: 'old-pass' })).toBe(false);
    expect(verifyPassword('anything', {})).toBe(false);
  });

  it('rejects a malformed hash instead of throwing', () => {
    expect(verifyPassword('x', { hash: 'not-a-hash' })).toBe(false);
  });
});

describe('safeEqual', () => {
  it('compares strings of any length without leaking the length', () => {
    expect(safeEqual('admin', 'admin')).toBe(true);
    expect(safeEqual('admin', 'admin2')).toBe(false);
    expect(safeEqual('', 'admin')).toBe(false);
  });
});
