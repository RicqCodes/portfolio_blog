import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'crypto';

const KEY_LENGTH = 64;
const SCHEME = 'scrypt';
/** Not $: Docker Compose would try to expand it in an environment value. */
const SEPARATOR = ':';

/** Store the result in ADMIN_PASSWORD_HASH instead of keeping the password itself in the environment. */
export function hashPassword(password: string, salt = randomBytes(16).toString('hex')): string {
  const hash = scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return [SCHEME, salt, hash].join(SEPARATOR);
}

/** Hashing both sides first makes the comparison constant-time whatever the lengths. */
export function safeEqual(a: string, b: string): boolean {
  const digest = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(digest(a), digest(b)) && a.length === b.length;
}

export function verifyPassword(input: string, stored: { hash?: string; plain?: string }): boolean {
  if (stored.hash) {
    const [scheme, salt, expected] = stored.hash.split(SEPARATOR);
    if (scheme !== SCHEME || !salt || !expected) return false;
    const wanted = Buffer.from(expected, 'hex');
    const actual = scryptSync(input, salt, KEY_LENGTH);
    return wanted.length === actual.length && timingSafeEqual(actual, wanted);
  }
  if (stored.plain) return safeEqual(input, stored.plain);
  return false;
}
