/**
 * Renderers able to display a page with tables, in kB sent to the browser.
 *
 * Measured on 2026-12-23: the renderer of each package bundled alone with
 * esbuild 0.28.2 (`minify`, `platform: 'browser'`, production, `react` and
 * `react-dom` external), then `gzip` level 9. Intlayer is
 * `react-intlayer/markdown` built from this repository.
 */
export const BUNDLE_SIZES = [
  { name: 'Intlayer', kilobytes: 12.1 },
  { name: 'marked 18.4', kilobytes: 21.1 },
  { name: 'markdown-to-jsx 9.12', kilobytes: 29 },
  { name: 'react-markdown 10.1 + remark-gfm 4.0', kilobytes: 50.9 },
] as const;

/** Size of the longest bar, which fills the chart. */
export const LARGEST_BUNDLE = Math.max(
  ...BUNDLE_SIZES.map(({ kilobytes }) => kilobytes)
);
