const MIN_LENGTH = 32;
const DEV_FALLBACK = 'local-development-only-jwt-secret-value';

/** A missing or short secret in production would let anyone sign admin tokens, so startup fails instead. */
export function jwtSecret(value: string | undefined): string {
  if (process.env.NODE_ENV !== 'production') return value || DEV_FALLBACK;
  if (!value || value.length < MIN_LENGTH) {
    throw new Error(`JWT_SECRET must be set to at least ${MIN_LENGTH} characters in production.`);
  }
  return value;
}
