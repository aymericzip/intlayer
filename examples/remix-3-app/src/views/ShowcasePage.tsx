import { useIntlayer } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { Header } from '../components/layout/Header';
import { Hero } from '../components/layout/Hero';
import type { CanonicalLocation } from '../components/layout/localeSwitch';
import { TableOfContents } from '../components/layout/public/TableOfContents';
import { FeatureCard } from '../components/ui/FeatureCard';
import { featureCards } from '../features/featureCards';
import { Document, type ScriptEntry } from './Document';
import { ShowcaseHead } from './ShowcaseHead';

type ShowcasePageProps = {
  canonicalLocation: CanonicalLocation;
  scriptEntry: ScriptEntry;
};

/**
 * The page is one ruled sheet, as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 */
export const ShowcasePage = (handle: Handle<ShowcasePageProps>) => () => {
  const { cards, footer, tableOfContents } = useIntlayer('showcase');

  return (
    <Document head={<ShowcaseHead />} scriptEntry={handle.props.scriptEntry}>
      <div class="min-h-screen">
        <Header canonicalLocation={handle.props.canonicalLocation} />

        <div class="mx-auto max-w-7xl border-border min-[80rem]:border-x">
          <Hero featureCount={featureCards.length} />

          <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
            <aside class="hidden border-e border-border lg:block">
              <div class="sticky top-14 p-4">
                <TableOfContents
                  label={tableOfContents}
                  items={featureCards.map(({ id }) => ({
                    id,
                    title: cards[id].title,
                  }))}
                />
              </div>
            </aside>

            <main class="min-w-0">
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

          <footer class="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
            {footer}
          </footer>
        </div>
      </div>
    </Document>
  );
};
