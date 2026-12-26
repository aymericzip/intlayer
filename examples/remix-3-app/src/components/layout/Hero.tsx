import {
  getLocaleName,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import { type Handle, unsafeHTML } from 'remix/component';
import { CodeBlock } from '../ui/CodeBlock';
import { cn } from '../ui/public/cn';
import { ArrowRightIcon, ArrowUpRightIcon } from '../ui/public/icons';
import { getVisibleLocales } from '../ui/visibleLocales';
import { REMIX_GUIDE_URL } from './Header';

/** Value of `{{framework}}` in the title: the name, in the accent color. */
const FRAMEWORK_NAME = '<span class="text-accent">Remix 3</span>';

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
    '  title: insert(html(t({',
    ...visibleLocales.map(
      (locale) =>
        `    ${toObjectKey(locale)}: '${useIntlayer('showcase', locale).hero.title({ framework: '{{framework}}' })}',`
    ),
    ...(hiddenCount > 0 ? [`    // + ${hiddenCount} locales`] : []),
    '  }))),',
    '}',
  ].join('\n');

/**
 * The content file that declares the hero title. It shows the first locales
 * and the current one, whose line is highlighted.
 */
const TitleSnippet = (_handle: Handle) => () => {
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
      <div class="overflow-hidden rounded-xl border border-border bg-card">
        <div
          dir="ltr"
          class="border-b border-border px-4 py-2.5 text-start font-mono text-xs text-neutral rtl:text-end"
        >
          showcase.content.ts
        </div>
        <CodeBlock
          code={getTitleSnippet(visibleLocales, hiddenCount)}
          language="typescript"
          class="py-4 leading-5 whitespace-pre-wrap"
          getLineClass={(lineIndex) =>
            cn(
              'border-s-2 px-4 transition-colors',
              lineIndex === currentLineIndex
                ? 'border-accent bg-accent/8'
                : 'border-transparent'
            )
          }
        />
        <div class="flex items-center justify-between gap-4 border-t border-border px-4 py-2.5 text-xs">
          <CodeBlock
            inline
            code="useIntlayer('showcase').hero.title({ framework })"
          />
          <span class="text-neutral">
            {hero.rendered}{' '}
            <span class="text-foreground">{getLocaleName(currentLocale)}</span>
          </span>
        </div>
      </div>
    </figure>
  );
};

/** Title of the page, its two actions, and the content file behind it. */
export const Hero = (handle: Handle<{ featureCount: number }>) => () => {
  const { hero, header } = useIntlayer('showcase');
  const { locale } = useLocale();

  return (
    <section
      id="top"
      class="grid grid-cols-1 items-center gap-12 border-b border-border px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-24"
    >
      <div>
        <p class="font-mono text-xs text-neutral">
          {hero.framework} ·{' '}
          {hero.featureCount({ count: handle.props.featureCount })}
        </p>
        <h1
          class="mt-4 max-w-2xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance sm:text-5xl"
          innerHTML={unsafeHTML(
            hero.title({ framework: FRAMEWORK_NAME }).toHTML()
          )}
        />
        <p class="mt-5 max-w-xl text-lg leading-7 text-neutral">
          {hero.description}
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a
            href="#locale"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            {hero.browse}
            <ArrowRightIcon />
          </a>
          <a
            href={getLocalizedUrl(REMIX_GUIDE_URL, locale)}
            target="_blank"
            rel="noopener"
            class="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]"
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
