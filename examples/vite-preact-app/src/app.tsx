import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { MarkdownProvider } from 'preact-intlayer/markdown';
import { Suspense } from 'preact/compat';
import { Header } from './components/layout/Header';
import { Hero } from './components/layout/Hero';
import { TableOfContents } from './components/layout/TableOfContents';
import { Callout } from './components/markdown/Callout';
import { FeatureCard } from './components/ui/FeatureCard';
import { featureCards } from './features/featureCards';
import { LocaleRoutes } from './Router';

const cardIds = featureCards.map((featureCard) => featureCard.id);

/** Holds the place of a demo while its dictionaries load. */
const CardFallback: FunctionComponent = () => (
  <div className="h-48 rounded-xl border border-border bg-card" />
);

/**
 * The page is one ruled sheet, as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 */
const Page: FunctionComponent = () => {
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
            {featureCards.map(({ Demo, ...featureCard }, index) => (
              <FeatureCard
                key={featureCard.id}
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

        <footer className="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
          {footer}
        </footer>
      </div>
    </div>
  );
};

/** The page with the Markdown components of the app. */
const PageWithMarkdown: FunctionComponent = () => (
  // Components available to every Markdown node of the app (MDX)
  <MarkdownProvider components={{ Callout }}>
    <Page />
  </MarkdownProvider>
);

/** The page in its locale route. Needs a `LocationProvider` around it. */
export const App: FunctionComponent = () => (
  <LocaleRoutes page={PageWithMarkdown} />
);
