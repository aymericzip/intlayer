import { html, LitElement, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { type RenderHTMLOptions, useHTML } from './installIntlayerHTML';
import { renderHTMLContentToString } from './renderHTMLContent';
import type { HTMLComponents } from './types';

export type RenderHTMLProps = {
  components?: HTMLComponents<'permissive', {}>;
};

/**
 * Renders an HTML string with the given components (returning HTML strings),
 * without a global provider. Pass the result to `unsafeHTML()` in a Lit
 * template.
 */
export const renderHTML = (
  content: string,
  { components }: RenderHTMLProps = {}
): string =>
  components && Object.keys(components).length
    ? renderHTMLContentToString(content, components)
    : content;

/**
 * Returns a render function that uses the global provider's configuration
 * (installed via `installIntlayerHTML`), falling back to identity.
 */
export const useHTMLRenderer = ({ components }: RenderHTMLProps = {}): ((
  content: string
) => string) => {
  const context = useHTML();

  return (content: string) =>
    context.renderHTML(content, { components } as RenderHTMLOptions);
};

/**
 * `<intlayer-html-renderer>` — renders an HTML string into the light DOM.
 *
 * Uses the globally installed HTML renderer when available
 * (see `installIntlayerHTML`), or falls back to `unsafeHTML` with the raw string.
 *
 * @example
 * ```html
 * <intlayer-html-renderer content="<strong>Hello</strong> World">
 * </intlayer-html-renderer>
 * ```
 */
export class HTMLRenderer extends LitElement {
  static override properties = {
    content: { type: String },
    components: { attribute: false },
  };

  // `declare`: a class field would shadow the reactive accessor of Lit
  /** The HTML string to render. */
  declare content: string;
  /** Optional component overrides for HTML tags. */
  declare components?: HTMLComponents<'permissive', {}>;

  constructor() {
    super();
    this.content = '';
  }

  /** Render into light DOM so host-page CSS can style the output. */
  override createRenderRoot() {
    return this;
  }

  override render() {
    if (!this.content) return nothing;

    const renderer = useHTMLRenderer({ components: this.components });
    return html`${unsafeHTML(renderer(this.content))}`;
  }
}

if (!customElements.get('intlayer-html-renderer')) {
  customElements.define('intlayer-html-renderer', HTMLRenderer);
}

declare global {
  interface HTMLElementTagNameMap {
    'intlayer-html-renderer': HTMLRenderer;
  }
}
