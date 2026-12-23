import type { Config } from '@react-router/dev/config';
import { getLocalizedUrl, localeMap } from 'intlayer';

export default {
  // Server rendering for the pages that are not pre-rendered: the 404 page
  // (with its status) and `/server-content`, which reads the request
  ssr: true,
  // One HTML page per locale at build time (`/`, `/fr`, `/he-IL`…), plus the
  // sitemap and robots.txt
  prerender: () => [
    ...localeMap(({ locale }) => getLocalizedUrl('/', locale)),
    '/sitemap.xml',
    '/robots.txt',
  ],
} satisfies Config;
