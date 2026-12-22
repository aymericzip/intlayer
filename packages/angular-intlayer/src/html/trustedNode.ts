/** What the plugins attach to the HTML and Markdown nodes they build. */
export type TrustedRenderer = {
  kind: 'html' | 'markdown';
  /** The node's HTML, before its custom tags are rendered. */
  source: () => string;
  /** Attributes `.use()` merges into tags, by tag name. */
  attributeOverrides?: Record<string, Record<string, unknown> | undefined>;
  /** Changes when the output may change (the Markdown chunk landing). */
  revision: () => unknown;
};

/**
 * Key of the {@link TrustedRenderer} on a node. Only the plugins set it, so
 * only Intlayer's own nodes are trusted by `useTrustedHTML`.
 */
export const TRUSTED_RENDERER: unique symbol = Symbol.for(
  'intlayer.angular.trustedRenderer'
);

/** The renderer of an Intlayer HTML or Markdown node, if `value` is one. */
export const getTrustedRenderer = (
  value: unknown
): TrustedRenderer | undefined =>
  (typeof value === 'object' || typeof value === 'function') && value !== null
    ? (value as { [TRUSTED_RENDERER]?: TrustedRenderer })[TRUSTED_RENDERER]
    : undefined;
