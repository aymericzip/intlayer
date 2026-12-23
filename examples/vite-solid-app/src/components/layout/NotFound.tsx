import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'solid-intlayer';
import type { Component } from 'solid-js';
import { Header } from './Header';

/**
 * The 404 page, in the locale of the URL prefix: `/fr/nope` answers in
 * French. Its link goes back to the home page of that locale; `link` hands
 * the click to the router (`explicitLinks`).
 */
export const NotFound: Component = () => {
  const content = useIntlayer('not-found');
  const { locale } = useLocale();

  return (
    <div class="flex min-h-screen flex-col">
      <Header />
      <main class="grid flex-1 place-items-center px-6 py-16 text-center">
        <div>
          <p class="font-mono text-xs text-neutral">404</p>
          <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">
            {content.title}
          </h1>
          <p class="mt-5 text-neutral">{content.description}</p>
          <a
            link
            href={getLocalizedUrl('/', locale())}
            class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {content.backHome}
          </a>
        </div>
      </main>
    </div>
  );
};
