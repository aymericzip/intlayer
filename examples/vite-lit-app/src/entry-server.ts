import { render } from '@lit-labs/ssr';
import { LitElementRenderer } from '@lit-labs/ssr/lib/lit-element-renderer.js';
import { collectResultSync } from '@lit-labs/ssr/lib/render-result.js';
import type { RenderResult } from '@lit-labs/ssr/lib/render-result.js';
import type { RenderInfo } from '@lit-labs/ssr/lib/render-value.js';
import { renderValue } from '@lit-labs/ssr/lib/render-value.js';
import { type LocalesValues, localeMap } from 'intlayer';
import { html } from 'lit';
import { ShowcaseApp } from './App';
// Loaded on demand in the browser (`main.ts`), rendered in every page here
import './features/compat/CompatDemo';
import { isPageUrl, setServerLocation } from './routing';
import { installShowcase } from './setup';
import { getNotFoundHead } from './utils/getNotFoundHead';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { renderHead } from './utils/renderHead';

export { getRobots, getSitemap } from './utils/seoFiles';

/** Wraps the light DOM of an element during the render, see below. */
const LIGHT_DOM_START = '<!--light-dom-->';
const LIGHT_DOM_END = '<!--/light-dom-->';

/**
 * Lit SSR renders an element into a declarative shadow root. The elements of
 * the showcase render in the light DOM: this renderer marks their content, and
 * {@link unwrapLightDom} removes the shadow root template around it.
 */
class LightDomElementRenderer extends LitElementRenderer {
  override *renderShadow(renderInfo: RenderInfo): RenderResult {
    yield LIGHT_DOM_START;
    // `render()` is protected: the renderer calls it as Lit SSR does
    yield* renderValue(
      (this.element as unknown as { render: () => unknown }).render(),
      renderInfo
    );
    yield LIGHT_DOM_END;
  }
}

/** Turns the shadow roots of {@link LightDomElementRenderer} into light DOM. */
const unwrapLightDom = (markup: string): string =>
  markup
    .replaceAll(
      `<template shadowroot="open" shadowrootmode="open">${LIGHT_DOM_START}`,
      ''
    )
    .replaceAll(`${LIGHT_DOM_END}</template>`, '');

/**
 * Hydration markers of Lit SSR. The browser renders the page again instead of
 * hydrating it (see `App.ts`), so they would only weigh on the HTML.
 */
const HYDRATION_MARKER_PATTERN = /<!--\/?lit-(?:part|node)[^>]*-->/g;

/** One page per locale: `/` for the default locale, `/fr`, `/he-IL`… */
export const prerenderedRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: urlPrefix || '/', locale }));

/**
 * One 404 page per locale: `/404` for the default locale (written to
 * `dist/404.html`), `/fr/404` (`dist/fr/404.html`) and so on. They are no
 * locale URL, so `<showcase-app>` renders its 404 page.
 */
export const notFoundRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: `${urlPrefix}/404`, locale }));

/** HTML of one pre-rendered page, its head and the attributes of `<html>`. */
export type PrerenderedPage = {
  html: string;
  head: string;
  lang: string;
  dir: 'ltr' | 'rtl' | 'auto';
};

/**
 * Content still loading renders with `aria-busy="true"`, such as the
 * dictionary of the `fetch` import mode.
 */
const LOADING_MARKER = 'aria-busy="true"';
/** Renders tried while content loads, before the build fails. */
const MAX_RENDER_ATTEMPTS = 20;
const RENDER_RETRY_DELAY_MS = 25;

const renderMarkup = (): string =>
  collectResultSync(
    render(html`<showcase-app></showcase-app>`, {
      elementRenderers: [LightDomElementRenderer],
    })
  );

/**
 * Renders the page of one locale at build time, with every section, tab and
 * code block in the HTML for crawlers and AI agents.
 *
 * Lit SSR renders synchronously: the reads that load their content (`fetch`
 * and `dynamic` import modes) start on the first render, so the page renders
 * again once their content is in the cache.
 */
export const renderPage = async (
  url: string,
  locale: LocalesValues
): Promise<PrerenderedPage> => {
  installShowcase(locale);
  setServerLocation(url);

  if (!customElements.get('showcase-app')) {
    customElements.define('showcase-app', ShowcaseApp);
  }

  let markup = renderMarkup();

  for (
    let attempt = 1;
    markup.includes(LOADING_MARKER) && attempt < MAX_RENDER_ATTEMPTS;
    attempt += 1
  ) {
    await new Promise((resolve) => setTimeout(resolve, RENDER_RETRY_DELAY_MS));
    markup = renderMarkup();
  }

  if (markup.includes(LOADING_MARKER)) {
    throw new Error(
      `Content of ${url} still loading after ${MAX_RENDER_ATTEMPTS} renders`
    );
  }

  // A 404 URL gets the `noindex` head of the 404 page
  const getHead = isPageUrl(url) ? getShowcaseHead : getNotFoundHead;
  const { lang, dir } = getHead(locale);

  return {
    html: unwrapLightDom(markup).replace(HYDRATION_MARKER_PATTERN, ''),
    head: renderHead(locale, getHead),
    lang,
    dir,
  };
};
