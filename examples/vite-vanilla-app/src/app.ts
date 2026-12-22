import { useIntlayer } from 'vanilla-intlayer';
import { header } from './components/layout/header';
import { hero } from './components/layout/hero';
import { tableOfContents } from './components/layout/tableOfContents';
import { featureCard } from './components/ui/featureCard';
import { html, type SafeHtml } from './components/ui/html';
import { featureCards } from './features/featureCards';

/** Ids of the cards, in the order of the page. */
export const cardIds = featureCards.map(({ id }) => id);

/**
 * The page, rendered by the build for each locale and by the browser after a
 * locale switch. It is one ruled sheet, as on intlayer.org: the content sits
 * between two vertical hairlines and every section is closed by a horizontal
 * one.
 */
export const renderPage = (): SafeHtml => {
  const { footer } = useIntlayer('showcase');

  return html`<div class="min-h-screen">
    ${header()}

    <div class="mx-auto max-w-7xl border-border min-[80rem]:border-x">
      ${hero(featureCards.length)}

      <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside class="hidden border-e border-border lg:block">
          <div class="sticky top-14 p-4">${tableOfContents(cardIds)}</div>
        </aside>

        <main class="min-w-0">
          ${featureCards.map(({ id, docsPath, sources, renderDemo }, index) =>
            featureCard({
              id,
              index: index + 1,
              total: featureCards.length,
              docsPath,
              sources,
              demo: renderDemo(),
            })
          )}
        </main>
      </div>

      <footer class="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
        ${footer}
      </footer>
    </div>
  </div>`;
};

/** Runs the browser part of every card, after each render of the page. */
export const mountPage = (): void => {
  for (const { mountDemo } of featureCards) mountDemo?.();
};
