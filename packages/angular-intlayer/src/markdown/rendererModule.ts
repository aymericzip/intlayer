/**
 * What the markdown and HTML nodes need to render, imported on demand by
 * `plugins.ts`. The compiler is re-exported so that no static import of it
 * brings it back in the initial chunk.
 */
export { compile } from '@intlayer/core/markdown';
export { htmlRuntime, useMarkdown } from './installIntlayerMarkdown';
