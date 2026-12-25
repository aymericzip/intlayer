import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { IntlayerNodeComponent, useIntlayer } from 'angular-intlayer';
import { useDate } from 'angular-intlayer/format';
import { CodeBlock } from '../../components/ui/codeBlock';
import { Panel } from '../../components/ui/panel';

/** Detail page: one item of the collection, by its id. */
@Component({
  selector: 'app-changelog-entry',
  imports: [CodeBlock, IntlayerNodeComponent],
  template: `
    @if (entry(); as entry) {
      <article>
        <pre
          appCodeBlock
          [code]="snippet()"
          class="mb-3 wrap-break-word whitespace-pre-wrap"
        ></pre>
        <h3 class="text-lg font-medium">
          <intlayer-node [node]="entry.title" />
        </h3>
        <p class="mt-1 text-sm text-neutral">
          <intlayer-node [node]="entry.summary" />
        </p>
        <div class="prose-content mt-3 border-t border-border pt-3">
          <intlayer-node [node]="entry.body" />
        </div>
      </article>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangelogEntry {
  readonly itemId = input.required<string>();

  // A function selector: the item follows the `itemId` input
  protected readonly entry = useIntlayer('changelog', () => ({
    item: this.itemId(),
  }));
  protected readonly snippet = computed(
    () => `useIntlayer('changelog', () => ({ item: '${this.itemId()}' }))`
  );
}

/** Metadata list, one item, and the whole collection. */
@Component({
  selector: 'app-collections-demo',
  imports: [ChangelogEntry, CodeBlock, IntlayerNodeComponent, Panel],
  template: `
    <div class="flex flex-col gap-4">
      <app-panel [heading]="content().metadataTitle">
        <p class="mb-2 text-sm text-neutral">
          <intlayer-node [node]="content().metadataDescription" />
        </p>
        <pre
          appCodeBlock
          code="useIntlayer('changelog', { metadataOnly: true })"
          class="mb-3 wrap-break-word whitespace-pre-wrap"
        ></pre>
        <ol class="relative space-y-1 border-s border-border ps-4">
          @for (entry of entries(); track entry.id) {
            <li>
              <button
                type="button"
                (click)="selectedId.set(entry.id)"
                class="w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors"
                [class]="
                  entry.id === currentId()
                    ? 'bg-card-hover'
                    : 'hover:bg-card-hover/60'
                "
              >
                <span
                  aria-hidden="true"
                  class="absolute -inset-s-1.25 mt-1.5 size-2.5 rounded-full border-2 border-card"
                  [class]="entry.id === currentId() ? 'bg-accent' : 'bg-border'"
                ></span>
                <span class="font-mono text-sm font-medium"
                  >v{{ entry.version }}</span
                >
                <span class="text-xs text-neutral">
                  {{
                    formatDate()(entry.date, {
                      dateStyle: 'medium',
                      timeZone: 'UTC',
                    })
                  }}
                </span>
                <span class="mt-1 flex gap-1">
                  @for (tag of entry.tags; track tag) {
                    <span
                      class="rounded-md border border-border px-1.5 text-xs text-neutral"
                    >
                      {{ tag }}
                    </span>
                  }
                </span>
              </button>
            </li>
          }
        </ol>
      </app-panel>

      <app-panel [heading]="content().allTitle">
        <p class="mb-2 text-sm text-neutral">
          <intlayer-node
            [node]="content().allDescription({ count: allEntries().length })"
          />
        </p>
        <ul class="list-disc space-y-1 ps-5 text-sm">
          @for (entry of allEntries(); track entry.title.value) {
            <li><intlayer-node [node]="entry.title" /></li>
          }
        </ul>
      </app-panel>
    </div>

    <app-panel [heading]="content().itemTitle">
      <app-changelog-entry [itemId]="currentId()" />
    </app-panel>
  `,
  host: {
    class: 'grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionsDemo {
  protected readonly content = useIntlayer('collections-card');
  protected readonly formatDate = useDate();
  // List page: the metadata of each item, without its content
  private readonly metadataEntries = useIntlayer('changelog', {
    metadataOnly: true,
  });
  // The whole collection: an array of items
  protected readonly allEntries = useIntlayer('changelog');

  protected readonly entries = computed(() =>
    [...this.metadataEntries()].sort((entryA, entryB) =>
      entryB.date.localeCompare(entryA.date)
    )
  );
  protected readonly selectedId = signal<string | undefined>(undefined);
  /** The newest item until another one is picked. */
  protected readonly currentId = computed(
    () => this.selectedId() ?? this.entries()[0]?.id ?? 'v3-0'
  );
}
