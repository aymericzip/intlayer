/**
 * Code-split components of the package, loaded with `lazy` from `solid-js`.
 *
 * Each call is written as `lazy(() => import('./lazy/…'))` on purpose: the
 * Solid 2 compiler only recognizes that shape, and adds the module URL the
 * server uses to preload the module before hydration. Without it, the
 * hydrating client loads the module late and leaves the server nodes
 * unclaimed.
 *
 * Kept out of JSX modules: SolidStart (Solid 1) rewrites `lazy` imported from
 * `solid-js` in `.jsx`/`.tsx` modules, dependencies included, to
 * `@solidjs/start/server`, which strict installs cannot resolve from here.
 *
 * The targets are default-export facades: Solid 1's `lazy` reads `default`.
 */
import { lazy } from 'solid-js';

/** Editor selector wrapping each content node, when the editor is enabled. */
export const LazyContentSelector =
  process.env.INTLAYER_EDITOR_ENABLED === 'false'
    ? null
    : lazy(() => import('./lazy/ContentSelector'));

/** Visual editor client, mounted by `IntlayerProvider`. */
export const LazyEditorProvider =
  process.env.INTLAYER_EDITOR_ENABLED === 'false'
    ? null
    : lazy(() => import('./lazy/EditorProvider'));

/** Analytics client, mounted by `IntlayerProvider`. */
export const LazyAnalyticsProvider =
  process.env.INTLAYER_ANALYTICS_ENABLED === 'false'
    ? null
    : lazy(() => import('./lazy/AnalyticsProvider'));

/**
 * Renderers of markdown and HTML content nodes. `lazy` keeps a single
 * memoised instance and hands pending state to the loading boundary: a
 * component read through `useLoadDynamic`'s value proxy would be re-invoked on
 * every read, inside the caller's tracking scope.
 */
export const LazyMarkdownRenderer =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false'
    ? null
    : lazy(() => import('./lazy/MarkdownRenderer'));

export const LazyMarkdownMetadataRenderer =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false'
    ? null
    : lazy(() => import('./lazy/MarkdownMetadataRenderer'));

export const LazyHTMLRenderer =
  process.env.INTLAYER_NODE_TYPE_HTML === 'false'
    ? null
    : lazy(() => import('./lazy/HTMLRenderer'));

// Content nodes render these as soon as content is read: start loading at
// import. An aborted chunk load must not escape as an unhandled rejection.
LazyMarkdownRenderer?.preload().catch(() => {});
LazyHTMLRenderer?.preload().catch(() => {});
