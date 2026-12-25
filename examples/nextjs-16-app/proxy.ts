import { intlayerProxy } from 'next-intlayer/proxy';

export const proxy = intlayerProxy;

// Skip framework assets and metadata, but localize unknown paths like /fr/a.txt.
export const config = {
  matcher:
    '/((?!api(?:/|$)|_next(?:/|$)|_intlayer(?:/|$)|(?:robots\\.txt|sitemap\\.xml|icon\\.svg|apple-icon\\.png|favicon\\.ico)$).*)',
};
