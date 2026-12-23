import { Meta, Title } from '@solidjs/meta';
import { HttpStatusCode } from '@solidjs/start';
import { useIntlayer } from 'solid-intlayer';
import type { Component } from 'solid-js';
import { Header } from '../components/layout/Header';
import { LocalizedLink } from '../components/LocalizedLink';

/**
 * Any path the routes do not match, `/unknown` or `/fr/unknown`: a 404 status
 * and a page in the locale of the URL, linking back to its home page.
 */
const NotFoundPage: Component = () => {
  const content = useIntlayer('not-found');

  return (
    <div class="flex min-h-screen flex-col">
      <HttpStatusCode code={404} />
      <Title>{content.title.value}</Title>
      <Meta name="description" content={content.description.value} />
      <Meta name="robots" content="noindex" />
      <Header />
      <main class="grid flex-1 place-items-center px-6 py-16 text-center">
        <div>
          <p class="font-mono text-xs text-neutral">404</p>
          <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">
            {content.title}
          </h1>
          <p class="mt-5 text-neutral">{content.description}</p>
          <LocalizedLink
            href="/"
            class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {content.backHome}
          </LocalizedLink>
        </div>
      </main>
    </div>
  );
};

export default NotFoundPage;
