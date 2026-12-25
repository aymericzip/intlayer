import * as i0 from '@angular/core';
import { ElementRef, inject, type OnChanges, Renderer2 } from '@angular/core';
import { isEnabled as isEditorEnabled } from '@intlayer/core/editor';
import type { KeyPath } from '@intlayer/types/keyPath';
import {
  INTLAYER_HTML_COMPONENTS_TOKEN,
  INTLAYER_MARKDOWN_COMPONENTS_TOKEN,
  renderTrustedNode,
} from '../html/trustedRender';

/** Where a node comes from, read by the visual editor. */
type EditorSelectorProps = {
  dictionaryKey: string;
  keyPath: KeyPath[];
};

/** Origin of a node: only the nodes built with the editor on carry it. */
const getEditorSelectorProps = (
  node: unknown
): EditorSelectorProps | undefined => {
  if (typeof node !== 'function') return undefined;

  const props = (node() as { props?: Partial<EditorSelectorProps> } | null)
    ?.props;

  return props?.dictionaryKey && props.keyPath
    ? (props as EditorSelectorProps)
    : undefined;
};

/**
 * Renders a content node, and makes it selectable in the visual editor.
 *
 * A `{{ content().title }}` binding only prints the text of the node, so the
 * editor cannot select it. `html()` and `md()` nodes render as HTML, as with
 * `useTrustedHTML`. The host is `display: contents`: it adds no box to the
 * layout.
 *
 * Declared with the Angular definition rather than a decorator: a decorated
 * class of a package that is not compiled by ngc needs the JIT compiler, which
 * production builds do not ship.
 *
 * @example
 * ```html
 * <h1><intlayer-node [node]="content().title" /></h1>
 * ```
 */
export class IntlayerNodeComponent implements OnChanges {
  static ɵfac: i0.ɵɵFactoryDeclaration<IntlayerNodeComponent, never> = () =>
    new IntlayerNodeComponent();

  static ɵcmp: i0.ɵɵComponentDeclaration<
    IntlayerNodeComponent,
    'intlayer-node',
    never,
    { node: { alias: 'node'; required: false } },
    {},
    never,
    never,
    true,
    never
  > = /* @__PURE__ */ i0.ɵɵdefineComponent({
    type: IntlayerNodeComponent,
    selectors: [['intlayer-node']],
    inputs: { node: 'node' },
    standalone: true,
    features: [i0.ɵɵNgOnChangesFeature],
    decls: 0,
    vars: 0,
    template: () => {},
    encapsulation: i0.ViewEncapsulation.None,
  });

  /** Content node read from `useIntlayer`, or a plain value. */
  node: unknown;

  private readonly renderer = inject(Renderer2);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly components = {
    html: inject(INTLAYER_HTML_COMPONENTS_TOKEN, { optional: true }),
    markdown: inject(INTLAYER_MARKDOWN_COMPONENTS_TOKEN, { optional: true }),
  };

  /** What the host currently shows, to leave the DOM alone when unchanged. */
  private renderedSignature?: string;

  /**
   * A template call such as `content().count(1)` builds a new node on every
   * change detection. With zone.js, a DOM write on each one starts the next
   * detection and freezes the page, so an identical render is skipped.
   */
  ngOnChanges(): void {
    const selectorProps =
      process.env.INTLAYER_EDITOR_ENABLED !== 'false' && isEditorEnabled
        ? getEditorSelectorProps(this.node)
        : undefined;
    const html = renderTrustedNode(this.node, this.components);
    const text = String(this.node ?? '');
    const signature = JSON.stringify([
      html === undefined ? 'text' : 'html',
      html ?? text,
      selectorProps?.dictionaryKey,
      selectorProps?.keyPath,
    ]);

    if (signature === this.renderedSignature) return;

    this.renderedSignature = signature;
    this.renderer.setStyle(this.host, 'display', 'contents');
    // Drops the previous content, or the one rendered by the server
    this.renderer.setProperty(this.host, 'textContent', '');

    if (this.node === undefined || this.node === null) return;

    const container = selectorProps
      ? this.createSelector(selectorProps)
      : this.host;

    if (html === undefined) {
      this.renderer.appendChild(container, this.renderer.createText(text));
    } else {
      this.renderer.setProperty(container, 'innerHTML', html);
    }

    if (container !== this.host) {
      this.renderer.appendChild(this.host, container);
    }
  }

  /** Element the visual editor selects. */
  private createSelector({
    dictionaryKey,
    keyPath,
  }: EditorSelectorProps): HTMLElement {
    const selector: HTMLElement = this.renderer.createElement(
      'intlayer-content-selector-wrapper'
    );
    this.renderer.setAttribute(selector, 'key-path', JSON.stringify(keyPath));
    this.renderer.setAttribute(selector, 'dictionary-key', dictionaryKey);

    return selector;
  }
}
