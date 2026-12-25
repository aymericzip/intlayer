<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { getHTMLTextDir } from 'intlayer';
import { getLocaleLang } from 'intlayer';
import { getLocaleName } from 'intlayer';
import { getMultilingualUrls } from 'intlayer';
import { localeMap } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { getLocaleFromStorageClient } from 'intlayer';
import { useLocaleSwitch } from '../../components/layout/useLocaleSwitch';
import { cn } from '../../components/ui/cn';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import Fact from './Fact.svelte';

  const content = useIntlayer('locale-card');
  const { locale, setLocale } = useLocaleSwitch();
  
  let storedLocale = $state<ReturnType<typeof getLocaleFromStorageClient>>();
  $effect(() => {
    if ($locale) storedLocale = getLocaleFromStorageClient();
  });
  // Path of the page without its locale prefix: the alternates are built from it
  const multilingualUrls = getMultilingualUrls('/');
  const { visibleLocales, hiddenCount } = $derived(getVisibleLocales(
    localeMap(({ locale: urlLocale }) => urlLocale),
    $locale
  ));

  

</script>
<div class="grid gap-4 lg:grid-cols-2">
      <Panel title={$content.currentLocaleTitle}>
        <dl>
          <Fact label={$content.facts.locale}>{$locale}</Fact>
          <Fact label={$content.facts.ownName}>{getLocaleName($locale)}</Fact>
          <Fact label={$content.facts.htmlLang}>{getLocaleLang($locale)}</Fact>
          <Fact label={$content.facts.direction}>
            {getHTMLTextDir($locale)}
          </Fact>
          <Fact label={$content.facts.stored}>
            <ContentNode node={storedLocale ?? $content.nothingStored} />
          </Fact>
        </dl>
      </Panel>

      <div class="grid gap-4">
        <Panel title={$content.switchTitle}>
          <p class="mb-3 text-sm text-neutral"><ContentNode node={$content.switchDescription} /></p>
          
          <div class="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
            {#each visibleLocales as optionLocale}<button type="button" lang={optionLocale} onclick={() => setLocale(optionLocale)} class={cn(
                  'cursor-pointer rounded-lg border px-3 py-2 text-start transition-colors',
                  optionLocale === $locale
                    ? 'border-accent bg-accent/10'
                    : 'border-border hover:bg-card-hover'
                )}>
                <span class="block font-mono text-xs text-neutral">
                  {optionLocale}
                </span>
                <span class="block truncate text-sm">
                  {getLocaleName(optionLocale)}
                </span>
              </button>{/each}
          </div>
        </Panel>

        <Panel title={$content.urlsTitle}>
          <p class="mb-3 text-sm text-neutral"><ContentNode node={$content.urlsDescription} /></p>
          <CodeBlock language="html" code={[
              ...visibleLocales.map(
                (urlLocale) =>
                  `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
              ),
              ...(hiddenCount > 0 ? [`<!-- + ${hiddenCount} locales -->`] : []),
            ].join('\n')} class="leading-6 wrap-break-word whitespace-pre-wrap" />
        </Panel>
      </div>
    </div>
