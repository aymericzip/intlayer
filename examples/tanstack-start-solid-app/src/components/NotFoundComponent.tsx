import { useHead } from '@solidjs/web';
import { useIntlayer } from 'solid-intlayer';
import type { Component } from 'solid-js';
import { Header } from './layout/Header';
import { Link } from './LocalizedLink';

/** Localized 404 page. Its link goes back to the home page of the locale. */
export const NotFoundComponent: Component = () => {
  const content = useIntlayer('not-found');

  // A route that throws `notFound()` has no `head()`: the page sets its own
  useHead([
    { tag: 'title', props: { children: content.title.value } },
    { tag: 'meta', props: { name: 'robots', content: 'noindex' } },
  ]);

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
          <Link
            to="/"
            class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {content.backHome}
          </Link>
        </div>
      </main>
    </div>
  );
};
