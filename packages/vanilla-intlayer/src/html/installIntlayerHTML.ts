import { renderHTML as renderHTMLWithComponents } from './renderHTML';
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
  /** Components of the provider, applied to the HTML nodes of the content. */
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

/** Components of `overrides`: the components themselves or `{ components }`. */
const getOverrideComponents = (
  overrides?: HTMLComponents<'permissive', {}> | RenderHTMLOptions
): HTMLComponents<'permissive', {}> | undefined =>
  overrides &&
  'components' in overrides &&
  typeof overrides.components !== 'function'
    ? (overrides as RenderHTMLOptions).components
    : (overrides as HTMLComponents<'permissive', {}> | undefined);

/** Renders with the given components over `baseComponents`. */
const createDefaultRenderHTML =
  (baseComponents?: HTMLComponents<'permissive', {}>): RenderHTMLFunction =>
  (rawHTML, overrides) =>
    renderHTMLWithComponents(rawHTML, {
      components: {
        ...baseComponents,
        ...getOverrideComponents(overrides),
      } as HTMLComponents<'permissive', {}>,
    });

/**
 * Install the Intlayer HTML provider for your vanilla JS application.
 *
 * @example
 * ```ts
 * import { installIntlayerHTML } from 'vanilla-intlayer';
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

  return createIntlayerHTMLClient(
    customRender ?? createDefaultRenderHTML(components),
    components
  );
};

/**
 * Access the installed IntlayerHTMLProvider.
 * Returns a fallback that renders with the given components if no provider has
 * been installed.
 */
export const useHTML = (): IntlayerHTMLProvider =>
  instance ?? { renderHTML: createDefaultRenderHTML() };

/**
 * Asynchronously install an HTML renderer whose implementation is loaded
 * via a dynamic `import()`.
 *
 * Use this to keep a heavy HTML sanitiser / component renderer out of the
 * initial bundle — the loader is only called the first time this function
 * is executed.
 *
 * The returned promise resolves once the provider is ready. Any calls to
 * `useHTML()` before the promise resolves will use the fallback renderer.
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
