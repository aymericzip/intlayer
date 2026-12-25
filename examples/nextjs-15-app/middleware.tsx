// `.tsx` on purpose: Vercel deploys a root `middleware.ts` on its own, next to
// the container that already runs it (`Dockerfile.vercel`), and the build fails.

import { intlayerMiddleware } from 'next-intlayer/middleware';

export const middleware = intlayerMiddleware;

// Skip framework assets and metadata, but localize unknown paths like /fr/a.txt.
export const config = {
  matcher:
    '/((?!api(?:/|$)|_next(?:/|$)|_intlayer(?:/|$)|(?:robots\\.txt|sitemap\\.xml|icon\\.svg|apple-icon\\.png|favicon\\.ico)$).*)',
};
