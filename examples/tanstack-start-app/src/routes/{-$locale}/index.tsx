import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Header } from '../../components/layout/Header';
import { Hero } from '../../components/layout/Hero';
import { OpenGraphAlternateLocales } from '../../components/layout/OpenGraphAlternateLocales';
import { TableOfContents } from '../../components/layout/TableOfContents';
import { FeatureCard } from '../../components/ui/FeatureCard';
import { preloadCompatDemo } from '../../features/compat/LazyCompatDemo';
import { featureCards } from '../../features/featureCards';
import { getShowcaseHead } from '../../utils/getShowcaseHead';

const cardIds = featureCards.map((featureCard) => featureCard.id);

/**
 * The page is one ruled sheet, as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 */
const ShowcasePage: FC = () => {
  const { footer } = useIntlayer('showcase');

  return (
    <div className="min-h-screen">
      <OpenGraphAlternateLocales />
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
            {featureCards.map(({ Demo, ...featureCard }, index) => (
              <FeatureCard
                key={featureCard.id}
                index={index + 1}
                total={featureCards.length}
                {...featureCard}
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

type ShowcaseSearch = {
  /** Post opened in the database card. */
  post?: string;
};

export const Route = createFileRoute('/{-$locale}/')({
  validateSearch: ({ post }: Record<string, unknown>): ShowcaseSearch =>
    typeof post === 'string' ? { post } : {},
  // The server renders the lazy compat card in place, not as a streamed chunk
  loader: preloadCompatDemo,
  head: ({ params }) => getShowcaseHead(params.locale),
  component: ShowcasePage,
});
