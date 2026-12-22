import { html, LitElement, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { HTMLComponents } from '../html/types';
import {
  compileMarkdown,
  type MarkdownCompilerOptions,
  type ParsedMarkdown,
} from './compiler';
import {
  type MarkdownProviderOptions,
  type RenderMarkdownFunction,
  useMarkdown,
} from './installIntlayerMarkdown';
import { renderMarkdownResult } from './renderMarkdownResult';

export type RenderMarkdownProps = MarkdownProviderOptions & {
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: string;
};

/**
 * Renders markdown to an HTML string without using the global provider.
 * Pass the result to `unsafeHTML()` in a Lit template.
 */
export const renderMarkdown = (
  content: string | ParsedMarkdown,
  {
    forceBlock,
    forceInline,
    preserveFrontmatter,
    tagfilter,
    components,
  }: RenderMarkdownProps = {}
): string => {
  const options: MarkdownCompilerOptions = {
    forceBlock,
    forceInline,
    preserveFrontmatter,
    tagfilter,
    components,
  };
  return compileMarkdown(content, options);
};

/**
 * Returns a render function that uses the global provider's configuration
 * (installed via `installIntlayerMarkdown`), falling back to `compileMarkdown`.
 */
export const useMarkdownRenderer = (
  props: RenderMarkdownProps = {}
): ((content: string | ParsedMarkdown) => string) => {
  const provider = useMarkdown();

  return (content: string | ParsedMarkdown) =>
    provider.renderMarkdown(
      content,
      {
        forceBlock: props.forceBlock,
        forceInline: props.forceInline,
        preserveFrontmatter: props.preserveFrontmatter,
        tagfilter: props.tagfilter,
      },
      props.components,
      props.wrapper
    ) as string;
};

/**
 * `<intlayer-markdown-renderer>` — renders a markdown string as HTML.
 *
 * Renders into the light DOM (no shadow root) so that the host page's CSS
 * can style the generated markup.
 *
 * Uses the globally installed markdown renderer when available
 * (see `installIntlayerMarkdown`), or falls back to the default compiler.
 *
 * @example
 * ```html
 * <intlayer-markdown-renderer content="# Hello **World**">
 * </intlayer-markdown-renderer>
 * ```
 *
 * @example
 * ```ts
 * import { html } from 'lit';
 * import 'lit-intlayer/markdown'; // registers the element
 *
 * html`<intlayer-markdown-renderer .content=${myMarkdown}></intlayer-markdown-renderer>`
 * ```
 */
export class MarkdownRenderer extends LitElement {
  static override properties = {
    content: { type: [String, Object] },
    forceBlock: { type: Boolean },
    forceInline: { type: Boolean },
    preserveFrontmatter: { type: Boolean },
    tagfilter: { type: Boolean },
    components: { attribute: false },
    renderMarkdown: { attribute: false },
    renderMarkdownFn: { attribute: false },
  };

  // `declare`: a class field would shadow the reactive accessor of Lit
  /** The markdown string to compile and render. */
  declare content: string | ParsedMarkdown;
  declare forceBlock?: boolean;
  declare forceInline?: boolean;
  declare preserveFrontmatter?: boolean;
  declare tagfilter?: boolean;
  /** Components merged over the ones of the global provider. */
  declare components?: HTMLComponents<'permissive', {}>;
  /** Optional custom render function — overrides the global provider. */
  declare renderMarkdown?: RenderMarkdownFunction;
  /** Alias of {@link MarkdownRenderer.renderMarkdown}. */
  declare renderMarkdownFn?: RenderMarkdownFunction;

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

    const options: MarkdownProviderOptions = {
      forceBlock: this.forceBlock,
      forceInline: this.forceInline,
      preserveFrontmatter: this.preserveFrontmatter,
      tagfilter: this.tagfilter,
    };
    const customRender = this.renderMarkdown ?? this.renderMarkdownFn;

    if (customRender) {
      return renderMarkdownResult(
        customRender(this.content, options, this.components, undefined)
      );
    }

    const renderer = useMarkdownRenderer({
      ...options,
      components: this.components,
    });

    return html`${unsafeHTML(renderer(this.content))}`;
  }
}

if (!customElements.get('intlayer-markdown-renderer')) {
  customElements.define('intlayer-markdown-renderer', MarkdownRenderer);
}

declare global {
  interface HTMLElementTagNameMap {
    'intlayer-markdown-renderer': MarkdownRenderer;
  }
}
