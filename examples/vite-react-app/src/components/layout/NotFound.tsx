import { getLocalizedUrl } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from 'react-router-dom';
import { Header } from './Header';

/**
 * The 404 page, in the locale of the URL prefix: `/fr/nope` answers in
 * French. Its link goes back to the home page of that locale.
 */
export const NotFound: FC = () => {
  const { title, description, backHome } = useIntlayer('not-found');
  const { locale } = useLocale();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="grid flex-1 place-items-center px-6 py-16 text-center">
        <div>
          <p className="font-mono text-xs text-neutral">404</p>
          <h1 className="mt-4 text-4xl font-medium tracking-[-0.02em]">
            {title}
          </h1>
          <p className="mt-5 text-neutral">{description}</p>
          <Link
            to={getLocalizedUrl('/', locale)}
            className="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {backHome}
          </Link>
        </div>
      </main>
    </div>
  );
};
