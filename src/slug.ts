import slugify from 'slugify';

export function toSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, trim: true });
}

/** Titles with no latin letters slugify to nothing; give them a unique stand-in rather than an empty slug. */
export function slugOrFallback(text: string, prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return toSlug(text) || `${prefix}-${Date.now().toString(36)}${random}`;
}
