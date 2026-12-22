import { HTMLRendererPlugin } from './html/HTMLRendererPlugin';
import { MarkdownRendererPlugin } from './markdown/MarkdownRendererPlugin';

/**
 * Renderers of markdown and HTML nodes, imported statically: a server renders
 * them in place on its first render. Browser builds swap this module for
 * `renderers.browser.ts` (the `browser` field of package.json), which loads
 * them on demand.
 */
export const useMarkdownRendererPlugin = (): typeof MarkdownRendererPlugin =>
  MarkdownRendererPlugin;

/** The HTML renderer, see {@link useMarkdownRendererPlugin}. */
export const useHTMLRendererPlugin = (): typeof HTMLRendererPlugin =>
  HTMLRendererPlugin;
