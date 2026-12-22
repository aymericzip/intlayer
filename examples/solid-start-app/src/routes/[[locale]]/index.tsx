import { useIntlayer, useLocale } from 'solid-intlayer';
import { type Component, Suspense } from 'solid-js';
import { Header } from '../../components/layout/Header';
import { Hero } from '../../components/layout/Hero';
import { PageHead } from '../../components/layout/PageHead';
import { TableOfContents } from '../../components/layout/TableOfContents';
import { FeatureCard } from '../../components/ui/FeatureCard';
import { featureCards } from '../../features/featureCards';
import { getShowcaseHead } from '../../utils/getShowcaseHead';

const cardIds = featureCards.map((featureCard) => featureCard.id);

/** Holds the place of a demo while its dictionaries load. */
const CardFallback: Component = () => (
  <div class="h-48 rounded-xl border border-border bg-card" />
);

/**
 * The page of every locale: `/`, `/fr`, `/he-IL`… One ruled sheet, as on
 * intlayer.org: the content sits between two vertical hairlines and every
 * section is closed by a horizontal one.
 */
const ShowcasePage: Component = () => {
  const content = useIntlayer('showcase');
  const { locale } = useLocale();

  return (
    <div class="min-h-screen">
      <PageHead head={getShowcaseHead(locale())} />
      <Header />

      <div class="mx-auto max-w-7xl border-border min-[80rem]:border-x">
        <Hero featureCount={featureCards.length} />

        <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside class="hidden border-e border-border lg:block">
            <div class="sticky top-14 p-4">
              <TableOfContents cardIds={cardIds} />
            </div>
          </aside>

          <main class="min-w-0">
            {featureCards.map(({ Demo, ...featureCard }, index) => (
              <FeatureCard
                index={index + 1}
                total={featureCards.length}
                {...featureCard}
              >
                <Suspense fallback={<CardFallback />}>
                  <Demo />
                </Suspense>
              </FeatureCard>
            ))}
          </main>
        </div>

        <footer class="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
          {content.footer}
        </footer>
      </div>
    </div>
  );
};

export default ShowcasePage;
