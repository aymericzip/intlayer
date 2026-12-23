import { getLocaleName, localeMap } from 'intlayer';
import { html, nothing, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { customElement, state } from 'lit/decorators.js';
import { useLocaleSwitch } from '../../routing';
import { cn } from '../ui/cn';
import { checkIcon, chevronDownIcon, globeIcon } from '../ui/icons';
import { ShowcaseElement } from '../ui/ShowcaseElement';

/**
 * Lists the locales with `localeMap`, each named in its own language and in
 * the current one. Choosing a locale switches the content and moves to its
 * localized URL.
 */
@customElement('locale-switcher')
export class LocaleSwitcher extends ShowcaseElement {
  private readonly content = useIntlayer('showcase').observe(this);

  private readonly locale = useLocaleSwitch(this);

  @state() private isOpen = false;

  private readonly closeOnOutsideClick = (event: MouseEvent): void => {
    if (!this.contains(event.target as Node)) this.isOpen = false;
  };

  private readonly closeOnEscape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') this.isOpen = false;
  };

  protected override updated(changedProperties: Map<PropertyKey, unknown>) {
    if (!changedProperties.has('isOpen')) return;

    if (this.isOpen) {
      document.addEventListener('mousedown', this.closeOnOutsideClick);
      document.addEventListener('keydown', this.closeOnEscape);
    } else {
      this.removeListeners();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeListeners();
  }

  private removeListeners(): void {
    document.removeEventListener('mousedown', this.closeOnOutsideClick);
    document.removeEventListener('keydown', this.closeOnEscape);
  }

  protected override render(): TemplateResult {
    const { localeSwitcherLabel } = this.content.header;
    const currentLocale = this.locale.locale;

    return html`<div class="relative">
      <button
        type="button"
        aria-expanded=${this.isOpen ? 'true' : 'false'}
        aria-label=${localeSwitcherLabel.value}
        @click=${() => {
          this.isOpen = !this.isOpen;
        }}
        class="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover"
      >
        ${globeIcon({ className: 'text-neutral' })}
        ${getLocaleName(currentLocale)}
        ${chevronDownIcon({
          className: cn(
            'text-neutral transition-transform duration-150 ease-out',
            this.isOpen && 'rotate-180'
          ),
        })}
      </button>

      ${
        this.isOpen
          ? html`<ul
              class="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
            >
              ${localeMap(
                ({ locale }) =>
                  html`<li>
                    <button
                      type="button"
                      lang=${locale}
                      aria-current=${locale === currentLocale ? 'true' : nothing}
                      aria-label="${localeSwitcherLabel.value} ${locale}"
                      @click=${() => {
                        this.locale.setLocale(locale);
                        this.isOpen = false;
                      }}
                      class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
                    >
                      <span class="flex-1">
                        <span class="block text-sm"
                          >${getLocaleName(locale)}</span
                        >
                        <span class="block text-xs text-neutral"
                          >${getLocaleName(locale, currentLocale)}</span
                        >
                      </span>
                      <span class="font-mono text-xs text-neutral"
                        >${locale}</span
                      >
                      ${
                        locale === currentLocale
                          ? checkIcon({ className: 'text-accent' })
                          : nothing
                      }
                    </button>
                  </li>`
              )}
            </ul>`
          : nothing
      }
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'locale-switcher': LocaleSwitcher;
  }
}
