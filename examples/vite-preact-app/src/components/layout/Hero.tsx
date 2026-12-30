import {
  getLocaleName,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import type { FunctionComponent } from 'preact';
import { getIntlayer, useIntlayer, useLocale } from 'preact-intlayer';
import { useTracker } from 'preact-intlayer/analytics';
import { cn } from '../ui/cn';
import { CodeBlock } from '../ui/CodeBlock';
import { ArrowRightIcon, ArrowUpRightIcon } from '../ui/icons';
import { getVisibleLocales } from '../ui/visibleLocales';

/** Lines before the first locale in the snippet. */
const LINES_BEFORE_LOCALES = 2;

/** `en` stays bare, `'en-GB'` needs quotes to be a valid object key. */
const toObjectKey = (locale: LocalesValues): string =>
  /^[a-z]+$/.test(locale) ? locale : `'${locale}'`;

/** The content file of the title, with the value of the visible locales. */
const getTitleSnippet = (
  visibleLocales: LocalesValues[],
  hiddenCount: number
): string =>
  [
    'hero: {',
    '  title: insert(t({',
    ...visibleLocales.map(
      (locale) =>
        `    ${toObjectKey(locale)}: '${getIntlayer('showcase', locale).hero.title({ framework: '{{framework}}' })}',`
    ),
    ...(hiddenCount > 0 ? [`    // + ${hiddenCount} locales`] : []),
    '  })),',
    '}',
  ].join('\n');

/**
 * The content file that declares the hero title. It shows the first locales
 * and the current one, whose line lights up when the language changes.
 */
const TitleSnippet: FunctionComponent = () => {
  const { hero } = useIntlayer('showcase');
  const { locale: currentLocale } = useLocale();
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    localeMap(({ locale }) => locale),
    currentLocale
  );
  const currentLineIndex =
    LINES_BEFORE_LOCALES + visibleLocales.indexOf(currentLocale);

  return (
    <figure>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border px-4 py-2.5 font-mono text-xs text-neutral">
          showcase.content.ts
        </div>
        <CodeBlock
          code={getTitleSnippet(visibleLocales, hiddenCount)}
          language="typescript"
          className="py-4 leading-5 whitespace-pre-wrap"
          getLineClassName={(lineIndex) =>
            cn(
              'border-s-2 px-4 transition-colors',
              lineIndex === currentLineIndex
                ? 'border-accent bg-accent/8'
                : 'border-transparent'
            )
          }
        />
        <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-2.5 text-xs">
          <CodeBlock
            inline
            code="useIntlayer('showcase').hero.title({ framework })"
          />
          <span className="text-neutral">
            {hero.rendered}{' '}
            <span className="text-foreground">
              {getLocaleName(currentLocale)}
            </span>
          </span>
        </div>
      </div>
    </figure>
  );
};

/** Title of the page, its two actions, and the content file behind it. */
export const Hero: FunctionComponent<{ featureCount: number }> = ({
  featureCount,
}) => {
  const { hero, header } = useIntlayer('showcase');
  const { locale } = useLocale();
  const { track } = useTracker();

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
            framework: <span className="text-accent">Preact</span>,
          })}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-7 text-neutral">
          {hero.description}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#locale"
            onClick={() => track('features_browse_click')}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {hero.browse}
            <ArrowRightIcon />
          </a>
          <a
            href={getLocalizedUrl(
              'https://intlayer.org/doc/environment/vite-and-preact',
              locale
            )}
            target="_blank"
            rel="noopener"
            onClick={() => track('documentation_click')}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]"
          >
            {header.documentation}
            <ArrowUpRightIcon />
          </a>
        </div>
      </div>

      <TitleSnippet />
    </section>
  );
};
