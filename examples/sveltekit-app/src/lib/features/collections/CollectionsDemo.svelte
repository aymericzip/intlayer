<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import { useDate } from 'svelte-intlayer/format';
import { cn } from '../../components/ui/cn';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import ChangelogEntry from './ChangelogEntry.svelte';

  const content = useIntlayer('collections-card');
  const formatDate = useDate();
  // List page: the metadata of each item, without its content
  const metadata=useIntlayer('changelog',{metadataOnly:true}); const entries=$derived([...$metadata].sort(
    (entryA, entryB) => entryB.date.localeCompare(entryA.date)
  ));
  // The whole collection: an array of items
  const allEntries = useIntlayer('changelog');
  let selectedId = $state('v3-0');

  

</script>
<div class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div class="flex flex-col gap-4">
        <Panel title={$content.metadataTitle}>
          <p class="mb-2 text-sm text-neutral"><ContentNode node={$content.metadataDescription} /></p>
          <CodeBlock code={"useIntlayer('changelog', { metadataOnly: true })"} class="mb-3 wrap-break-word whitespace-pre-wrap" />
          <ol class="relative space-y-1 border-s border-border ps-4">
            {#each entries as entry}<li>
                <button type="button" onclick={() => (selectedId = entry.id)} class={cn(
                    'w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors',
                    entry.id === selectedId
                      ? 'bg-card-hover'
                      : 'hover:bg-card-hover/60'
                  )}>
                  <span aria-hidden="true" class={cn(
                      'absolute -start-[5px] mt-1.5 size-2.5 rounded-full border-2 border-card',
                      entry.id === selectedId ? 'bg-accent' : 'bg-border'
                    )}></span>
                  <span class="font-mono text-sm font-medium">
                    v{entry.version}
                  </span>{' '}
                  <span class="text-xs text-neutral">
                    {$formatDate(entry.date, { dateStyle: 'medium', timeZone: 'UTC' })}
                  </span>
                  <span class="mt-1 flex gap-1">
                    {#each entry.tags as tag}<span class="rounded-md border border-border px-1.5 text-xs text-neutral">
                        {tag}
                      </span>{/each}
                  </span>
                </button>
              </li>{/each}
          </ol>
        </Panel>

        <Panel title={$content.allTitle}>
          <p class="mb-2 text-sm text-neutral">
            <ContentNode node={$content.allDescription({ count: $allEntries.length })} />
          </p>
          <ul class="list-disc space-y-1 ps-5 text-sm">
            {#each $allEntries as entry}<li><ContentNode node={entry.title} /></li>{/each}
          </ul>
        </Panel>
      </div>

      <Panel title={$content.itemTitle}>
        {#key selectedId}<ChangelogEntry itemId={selectedId} />{/key}
      </Panel>
    </div>
