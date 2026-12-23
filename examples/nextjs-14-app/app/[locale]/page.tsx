import {
  defaultLocale,
  getIntlayer,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import type { Metadata } from 'next';
import { type LocalParams, useIntlayer } from 'next-intlayer';
import type { FC, ReactElement } from 'react';
import { Header } from '../../components/layout/Header';
import { Hero } from '../../components/layout/Hero';
import { TableOfContents } from '../../components/layout/TableOfContents';
import type { SourceFile } from '../../components/ui/CodeViewer';
import { FeatureCard } from '../../components/ui/FeatureCard';
import { featureCards } from '../../features/featureCards';
import { readSources } from '../../features/readSources';
import { getPageUrl, SITE_URL, toOpenGraphLocale } from '../../utils/siteUrl';

/**
 * Localized `<head>` of the page: title, description, canonical and
 * `hreflang` links (absolute, with `x-default`), Open Graph and Twitter.
 * `getIntlayer` from `intlayer` returns plain strings, as metadata expects.
 * Next.js 14 passes `params` as a plain object (a promise since Next.js 15).
 */
export const generateMetadata = ({
  params: { locale = defaultLocale },
}: LocalParams): Metadata => {
  const { metadata, hero } = getIntlayer('showcase', locale);
  const canonicalUrl = getPageUrl(locale);

  return {
    title: metadata.title,
    description: hero.description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ...getMultilingualUrls(`${SITE_URL}/`),
        'x-default': getPageUrl(defaultLocale),
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'Intlayer',
      title: metadata.title,
      description: hero.description,
      url: canonicalUrl,
      locale: toOpenGraphLocale(locale),
      alternateLocale: localeMap(
        ({ locale: alternateLocale }) => alternateLocale
      )
        .filter((alternateLocale) => alternateLocale !== locale)
        .map(toOpenGraphLocale),
    },
    twitter: {
      card: 'summary',
      title: metadata.title,
      description: hero.description,
    },
  };
};

const cardIds = featureCards.map((featureCard) => featureCard.id);

type ShowcaseProps = {
  /** Source files of each card, in the order of `featureCards`. */
  sourcesByCard: SourceFile[][];
};

/**
 * The page is one ruled sheet, as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 */
const Showcase: FC<ShowcaseProps> = ({ sourcesByCard }) => {
  const { footer } = useIntlayer('showcase');

  return (
    <div className="min-h-screen">
      <Header />

      <div className="mx-auto max-w-7xl border-border min-[80rem]:border-x">
        <Hero featureCount={featureCards.length} />

        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="hidden border-e border-border lg:block">
            <div className="sticky top-14 p-4">
              <TableOfContents cardIds={cardIds} />
            </div>
          </aside>

          <main className="min-w-0">
            {featureCards.map(({ id, docsPath, Demo }, index) => (
              <FeatureCard
                key={id}
                id={id}
                docsPath={docsPath}
                index={index + 1}
                total={featureCards.length}
                sources={sourcesByCard[index] ?? []}
              >
                <Demo />
              </FeatureCard>
            ))}
          </main>
        </div>

        <footer className="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
          {footer}
        </footer>
      </div>
    </div>
  );
};

/**
 * Server Component: reads the source files, then renders the showcase. The
 * page needs no `params`: the server hooks read the locale that
 * `IntlayerProvider` of the layout sets for the request.
 */
const Page = async (): Promise<ReactElement> => (
  <Showcase
    sourcesByCard={await Promise.all(
      featureCards.map(({ sourcePaths }) => readSources(sourcePaths))
    )}
  />
);

export default Page;
