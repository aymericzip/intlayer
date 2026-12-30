import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'next-intlayer';
import type { FC } from 'react';
import { ArrowRightIcon, ArrowUpRightIcon } from '../ui/icons';
import { TrackedLink } from '../ui/TrackedLink';
import { TitleSnippet } from './TitleSnippet';

/** Title of the page, its two actions, and the content file behind it. */
export const Hero: FC<{ featureCount: number }> = ({ featureCount }) => {
  const { hero, header } = useIntlayer('showcase');
  const { locale } = useLocale();

  return (
    <section
      id="top"
      className="grid grid-cols-1 items-center gap-12 border-b border-border px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-24"
    >
      <div>
        <p className="font-mono text-xs text-neutral">
          {hero.framework} · {hero.featureCount({ count: featureCount })}
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance sm:text-5xl">
          {hero.title({
            framework: <span className="text-accent">Next.js</span>,
          })}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-7 text-neutral">
          {hero.description}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <TrackedLink
            href="#locale"
            signal="features_browse_click"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {hero.browse}
            <ArrowRightIcon />
          </TrackedLink>
          <TrackedLink
            href={getLocalizedUrl(
              'https://intlayer.org/doc/environment/nextjs/15',
              locale
            )}
            target="_blank"
            rel="noopener"
            signal="documentation_click"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]"
          >
            {header.documentation}
            <ArrowUpRightIcon />
          </TrackedLink>
        </div>
      </div>

      <TitleSnippet />
    </section>
  );
};
