'use client';

import { localize } from 'next-intlayer/navigation';
import NextLink from 'next/link';

/**
 * Next.js `Link` for the current locale: `href="/about"` goes to `/fr/about`
 * in French. Pass `locale` to link to another locale.
 */
export const Link = localize(NextLink);
