import { LitElement } from 'lit';

/**
 * Base of every element of the showcase. It renders in the light DOM, so the
 * Tailwind stylesheet of the page applies and the pre-rendered HTML holds the
 * markup itself, readable by crawlers.
 *
 * The pre-render marks the elements nested in another with `defer-hydration`:
 * those copies stay inert, and `<showcase-app>` renders the page again on top
 * of them (see `App.ts`).
 */
export class ShowcaseElement extends LitElement {
  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override connectedCallback(): void {
    if (this.hasAttribute('defer-hydration')) return;

    super.connectedCallback();
  }
}
