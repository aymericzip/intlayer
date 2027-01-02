import type { HTMLComponents } from '../html/types';
import type { ParsedMarkdown } from './compiler';

export type MarkdownProviderOptions = {
  /** Forces the compiler to always output content with a block-level wrapper. */
  forceBlock?: boolean;
  /** Forces the compiler to always output content with an inline wrapper. */
  forceInline?: boolean;
  /** Whether to preserve frontmatter in the markdown content. */
  preserveFrontmatter?: boolean;
  /** Whether to use the GitHub Tag Filter. */
  tagfilter?: boolean;
};

export type RenderMarkdownOptions = MarkdownProviderOptions & {
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: string;
};

export type RenderMarkdownFunction = (
  markdown: string | ParsedMarkdown,
  options?: MarkdownProviderOptions,
  components?: HTMLComponents<'permissive', {}>,
  wrapper?: string
) => string | Promise<string>;

export type IntlayerMarkdownProvider = {
  components?: HTMLComponents<'permissive', {}>;
  renderMarkdown: RenderMarkdownFunction;
};

export type IntlayerMarkdownPluginOptions = MarkdownProviderOptions & {
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: string;
  renderMarkdown?: RenderMarkdownFunction;
};

/** Provider of `installIntlayerMarkdown`, kept apart from the compiler. */
let instance: IntlayerMarkdownProvider | null = null;

/** The installed provider, or `null`. */
export const getInstalledMarkdown = (): IntlayerMarkdownProvider | null =>
  instance;

/**
 * Create and return a single IntlayerMarkdownProvider instance.
 */
export const createIntlayerMarkdownClient = (
  renderMarkdown: RenderMarkdownFunction,
  components?: HTMLComponents<'permissive', {}>
): IntlayerMarkdownProvider => {
  if (instance) return instance;

  instance = { components, renderMarkdown };
  return instance;
};
