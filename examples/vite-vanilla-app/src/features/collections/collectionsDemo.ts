import { useIntlayer } from 'vanilla-intlayer';
import { useDate } from 'vanilla-intlayer/format';
import { codeBlock } from '../../components/ui/codeBlock';
import { defineAction, defineRegion } from '../../components/ui/dom';
import { cn, html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';

const codeClassName = 'mb-3 wrap-break-word whitespace-pre-wrap';

/** List page: the metadata of each item, without its content, newest first. */
const getEntries = () =>
  [...useIntlayer('changelog', { metadataOnly: true })].sort((entryA, entryB) =>
    entryB.date.localeCompare(entryA.date)
  );

/** Item open in the detail panel; the newest one until a click. */
let selectedId: string | undefined;

const getSelectedId = (): string => selectedId ?? getEntries()[0]?.id ?? 'v3-0';

/** Detail page: one item of the collection, by its id. */
const entryRegion = defineRegion('collections-entry', () => {
  const itemId = getSelectedId();
  const entry = useIntlayer('changelog', { item: itemId });

  return html`<article>
    ${codeBlock({
      code: `useIntlayer('changelog', { item: '${itemId}' })`,
      className: codeClassName,
    })}
    <h3 class="text-lg font-medium">${entry.title}</h3>
    <p class="mt-1 text-sm text-neutral">${entry.summary}</p>
    <div class="prose-content mt-3 border-t border-border pt-3">
      ${entry.body}
    </div>
  </article>`;
});

/** The timeline of the list page; the selected item is highlighted. */
const timelineRegion = defineRegion('collections-timeline', () => {
  const formatDate = useDate();
  const currentId = getSelectedId();

  return html`<ol class="relative space-y-1 border-s border-border ps-4">
    ${getEntries().map(
      (entry) =>
        html`<li>
          <button
            type="button"
            data-click="${SELECT_ACTION}"
            data-item="${entry.id}"
            aria-pressed="${entry.id === currentId}"
            class="${cn(
              'w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors',
              entry.id === currentId
                ? 'bg-card-hover'
                : 'hover:bg-card-hover/60'
            )}"
          >
            <span
              aria-hidden="true"
              class="${cn(
                'absolute -inset-s-1.25 mt-1.5 size-2.5 rounded-full border-2 border-card',
                entry.id === currentId ? 'bg-accent' : 'bg-border'
              )}"
            ></span>
            <span class="font-mono text-sm font-medium">v${entry.version}</span>
            <span class="text-xs text-neutral"
              >${formatDate(entry.date, { dateStyle: 'medium', timeZone: 'UTC' })}</span
            >
            <span class="mt-1 flex gap-1"
              >${entry.tags.map(
                (tag) =>
                  html`<span
                    class="rounded-md border border-border px-1.5 text-xs text-neutral"
                    >${tag}</span
                  >`
              )}</span
            >
          </button>
        </li>`
    )}
  </ol>`;
});

// Declared after the regions that reference it in their render
const SELECT_ACTION = defineAction('collections:select', (button) => {
  selectedId = button.dataset.item;
  timelineRegion.refresh();
  entryRegion.refresh();
});

/** Metadata list, one item, and the whole collection. */
export const renderCollectionsDemo = (): SafeHtml => {
  const content = useIntlayer('collections-card');
  // The whole collection: an array of items
  const allEntries = useIntlayer('changelog');

  return html`<div
    class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
  >
    <div class="flex flex-col gap-4">
      ${panel({
        title: content.metadataTitle,
        content: html`<p class="mb-2 text-sm text-neutral">
            ${content.metadataDescription}
          </p>
          ${codeBlock({
            code: "useIntlayer('changelog', { metadataOnly: true })",
            className: codeClassName,
          })}
          ${timelineRegion.render()}`,
      })}
      ${panel({
        title: content.allTitle,
        content: html`<p class="mb-2 text-sm text-neutral">
            ${content.allDescription({ count: allEntries.length })}
          </p>
          <ul class="list-disc space-y-1 ps-5 text-sm">
            ${allEntries.map((entry) => html`<li>${entry.title}</li>`)}
          </ul>`,
      })}
    </div>

    ${panel({ title: content.itemTitle, content: entryRegion.render() })}
  </div>`;
};
