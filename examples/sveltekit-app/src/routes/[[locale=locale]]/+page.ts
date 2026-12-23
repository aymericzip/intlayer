import { localeMap } from 'intlayer';
import type { EntryGenerator } from './$types';

export const prerender = true;

/** The 19 pages: `/` for the default locale (no prefix), `/fr`, `/es`… */
export const entries: EntryGenerator = () =>
  localeMap(({ locale, urlPrefix }) => ({
    locale: urlPrefix ? locale : undefined,
  }));
