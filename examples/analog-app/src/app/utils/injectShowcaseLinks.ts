import { DOCUMENT, effect, inject, type Signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import type { LocalesValues } from 'intlayer';
import { getShowcaseHead, type ShowcaseHead } from './getShowcaseHead';

const OPEN_GRAPH_ALTERNATE_SELECTOR = 'property="og:locale:alternate"';

/** `<link>` of the given `rel` (and `hreflang`), created when missing. */
const upsertLink = (
  document: Document,
  rel: string,
  href: string,
  hreflang?: string
): void => {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`;
  const link =
    document.head.querySelector<HTMLLinkElement>(selector) ??
    document.head.appendChild(document.createElement('link'));

  link.setAttribute('rel', rel);
  if (hreflang) link.setAttribute('hreflang', hreflang);
  link.setAttribute('href', href);
};

/**
 * One `og:locale:alternate` per other locale. `Meta.updateTag` (and Analog's
 * `routeMeta.meta`) keep a single tag per `property`, so the tags are updated
 * by position.
 */
const updateOpenGraphAlternates = (meta: Meta, locales: string[]): void => {
  const existingTags = meta.getTags(OPEN_GRAPH_ALTERNATE_SELECTOR);

  locales.forEach((locale, index) => {
    const tag = existingTags[index];
    if (tag) tag.setAttribute('content', locale);
    else
      meta.addTag({ property: 'og:locale:alternate', content: locale }, true);
  });
  existingTags
    .slice(locales.length)
    .forEach((tag) => meta.removeTagElement(tag));
};

/**
 * The part of the localized `<head>` that `routeMeta` cannot hold:
 * `<html lang dir>`, the canonical and `hreflang` links and the
 * `og:locale:alternate` tags. Runs on the server render, so the pre-rendered
 * HTML holds every tag, and again on each locale change. Call it in an
 * injection context.
 */
export const injectShowcaseLinks = (locale: Signal<LocalesValues>): void => {
  const document = inject(DOCUMENT);
  const meta = inject(Meta);

  const applyLinks = (head: ShowcaseHead): void => {
    document.documentElement.lang = head.lang;
    document.documentElement.dir = head.dir;

    upsertLink(document, 'canonical', head.canonicalUrl);
    head.alternates.forEach(({ hreflang, href }) =>
      upsertLink(document, 'alternate', href, hreflang)
    );
    updateOpenGraphAlternates(meta, head.openGraphAlternateLocales);
  };

  effect(() => applyLinks(getShowcaseHead(locale())));
};
