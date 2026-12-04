const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') ?? 'http://localhost:3000';

/** Imported projects keep the site's own paths (/img/x.jpg); show those from the site itself. */
export function siteImage(src: string): string {
  return src.startsWith('/img/') ? `${SITE_URL}${src}` : src;
}
