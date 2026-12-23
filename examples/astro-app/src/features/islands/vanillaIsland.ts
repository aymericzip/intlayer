// In the browser, `astro-intlayer` resolves to its client implementation
import { useIntlayer } from 'astro-intlayer';
import type { LocalesValues } from 'intlayer';

/**
 * `<vanilla-island>`: no framework. Astro renders the markup, this script
 * reads the same dictionary to write the text of each new count.
 */
class VanillaIsland extends HTMLElement {
  private count = 0;

  private subscription?: { unsubscribe: () => void };

  connectedCallback(): void {
    const button = this.querySelector('button');
    const output = this.querySelector('output');

    if (!button || !output) return;

    let content = useIntlayer(
      'islands-demo',
      this.dataset.locale as LocalesValues
    );

    const render = () => {
      output.textContent = String(content.counter({ count: this.count }));
    };

    // The dictionary of the locale is loaded on demand
    this.subscription = content.onChange((loadedContent) => {
      content = loadedContent;
      render();
    });
    button.onclick = () => {
      this.count += 1;
      render();
    };
  }

  disconnectedCallback(): void {
    this.subscription?.unsubscribe();
  }
}

if (!customElements.get('vanilla-island')) {
  customElements.define('vanilla-island', VanillaIsland);
}
