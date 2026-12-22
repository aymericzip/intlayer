import type { FunctionComponent } from 'preact';
import { lazy } from 'preact/compat';

// oxlint-disable-next-line typescript/no-explicit-any -- props forwarded as is
type AnyPropsComponent = FunctionComponent<Record<string, any>>;

const markdownRendererModulePromise =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN !== 'false'
    ? import('./markdown/MarkdownRendererPlugin')
    : null;

const htmlRendererModulePromise =
  process.env.INTLAYER_NODE_TYPE_HTML !== 'false'
    ? import('./html/HTMLRenderer')
    : null;

// Loaded at import, read by `lazy` below. An aborted chunk load must not escape
// as an unhandled rejection.
markdownRendererModulePromise?.catch(() => {});
htmlRendererModulePromise?.catch(() => {});

/**
 * Browser version of `renderers.ts`: the renderers are separate chunks. They
 * are loaded with `lazy` rather than a hand-rolled suspender: a node that
 * suspended on the hand-rolled one never recovered once the chunk landed, so
 * every markdown node present on the first paint stayed blank forever.
 */
export const MarkdownSuspenseRenderer = lazy(async () => ({
  default: (await markdownRendererModulePromise!)
    .MarkdownRendererPlugin as AnyPropsComponent,
}));

/** Renderer of the front matter of a markdown node. */
export const MarkdownMetadataSuspenseRenderer = lazy(async () => ({
  default: (await markdownRendererModulePromise!)
    .MarkdownMetadataRenderer as AnyPropsComponent,
}));

/** Renderer of HTML nodes. */
export const HTMLSuspenseRenderer = lazy(async () => ({
  default: (await htmlRendererModulePromise!).HTMLRenderer as AnyPropsComponent,
}));
