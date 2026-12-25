<script lang="ts">
import ContentNode from '../ui/ContentNode.svelte';
import { getLocaleName } from 'intlayer';
import { type LocalesValues } from 'intlayer';
import { localeMap } from 'intlayer';
import { getIntlayer } from 'svelte-intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import { cn } from '../ui/cn';
import CodeBlock from '../ui/CodeBlock.svelte';
import { getVisibleLocales } from '../ui/visibleLocales';
const LINES_BEFORE_LOCALES = 2;
const toObjectKey = (locale: LocalesValues): string =>
  /^[a-z]+$/.test(locale) ? locale : `'${locale}'`;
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

  const dictionary = useIntlayer('showcase');
const { hero } = $derived($dictionary);
  const { locale: currentLocale } = useLocale();
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    localeMap(({ locale }) => locale),
    $currentLocale
  );
  const currentLineIndex =
    LINES_BEFORE_LOCALES + visibleLocales.indexOf($currentLocale);

  

</script>
<figure>
      <div class="overflow-hidden rounded-xl border border-border bg-card">
        <div class="border-b border-border px-4 py-2.5 font-mono text-xs text-neutral">
          showcase.content.ts
        </div>
        <CodeBlock code={getTitleSnippet(visibleLocales, hiddenCount)} language="typescript" class="py-4 leading-5 whitespace-pre-wrap" getLineClassName={(lineIndex) =>
            cn(
              'border-s-2 px-4 transition-colors',
              lineIndex === currentLineIndex
                ? 'border-accent bg-accent/8'
                : 'border-transparent'
            )
          } />
        <div class="flex items-center justify-between gap-4 border-t border-border px-4 py-2.5 text-xs">
          <CodeBlock inline code={"$showcase.hero.title({ framework })"} />
          <span class="text-neutral">
            <ContentNode node={hero.rendered} />{' '}
            <span class="text-foreground">
              {getLocaleName($currentLocale)}
            </span>
          </span>
        </div>
      </div>
    </figure>
