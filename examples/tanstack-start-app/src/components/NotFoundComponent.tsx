import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Header } from './layout/Header';
import { LocalizedLink } from './localized-link';

/** Localized 404 page. Its link goes back to the home page of the locale. */
export const NotFoundComponent: FC = () => {
  const { title, description, backHome } = useIntlayer('not-found');

  return (
    <div className="flex min-h-screen flex-col">
      {/* React moves them to `<head>`: a route that throws has no `head()` */}
      <title>{title.value}</title>
      <meta name="robots" content="noindex" />
      <Header />
      <main className="grid flex-1 place-items-center px-6 py-16 text-center">
        <div>
          <p className="font-mono text-xs text-neutral">404</p>
          <h1 className="mt-4 text-4xl font-medium tracking-[-0.02em]">
            {title}
          </h1>
          <p className="mt-5 text-neutral">{description}</p>
          <LocalizedLink
            to="/"
            className="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {backHome}
          </LocalizedLink>
        </div>
      </main>
    </div>
  );
};
