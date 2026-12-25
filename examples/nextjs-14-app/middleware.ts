/** Next.js 14 runs `middleware.ts` (Next.js 16 renamed it `proxy.ts`). */
export { intlayerMiddleware as middleware } from 'next-intlayer/middleware';

// Skip framework assets and metadata, but localize unknown paths like /fr/a.txt.
export const config = {
  matcher:
    '/((?!api(?:/|$)|_next(?:/|$)|_intlayer(?:/|$)|(?:robots\\.txt|sitemap\\.xml|icon\\.svg|apple-icon\\.png|favicon\\.ico)$).*)',
};
