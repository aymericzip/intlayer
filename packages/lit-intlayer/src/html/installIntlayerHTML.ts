import { renderHTMLContentToString } from './renderHTMLContent';
import type { HTMLComponents } from './types';

export type RenderHTMLOptions = {
  components?: HTMLComponents<'permissive', {}>;
};

export type RenderHTMLFunction = (
  html: string,
  overrides?: HTMLComponents<'permissive', {}> | RenderHTMLOptions
) => string;

/**
 * Singleton instance
 */
let instance: IntlayerHTMLProvider | null = null;

export type IntlayerHTMLProvider = {
  /** Components applied to every HTML node (`html()` content). */
  components?: HTMLComponents<'permissive', {}>;
  renderHTML: RenderHTMLFunction;
};

export type IntlayerHTMLPluginOptions = {
  components?: HTMLComponents<'permissive', {}>;
  renderHTML?: RenderHTMLFunction;
};

/**
 * Create and return a single IntlayerHTMLProvider instance.
 */
export const createIntlayerHTMLClient = (
  renderHTML: RenderHTMLFunction,
  components?: HTMLComponents<'permissive', {}>
): IntlayerHTMLProvider => {
  if (instance) return instance;
  instance = { components, renderHTML };
  return instance;
};

/** Reads the components of the second `renderHTML` argument. */
const getOverrideComponents = (
  overrides?: HTMLComponents<'permissive', {}> | RenderHTMLOptions
): HTMLComponents<'permissive', {}> | undefined =>
  overrides && typeof overrides === 'object' && 'components' in overrides
    ? (overrides as RenderHTMLOptions).components
    : (overrides as HTMLComponents<'permissive', {}> | undefined);

/**
 * Renders an HTML string with components returning HTML strings. Without
 * component, returns the string unchanged.
 */
const renderHTMLWithComponents = (
  rawHTML: string,
  components: HTMLComponents<'permissive', {}>
): string =>
  Object.keys(components).length
    ? renderHTMLContentToString(rawHTML, components)
    : rawHTML;

/**
 * Install the Intlayer HTML provider for your Lit application.
 *
 * The installed renderer is used by `<intlayer-html-renderer>` and
 * `useHTMLRenderer()`. The `components` also apply to the HTML nodes of the
 * dictionaries (`html()`), merged under the ones given to `.use()`.
 *
 * @example
 * ```ts
 * import { installIntlayerHTML } from 'lit-intlayer';
 *
 * installIntlayerHTML({
 *   components: {
 *     a: ({ href, children }) => `<a class="styled-link" href="${href}">${children}</a>`,
 *   },
 * });
 * ```
 */
export const installIntlayerHTML = (
  pluginOptions?: IntlayerHTMLPluginOptions | RenderHTMLFunction
): IntlayerHTMLProvider => {
  if (typeof pluginOptions === 'function') {
    return createIntlayerHTMLClient(pluginOptions);
  }

  const { components, renderHTML: customRender } = pluginOptions ?? {};

  const renderHTML: RenderHTMLFunction =
    customRender ??
    ((rawHTML, overrides) =>
      renderHTMLWithComponents(rawHTML, {
        ...components,
        ...getOverrideComponents(overrides),
      }));

  return createIntlayerHTMLClient(renderHTML, components);
};

/**
 * Access the installed IntlayerHTMLProvider.
 * Without provider, the fallback renderer applies the given components only.
 */
export const useHTML = (): IntlayerHTMLProvider => {
  if (instance) return instance;
  return {
    renderHTML: (rawHTML, overrides) =>
      renderHTMLWithComponents(rawHTML, getOverrideComponents(overrides) ?? {}),
  };
};
/**
 * Asynchronously install an HTML renderer whose implementation is loaded
 * via a dynamic `import()`.
 *
 * Use this to keep a heavy HTML sanitiser / component renderer out of the
 * initial bundle — the loader is only called the first time this function
 * is executed.
 *
 * The returned promise resolves once the provider is ready. Any calls to
 * `useHTML()` before the promise resolves will use the fallback (identity)
 * renderer.
 *
 * @param loader - A zero-argument async function that resolves to either a
 *   `RenderHTMLFunction` or an `IntlayerHTMLPluginOptions` object.
 *
 * @example
 * ```ts
 * // Load a custom HTML sanitiser only when needed
 * await installIntlayerHTMLDynamic(async () => {
 *   const DOMPurify = await import('dompurify');
 *   return (html) => DOMPurify.sanitize(html);
 * });
 * ```
 */
export const installIntlayerHTMLDynamic = async (
  loader: () => Promise<IntlayerHTMLPluginOptions | RenderHTMLFunction>
): Promise<IntlayerHTMLProvider> => {
  if (instance) return instance;
  const pluginOptions = await loader();
  return installIntlayerHTML(pluginOptions);
};
