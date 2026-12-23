import { html, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { useDate } from 'lit-intlayer/format';
import { customElement, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import '../../components/ui/CodeBlock';
import { cn } from '../../components/ui/cn';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';

type ChangelogItem = ReturnType<typeof useChangelogItem>;

/** Detail page read: one item of the collection, by its id. */
const useChangelogItem = (itemId: string) =>
  useIntlayer('changelog', { item: itemId });

const SNIPPET_CLASS_NAME = 'mb-3 block wrap-break-word whitespace-pre-wrap';

/** Metadata list, one item, and the whole collection. */
@customElement('collections-demo')
export class CollectionsDemo extends ShowcaseElement {
  private readonly content = useIntlayer('collections-card').observe(this);

  // List page: the metadata of each item, without its content
  private readonly entries = useIntlayer('changelog', {
    metadataOnly: true,
  }).observe(this);

  // The whole collection: an array of items
  private readonly allEntries = useIntlayer('changelog').observe(this);

  private readonly formatDate = useDate(this);

  /** One proxy per item: its selector is set when it is created. */
  private readonly items = new Map<string, ChangelogItem>();

  @state() private selectedId?: string;

  private getItem(itemId: string): ChangelogItem {
    let item = this.items.get(itemId);

    if (!item) {
      item = useChangelogItem(itemId).observe(this);
      this.items.set(itemId, item);
    }

    return item;
  }

  private renderEntry(itemId: string): TemplateResult {
    const entry = this.getItem(itemId);

    return html`<article>
      <code-block
        .code=${`useIntlayer('changelog', { item: '${itemId}' })`}
        blockClass=${SNIPPET_CLASS_NAME}
      ></code-block>
      <h3 class="text-lg font-medium">${entry.title}</h3>
      <p class="mt-1 text-sm text-neutral">${entry.summary}</p>
      <div class="prose-content mt-3 border-t border-border pt-3">
        ${entry.body}
      </div>
    </article>`;
  }

  protected override render(): TemplateResult {
    const { content } = this;
    const entries = Array.from(this.entries).sort((entryA, entryB) =>
      entryB.date.localeCompare(entryA.date)
    );
    const allEntries = Array.from(this.allEntries);
    const selectedId = this.selectedId ?? entries[0]?.id ?? 'v3-0';

    return html`<div
      class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <div class="flex flex-col gap-4">
        ${panel(
          { title: content.metadataTitle },
          html`<p class="mb-2 text-sm text-neutral">
              ${content.metadataDescription}
            </p>
            <code-block
              .code=${"useIntlayer('changelog', { metadataOnly: true })"}
              blockClass=${SNIPPET_CLASS_NAME}
            ></code-block>
            <ol class="relative space-y-1 border-s border-border ps-4">
              ${repeat(
                entries,
                (entry) => entry.id,
                (entry) =>
                  html`<li>
                    <button
                      type="button"
                      @click=${() => {
                        this.selectedId = entry.id;
                      }}
                      class=${cn(
                        'w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors',
                        entry.id === selectedId
                          ? 'bg-card-hover'
                          : 'hover:bg-card-hover/60'
                      )}
                    >
                      <span
                        aria-hidden="true"
                        class=${cn(
                          'absolute -inset-s-1.25 mt-1.5 size-2.5 rounded-full border-2 border-card',
                          entry.id === selectedId ? 'bg-accent' : 'bg-border'
                        )}
                      ></span>
                      <span dir="ltr" class="font-mono text-sm font-medium"
                        >v${entry.version}</span
                      >
                      <span class="text-xs text-neutral"
                        >${this.formatDate.value(entry.date, {
                          dateStyle: 'medium',
                          timeZone: 'UTC',
                        })}</span
                      >
                      <span class="mt-1 flex gap-1">
                        ${entry.tags.map(
                          (tag) =>
                            html`<span
                              class="rounded-md border border-border px-1.5 text-xs text-neutral"
                              >${tag}</span
                            >`
                        )}
                      </span>
                    </button>
                  </li>`
              )}
            </ol>`
        )}
        ${panel(
          { title: content.allTitle },
          html`<p class="mb-2 text-sm text-neutral">
              ${content.allDescription({ count: allEntries.length })}
            </p>
            <ul class="list-disc space-y-1 ps-5 text-sm">
              ${allEntries.map((entry) => html`<li>${entry.title}</li>`)}
            </ul>`
        )}
      </div>

      ${panel({ title: content.itemTitle }, this.renderEntry(selectedId))}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'collections-demo': CollectionsDemo;
  }
}
