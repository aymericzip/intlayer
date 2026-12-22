import { getLocalizedUrl } from 'intlayer';
import { html, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { customElement } from 'lit/decorators.js';
import { navigate } from '../../routing';
import { ShowcaseElement } from '../ui/ShowcaseElement';
import './Header';

/**
 * The 404 page, in the locale of the URL prefix: `/fr/nope` answers in
 * French. Its link goes back to the home page of that locale, without a
 * reload.
 */
@customElement('showcase-not-found')
export class ShowcaseNotFound extends ShowcaseElement {
  private readonly content = useIntlayer('not-found').observe(this);

  private readonly locale = useLocale(this);

  private readonly goHome = (event: MouseEvent): void => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    navigate(getLocalizedUrl('/', this.locale.locale));
    window.scrollTo({ top: 0 });
  };

  protected override render(): TemplateResult {
    const { title, description, backHome } = this.content;

    return html`<div class="flex min-h-screen flex-col">
      <showcase-header></showcase-header>
      <main class="grid flex-1 place-items-center px-6 py-16 text-center">
        <div>
          <p class="font-mono text-xs text-neutral">404</p>
          <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">${title}</h1>
          <p class="mt-5 text-neutral">${description}</p>
          <a
            href=${getLocalizedUrl('/', this.locale.locale)}
            @click=${this.goHome}
            class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            ${backHome}
          </a>
        </div>
      </main>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'showcase-not-found': ShowcaseNotFound;
  }
}
