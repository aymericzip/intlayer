import { getLocalizedUrl } from 'intlayer';
import { html, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { customElement } from 'lit/decorators.js';
import { arrowUpRightIcon, intlayerMark, litMark } from '../ui/icons';
import { ShowcaseElement } from '../ui/ShowcaseElement';
import { DOCS_URL } from './docsUrl';
import './LocaleSwitcher';
import './ThemeToggle';

/** Sticky bar with the logo, the framework, the docs, the locale and the theme. */
@customElement('showcase-header')
export class ShowcaseHeader extends ShowcaseElement {
  private readonly content = useIntlayer('showcase').observe(this);

  private readonly locale = useLocale(this);

  protected override render(): TemplateResult {
    const { header } = this.content;

    return html`<header
      class="sticky top-0 z-40 border-b border-border bg-background"
    >
      <div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <a href="#top" class="flex items-center gap-2">
          ${intlayerMark()}
          <span class="text-lg font-semibold">Intlayer</span>
        </a>
        <span aria-hidden="true" class="ms-1 text-neutral/50">/</span>
        <span class="flex items-center gap-1.5 text-sm text-neutral">
          ${litMark({ className: 'text-accent' })} Lit
        </span>

        <div class="ms-auto flex items-center gap-2">
          <a
            href=${getLocalizedUrl(DOCS_URL, this.locale.locale)}
            target="_blank"
            rel="noopener"
            class="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex"
          >
            ${header.documentation} ${arrowUpRightIcon({ size: 14 })}
          </a>
          <locale-switcher></locale-switcher>
          <theme-toggle></theme-toggle>
        </div>
      </div>
    </header>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'showcase-header': ShowcaseHeader;
  }
}
