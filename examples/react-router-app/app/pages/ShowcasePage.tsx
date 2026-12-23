import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Header } from '../components/layout/Header';
import { Hero } from '../components/layout/Hero';
import { LocalizedLink } from '../components/layout/LocalizedLink';
import { TableOfContents } from '../components/layout/TableOfContents';
import { FeatureCard } from '../components/ui/FeatureCard';
import { featureCards } from '../features/featureCards';

const cardIds = featureCards.map((featureCard) => featureCard.id);

/**
 * The page is one ruled sheet, as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 */
export const ShowcasePage: FC = () => {
  const { footer } = useIntlayer('showcase');
  const { serverContentLink } = useIntlayer('pages');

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

        <footer className="flex flex-wrap justify-between gap-x-8 gap-y-3 px-6 py-8 font-mono text-xs text-neutral sm:px-10">
          <span>{footer}</span>
          <LocalizedLink
            to="/server-content"
            className="underline underline-offset-4 transition-colors hover:text-foreground"
          >
            {serverContentLink}
          </LocalizedLink>
        </footer>
      </div>
    </div>
  );
};
