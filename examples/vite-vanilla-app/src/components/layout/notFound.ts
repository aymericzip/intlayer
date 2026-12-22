import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { html, type SafeHtml } from '../ui/html';
import { header } from './header';

/**
 * The 404 page, in the locale of the URL prefix: `/fr/nope` answers in
 * French. Its link goes back to the home page of that locale.
 */
export const renderNotFound = (): SafeHtml => {
  const { title, description, backHome } = useIntlayer('not-found');
  const { locale } = useLocale();

  return html`<div class="flex min-h-screen flex-col">
    ${header()}
    <main class="grid flex-1 place-items-center px-6 py-16 text-center">
      <div>
        <p class="font-mono text-xs text-neutral">404</p>
        <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">${title}</h1>
        <p class="mt-5 text-neutral">${description}</p>
        <a
          href="${getLocalizedUrl('/', locale)}"
          class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >${backHome}</a
        >
      </div>
    </main>
  </div>`;
};
