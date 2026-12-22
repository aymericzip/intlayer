import type { LocalesValues } from 'intlayer';
import { getIntlayerClient, installIntlayer } from 'lit-intlayer';
import { installIntlayerHTML } from 'lit-intlayer/html';
import { installIntlayerMarkdown } from 'lit-intlayer/markdown';
import { renderHTMLWithComponents } from './components/html/renderHTMLWithComponents';
import { Callout } from './components/markdown/Callout';
import { Badge, PlanLink } from './features/html/htmlComponents';

/** Components available to every Markdown string rendered by the app (MDX). */
const markdownComponents = { Callout };

/**
 * Installs Intlayer for the page of `locale`, before any element connects:
 * the locale singleton, then the renderers of `useMarkdownRenderer()` and
 * `useHTMLRenderer()` with the components of the app. Called by
 * the browser entry and by the pre-render, once per page.
 */
export const installShowcase = (locale: LocalesValues): void => {
  installIntlayer({ locale });
  // A page starts without ambient variant (see the variants card)
  getIntlayerClient().setVariant(undefined);

  installIntlayerMarkdown({ components: markdownComponents });

  installIntlayerHTML({
    renderHTML: (source) =>
      renderHTMLWithComponents(source, { Badge, PlanLink }),
  });
};
