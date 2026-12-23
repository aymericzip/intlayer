'use client';

import { getLocaleName, type LocalesValues, localeMap } from 'intlayer';
import { getIntlayer, useIntlayer, useLocale } from 'next-intlayer';
import type { FC } from 'react';
import { cn } from '../ui/cn';
import { CodeBlock } from '../ui/CodeBlock';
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
export const TitleSnippet: FC = () => {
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
