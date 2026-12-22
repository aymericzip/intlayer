import { DOCUMENT, effect, inject, type Signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import {
  getHTMLTextDir,
  getIntlayer,
  getLocaleLang,
  type LocalesValues,
} from 'intlayer';

/** Tags of the showcase head that a missing page must not keep. */
const SHOWCASE_ONLY_SELECTOR = [
  'link[rel="canonical"]',
  'link[rel="alternate"][hreflang]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
].join(',');

/**
 * `<html lang dir>` and the `<head>` of the 404 page: localized title and
 * description, and `noindex`. No canonical, `hreflang` or Open Graph: a
 * missing page has no URL to share. Runs on the server render, so the
 * pre-rendered `404.html` holds them, and again on each locale change. Call it
 * in an injection context.
 */
export const injectNotFoundHead = (locale: Signal<LocalesValues>): void => {
  const document = inject(DOCUMENT);
  const title = inject(Title);
  const meta = inject(Meta);

  effect(() => {
    const currentLocale = locale();
    const notFound = getIntlayer('not-found', currentLocale);
    const { metadata } = getIntlayer('showcase', currentLocale);

    document.documentElement.lang = getLocaleLang(currentLocale);
    document.documentElement.dir = getHTMLTextDir(currentLocale);

    title.setTitle(`${notFound.title} · ${metadata.title}`);
    meta.updateTag({ name: 'description', content: notFound.description });
    meta.updateTag({ name: 'robots', content: 'noindex' });

    // Left by the page after a client navigation to a missing URL
    for (const element of document.head.querySelectorAll(
      SHOWCASE_ONLY_SELECTOR
    )) {
      element.remove();
    }
  });
};
