import { DOCUMENT, effect, inject, type Signal } from '@angular/core';
import { Meta, type MetaDefinition, Title } from '@angular/platform-browser';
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
 * One `og:locale:alternate` per other locale. `Meta.updateTag` keeps a single
 * tag per `property`, so the tags are updated by position.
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
 * Keeps `<html lang dir>` and the `<head>` of the page in sync with the locale:
 * title, description, canonical and `hreflang` links, Open Graph and Twitter.
 * Runs on the server render, so the pre-rendered HTML holds every tag, and
 * again on each locale change. Call it in an injection context.
 */
export const injectShowcaseHead = (locale: Signal<LocalesValues>): void => {
  const document = inject(DOCUMENT);
  const title = inject(Title);
  const meta = inject(Meta);

  const applyHead = (head: ShowcaseHead): void => {
    document.documentElement.lang = head.lang;
    document.documentElement.dir = head.dir;

    title.setTitle(head.title);
    const tags: MetaDefinition[] = [
      { name: 'description', content: head.description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Intlayer' },
      { property: 'og:title', content: head.title },
      { property: 'og:description', content: head.description },
      { property: 'og:url', content: head.canonicalUrl },
      { property: 'og:locale', content: head.openGraphLocale },
      { name: 'twitter:card', content: 'summary' },
    ];
    tags.forEach((tag) => meta.updateTag(tag));
    // Left by the 404 page after a client navigation back to the page
    meta.removeTag('name="robots"');
    updateOpenGraphAlternates(meta, head.openGraphAlternateLocales);

    upsertLink(document, 'canonical', head.canonicalUrl);
    head.alternates.forEach(({ hreflang, href }) =>
      upsertLink(document, 'alternate', href, hreflang)
    );
  };

  effect(() => applyHead(getShowcaseHead(locale())));
};
