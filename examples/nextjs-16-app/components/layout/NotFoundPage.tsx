import { getIntlayer, getLocalizedUrl, type LocalesValues } from 'intlayer';
import type { Metadata } from 'next';
import { useIntlayer, useLocale } from 'next-intlayer';
import Link from 'next/link';
import type { FC } from 'react';
import { Header } from './Header';

/**
 * Localized title and description of the 404 page. Next.js adds
 * `<meta name="robots" content="noindex">`.
 */
export const getNotFoundMetadata = (locale: LocalesValues): Metadata => {
  const { title, description } = getIntlayer('not-found', locale);

  return { title, description };
};

/** Content of the localized 404 page, below an `IntlayerProvider`. */
export const NotFoundPage: FC = () => {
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
            href={getLocalizedUrl('/', locale)}
            className="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {backHome}
          </Link>
        </div>
      </main>
    </div>
  );
};
