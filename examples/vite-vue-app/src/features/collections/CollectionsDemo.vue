<script setup lang="ts">
/** Metadata list, one item, and the whole collection. */
import { computed, ref, unref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { useDate } from 'vue-intlayer/format';
import { cn } from '../../components/ui/cn';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Panel from '../../components/ui/Panel.vue';
import ChangelogEntry from './ChangelogEntry.vue';

const content = useIntlayer('collections-card');
const formatDate = useDate();
// List page: the metadata of each item, without its content
const changelogMetadata = useIntlayer('changelog', { metadataOnly: true });
const entries = computed(() =>
  [...unref(changelogMetadata)].sort((entryA, entryB) =>
    entryB.date.localeCompare(entryA.date)
  )
);
// The whole collection: an array of items
const allEntries = useIntlayer('changelog');
const selectedId = ref(entries.value[0]?.id ?? 'v3-0');

/**
 * Release date of an entry, in the current locale. Formatted in UTC: the
 * build machine and the browser can be in time zones a day apart.
 */
const formatEntryDate = (entryDate: string): string =>
  formatDate.value(entryDate, { dateStyle: 'medium', timeZone: 'UTC' });
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <div class="flex flex-col gap-4">
      <Panel :title="content.metadataTitle">
        <p class="mb-2 text-sm text-neutral">
          <content.metadataDescription />
        </p>
        <CodeBlock
          code="useIntlayer('changelog', { metadataOnly: true })"
          class="mb-3 wrap-break-word whitespace-pre-wrap"
        />
        <ol class="relative space-y-1 border-s border-border ps-4">
          <li v-for="entry in entries" :key="entry.id">
            <button
              type="button"
              :class="
                cn(
                  'w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors',
                  entry.id === selectedId
                    ? 'bg-card-hover'
                    : 'hover:bg-card-hover/60'
                )
              "
              @click="selectedId = entry.id"
            >
              <span
                aria-hidden="true"
                :class="
                  cn(
                    'absolute -inset-s-1.25 mt-1.5 size-2.5 rounded-full border-2 border-card',
                    entry.id === selectedId ? 'bg-accent' : 'bg-border'
                  )
                "
              />
              <span class="font-mono text-sm font-medium"
                >v{{ entry.version }}</span
              >{{ ' '
              }}<span class="text-xs text-neutral">{{
                formatEntryDate(entry.date)
              }}</span>
              <span class="mt-1 flex gap-1">
                <span
                  v-for="tag in entry.tags"
                  :key="tag"
                  class="rounded-md border border-border px-1.5 text-xs text-neutral"
                >
                  {{ tag }}
                </span>
              </span>
            </button>
          </li>
        </ol>
      </Panel>

      <Panel :title="content.allTitle">
        <p class="mb-2 text-sm text-neutral">
          <component
            :is="content.allDescription({ count: allEntries.length })"
          />
        </p>
        <ul class="list-disc space-y-1 ps-5 text-sm">
          <li v-for="entry in allEntries" :key="String(entry.title)">
            <component :is="entry.title" />
          </li>
        </ul>
      </Panel>
    </div>

    <Panel :title="content.itemTitle">
      <ChangelogEntry :item-id="selectedId" />
    </Panel>
  </div>
</template>
