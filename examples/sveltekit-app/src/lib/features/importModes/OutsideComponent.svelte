<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { getIntlayer } from 'intlayer';
import { getLocaleName } from 'intlayer';
import { localeMap } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import Panel from '../../components/ui/Panel.svelte';
import { getVisibleLocales } from '../../components/ui/visibleLocales';

  const content = useIntlayer('import-modes-card');
  const { locale: currentLocale } = useLocale();
  const { visibleLocales } = getVisibleLocales(
    localeMap(({ locale }) => locale),
    $currentLocale
  );
  let loadedDescription = $state<string>();

  

</script>
<Panel title={$content.outsideTitle}>
      <p class="mb-3 text-sm text-neutral"><ContentNode node={$content.outsideDescription} /></p>
      <div class="flex flex-wrap gap-2">
        {#each visibleLocales as locale}<button type="button" onclick={async () => {
              const { description } = await getIntlayer(
                'import-mode-dynamic',
                locale
              );
              (loadedDescription = description);
            }} class="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover">
            <ContentNode node={$content.load} /> {getLocaleName(locale)}
          </button>{/each}
      </div>
      {#if loadedDescription}<p class="mt-3 rounded-lg bg-background px-4 py-3 text-sm">
          <ContentNode node={loadedDescription} />
        </p>{/if}
    </Panel>
