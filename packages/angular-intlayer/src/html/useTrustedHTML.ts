import { inject } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import { getTrustedRenderer } from './trustedNode';
import {
  INTLAYER_HTML_COMPONENTS_TOKEN,
  INTLAYER_MARKDOWN_COMPONENTS_TOKEN,
  renderTrustedNode,
} from './trustedRender';

/** Renders a node for `[innerHTML]`: see {@link useTrustedHTML}. */
export type TrustedHTMLRenderer = (node: unknown) => SafeHtml | string;

/**
 * Returns a function that renders `html()` and `md()` nodes for `[innerHTML]`
 * as React renders them: heading ids, styles and custom tags are kept, and
 * custom tags render with the components of `provideIntlayerHTMLComponents`
 * and `provideIntlayerMarkdownComponents`. A tag without a component keeps
 * its content only.
 *
 * Only the nodes Intlayer built are trusted, once rendered safe (no script,
 * event handler or script URL). Any other value comes back as a string, which
 * Angular sanitizes as usual. Call it in an injection context.
 *
 * @example
 * ```ts
 * protected readonly renderHTML = useTrustedHTML();
 * // template: <div [innerHTML]="renderHTML(content().article)"></div>
 * ```
 */
export const useTrustedHTML = (): TrustedHTMLRenderer => {
  const sanitizer = inject(DomSanitizer);
  const components = {
    html: inject(INTLAYER_HTML_COMPONENTS_TOKEN, { optional: true }),
    markdown: inject(INTLAYER_MARKDOWN_COMPONENTS_TOKEN, { optional: true }),
  };
  // Same node, same output: the binding does not touch the DOM again
  const renderedNodes = new WeakMap<
    object,
    { revision: unknown; output: SafeHtml }
  >();

  return (node) => {
    const trustedRenderer = getTrustedRenderer(node);

    if (!trustedRenderer) return node == null ? '' : String(node);

    // Read in the template, it re-renders once the Markdown chunk lands
    const revision = trustedRenderer.revision();
    const renderedNode = renderedNodes.get(node as object);

    if (renderedNode && renderedNode.revision === revision) {
      return renderedNode.output;
    }

    const output = sanitizer.bypassSecurityTrustHtml(
      renderTrustedNode(node, components) ?? ''
    );

    renderedNodes.set(node as object, { revision, output });

    return output;
  };
};
