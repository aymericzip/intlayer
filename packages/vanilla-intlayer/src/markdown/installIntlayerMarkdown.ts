import type { HTMLComponents } from '../html/types';
import {
  compileMarkdown,
  type MarkdownCompilerOptions,
  type ParsedMarkdown,
} from './compiler';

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

/**
 * Singleton instance
 */
let instance: IntlayerMarkdownProvider | null = null;

export type IntlayerMarkdownProvider = {
  components?: HTMLComponents<'permissive', {}>;
  renderMarkdown: RenderMarkdownFunction;
};

export type IntlayerMarkdownPluginOptions = MarkdownProviderOptions & {
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: string;
  renderMarkdown?: RenderMarkdownFunction;
};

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

/**
 * Compiler options of a render: the call's options, components and wrapper
 * over the provider's, as the `MarkdownProvider` of `react-intlayer` merges them.
 */
export const toCompilerOptions = (
  baseOptions: RenderMarkdownOptions,
  options: MarkdownProviderOptions = {},
  components: HTMLComponents<'permissive', {}> = {},
  wrapper?: string
): MarkdownCompilerOptions => {
  const resolvedWrapper = wrapper ?? baseOptions.wrapper;

  return {
    forceBlock: options.forceBlock ?? baseOptions.forceBlock,
    forceInline: options.forceInline ?? baseOptions.forceInline,
    preserveFrontmatter:
      options.preserveFrontmatter ?? baseOptions.preserveFrontmatter,
    tagfilter: options.tagfilter ?? baseOptions.tagfilter,
    components: {
      ...baseOptions.components,
      ...components,
    } as MarkdownCompilerOptions['components'],
    ...(resolvedWrapper
      ? {
          wrapper: resolvedWrapper as MarkdownCompilerOptions['wrapper'],
          forceWrapper: true,
        }
      : {}),
  };
};

/**
 * Install the Intlayer Markdown provider for your vanilla JS application.
 *
 * @example
 * ```ts
 * import { installIntlayerMarkdown } from 'vanilla-intlayer/markdown';
 *
 * installIntlayerMarkdown({ forceBlock: true });
 * ```
 */
export const installIntlayerMarkdown = (
  pluginOptions?: IntlayerMarkdownPluginOptions | RenderMarkdownFunction
): IntlayerMarkdownProvider => {
  let renderMarkdown: RenderMarkdownFunction;
  let providerComponents: HTMLComponents<'permissive', {}> | undefined;

  if (typeof pluginOptions === 'function') {
    renderMarkdown = pluginOptions;
  } else {
    const {
      components,
      wrapper,
      forceBlock,
      forceInline,
      preserveFrontmatter,
      tagfilter,
      renderMarkdown: customRender,
    } = pluginOptions ?? {};

    providerComponents = components;

    renderMarkdown =
      customRender ??
      ((markdown, options, componentsOverride, wrapperOverride) =>
        compileMarkdown(
          markdown,
          toCompilerOptions(
            {
              components,
              wrapper,
              forceBlock,
              forceInline,
              preserveFrontmatter,
              tagfilter,
            },
            options,
            componentsOverride,
            wrapperOverride
          )
        ));
  }

  return createIntlayerMarkdownClient(renderMarkdown, providerComponents);
};

/**
 * Access the installed IntlayerMarkdownProvider.
 * Returns a fallback renderer that compiles with default options (and the
 * given components) if no provider has been installed.
 */
export const useMarkdown = (): IntlayerMarkdownProvider => {
  if (instance) return instance;

  return {
    renderMarkdown: (markdown, options, components, wrapper) =>
      compileMarkdown(
        markdown,
        toCompilerOptions({}, options, components, wrapper)
      ),
  };
};

/**
 * Asynchronously install a markdown renderer whose implementation is loaded
 * via a dynamic `import()`.
 *
 * Use this to keep the markdown compiler out of the initial bundle — the
 * loader is only called the first time this function is executed.
 *
 * The returned promise resolves once the provider is ready. Any calls to
 * `useMarkdown()` before the promise resolves will use the fallback
 * (raw-string) renderer.
 *
 * @param loader - A zero-argument async function that resolves to either a
 *   `RenderMarkdownFunction` or an `IntlayerMarkdownPluginOptions` object.
 *
 * @example
 * ```ts
 * // Load a custom markdown renderer (e.g. marked) only when needed
 * await installIntlayerMarkdownDynamic(async () => {
 *   const { marked } = await import('marked');
 *   return (markdown) => marked(markdown) as string;
 * });
 * ```
 */
export const installIntlayerMarkdownDynamic = async (
  loader: () => Promise<IntlayerMarkdownPluginOptions | RenderMarkdownFunction>
): Promise<IntlayerMarkdownProvider> => {
  if (instance) return instance;
  const pluginOptions = await loader();
  return installIntlayerMarkdown(pluginOptions);
};
