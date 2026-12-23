import { html, isServer, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { customElement, state } from 'lit/decorators.js';
import { moonIcon, sunIcon } from '../ui/icons';
import { ShowcaseElement } from '../ui/ShowcaseElement';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/**
 * Theme set by the inline script of `index.html` before the first paint. The
 * pre-rendered HTML has no theme: it shows the dark one's icon.
 */
const readTheme = (): Theme =>
  !isServer && document.documentElement.dataset.theme === 'light'
    ? 'light'
    : 'dark';

/** Switches the `data-theme` attribute of `<html>` and remembers it. */
@customElement('theme-toggle')
export class ThemeToggle extends ShowcaseElement {
  private readonly content = useIntlayer('showcase').observe(this);

  @state() private theme: Theme = readTheme();

  /** Follows `data-theme`, which another tab or script may change. */
  private readonly themeObserver = isServer
    ? undefined
    : new MutationObserver(() => {
        this.theme = readTheme();
      });

  override connectedCallback(): void {
    super.connectedCallback();
    this.themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.themeObserver?.disconnect();
  }

  private readonly toggleTheme = (): void => {
    const nextTheme: Theme = this.theme === 'dark' ? 'light' : 'dark';

    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  };

  protected override render(): TemplateResult {
    const { themeToggleLabel } = this.content.header;

    return html`<button
      type="button"
      aria-label=${themeToggleLabel.value}
      title=${themeToggleLabel.value}
      @click=${this.toggleTheme}
      class="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
    >
      ${this.theme === 'dark' ? sunIcon() : moonIcon()}
    </button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'theme-toggle': ThemeToggle;
  }
}
