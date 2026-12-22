import { useLoadDynamic } from './client/useLoadDynamic';
import type { HTMLRendererPlugin } from './html/HTMLRendererPlugin';
import type { MarkdownRendererPlugin } from './markdown/MarkdownRendererPlugin';

const markdownRendererModulePromise =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN !== 'false'
    ? import('./markdown/MarkdownRendererPlugin').then(
        (module) => module.MarkdownRendererPlugin
      )
    : null;

const htmlRendererModulePromise =
  process.env.INTLAYER_NODE_TYPE_HTML !== 'false'
    ? import('./html/HTMLRendererPlugin').then(
        (module) => module.HTMLRendererPlugin
      )
    : null;

// These preloads are read later by `useLoadDynamic`, so the rejection must stay
// on the promise: a `.catch()` chained into it would resolve with `undefined`
// and be mistaken for a loaded module. Handle it on the side instead, so an
// aborted chunk load never escapes as an unhandled rejection.
markdownRendererModulePromise?.catch(() => {});
htmlRendererModulePromise?.catch(() => {});

/**
 * Browser version of `renderers.ts`: the markdown renderer is a separate chunk,
 * loaded at import and read the Suspense way. During hydration the boundary
 * keeps the server HTML until it lands.
 */
export const useMarkdownRendererPlugin = (): typeof MarkdownRendererPlugin =>
  useLoadDynamic(
    'markdown-renderer-plugin',
    markdownRendererModulePromise as Promise<typeof MarkdownRendererPlugin>
  );

/** The HTML renderer, see {@link useMarkdownRendererPlugin}. */
export const useHTMLRendererPlugin = (): typeof HTMLRendererPlugin =>
  useLoadDynamic(
    'html-renderer-plugin',
    htmlRendererModulePromise as Promise<typeof HTMLRendererPlugin>
  );
