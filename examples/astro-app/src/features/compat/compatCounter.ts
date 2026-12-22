/**
 * `<compat-counter>`: the island of the compat card. The page is rendered per
 * locale at build time; in the browser, the counter moves i18next to the
 * locale of the page with `changeLanguage`, then renders the plural of each
 * new count with the same `t('clicks', { count })` as the server.
 *
 * i18next and its dictionary load once the card nears the viewport, as
 * `client:visible` does for the React islands.
 */
class CompatCounter extends HTMLElement {
  // The surrounding Astro markup changes language on a client navigation.
  private static count = 0;

  private translatorPromise?: Promise<
    (key: 'clicks', options: { count: number }) => string
  >;

  private visibilityObserver?: IntersectionObserver;

  connectedCallback(): void {
    if (CompatCounter.count) void this.renderCount();
    this.addEventListener('click', this.handleClick);
    this.visibilityObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;

        void this.loadTranslator();
        this.visibilityObserver?.disconnect();
      },
      { rootMargin: '200px' }
    );
    this.visibilityObserver.observe(this);
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
    this.visibilityObserver?.disconnect();
  }

  /** `t()` of the demo, once i18next is on the locale of the page. */
  private loadTranslator() {
    this.translatorPromise ??= import('./i18n').then(
      async ({ default: i18next, COMPAT_NAMESPACE }) => {
        await i18next.changeLanguage(this.dataset.locale);

        return i18next.getFixedT(null, COMPAT_NAMESPACE);
      }
    );

    return this.translatorPromise;
  }

  private handleClick = (event: MouseEvent): void => {
    const button =
      event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>('button[data-step]')
        : null;

    if (!button) return;

    CompatCounter.count = Math.max(
      0,
      CompatCounter.count + Number(button.dataset.step)
    );

    void this.renderCount();
  };

  private renderCount = async (): Promise<void> => {
    const { count } = CompatCounter;
    const output = this.querySelector('output');
    const decrement = this.querySelector<HTMLButtonElement>(
      'button[data-step="-1"]'
    );
    const plural = this.querySelector('[data-plural]');

    if (output) output.textContent = String(count);
    if (decrement) decrement.disabled = count === 0;

    const t = await this.loadTranslator();

    // A later click already rendered its own count
    if (plural && count === CompatCounter.count) {
      plural.textContent = t('clicks', { count });
    }
  };
}

customElements.define('compat-counter', CompatCounter);
