const HSTS = 'max-age=63072000; includeSubDomains; preload';

/**
 * Apex-Weiterleitung mit vollstaendigem HSTS-Header.
 * Vercel beantwortet einen Domain-Redirect am Edge, bevor Projekt-Header
 * greifen; die Middleware laeuft vorher und setzt den Header selbst.
 */
const APEXES: Record<string, string> = {
  'print-css.com': 'www.print-css.com',
  'print-css.de': 'www.print-css.de'
};

export const config = { matcher: '/(.*)' };

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const host = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    url.hostname
  ).split(',')[0].trim().toLowerCase();

  const target = APEXES[host];
  if (target) {
    url.hostname = target;
    return new Response(null, {
      status: 308,
      headers: { Location: url.toString(), 'Strict-Transport-Security': HSTS },
    });
  }
  return undefined;
}
