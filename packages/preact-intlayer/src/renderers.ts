import type { FunctionComponent } from 'preact';
import { HTMLRenderer } from './html/HTMLRenderer';
import {
  MarkdownMetadataRenderer,
  MarkdownRendererPlugin,
} from './markdown/MarkdownRendererPlugin';

// oxlint-disable-next-line typescript/no-explicit-any -- props forwarded as is
type AnyPropsComponent = FunctionComponent<Record<string, any>>;

/**
 * Renderers of markdown and HTML nodes, imported statically: a server renders
 * them in place on its first render. Browser builds swap this module for
 * `renderers.browser.ts` (the `browser` field of package.json), which loads
 * them on demand.
 */
export const MarkdownSuspenseRenderer =
  MarkdownRendererPlugin as AnyPropsComponent;

/** Renderer of the front matter of a markdown node. */
export const MarkdownMetadataSuspenseRenderer =
  MarkdownMetadataRenderer as AnyPropsComponent;

/** Renderer of HTML nodes. */
export const HTMLSuspenseRenderer = HTMLRenderer as AnyPropsComponent;
