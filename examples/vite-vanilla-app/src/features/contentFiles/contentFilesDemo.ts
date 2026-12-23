import { useIntlayer } from 'vanilla-intlayer';
import { defineAction, defineRegion } from '../../components/ui/dom';
import { type HtmlValue, html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';

const MAX_MESSAGE_COUNT = 3;

/** Messages count of the ICU plural. */
let messageCount = 1;

const inboxRegion = defineRegion(
  'content-files-inbox',
  () => html`${useIntlayer('icu-messages').inbox(messageCount)}`,
  { tagName: 'span' }
);

const MESSAGE_COUNT_ACTION = defineAction('content-files:messages', (input) => {
  messageCount = Number((input as HTMLInputElement).value);
  inboxRegion.refresh();
});

/** A panel with the path of the file its content comes from. */
const filePanel = (
  title: HtmlValue,
  /** Path of the source, relative to the project */
  path: string,
  content: HtmlValue
): SafeHtml =>
  panel({
    title: html`<span
      class="flex flex-wrap items-baseline justify-between gap-2"
    >
      ${title}
      <span dir="ltr" class="font-mono text-xs text-neutral">${path}</span>
    </span>`,
    content,
  });

/** The same `useIntlayer` reads content from every kind of file. */
export const renderContentFilesDemo = (): SafeHtml => {
  const content = useIntlayer('content-files-card');
  const perLocale = useIntlayer('per-locale-demo');
  const markdownFile = useIntlayer('markdown-file-demo');
  const embeddedFile = useIntlayer('embedded-file-demo');
  const profile = useIntlayer('schema-profile');
  const icuMessages = useIntlayer('icu-messages');
  const poMessages = useIntlayer('po-messages');

  return html`<div class="grid gap-4 md:grid-cols-2">
    ${filePanel(
      content.perLocale,
      'perLocale.{en,fr,es}.content.ts',
      html`<div class="text-sm font-medium">${perLocale.title}</div>
        <p class="mt-1 text-sm text-neutral">${perLocale.description}</p>`
    )}
    ${filePanel(
      content.markdownFile,
      'guide.{en,fr,es}.content.md',
      html`<div class="mb-1 flex gap-2 text-xs text-neutral">
          <span>${String(markdownFile.metadata.title)}</span>·
          <span
            >${content.readingTime({ minutes: markdownFile.metadata.readingTime.value })}</span
          >
        </div>
        <div class="prose-content">${markdownFile}</div>`
    )}
    ${filePanel(
      content.embeddedFile,
      'files/terms.{en,fr,es}.md',
      html`<div class="prose-content">${embeddedFile.terms}</div>`
    )}
    ${filePanel(
      content.schema,
      "schema: 'profile'",
      html`<dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
        <dt class="text-neutral">name</dt>
        <dd>${profile.name}</dd>
        <dt class="text-neutral">role</dt>
        <dd>${profile.role}</dd>
        <dt class="text-neutral">${content.yearsOfExperience}</dt>
        <dd>${profile.yearsOfExperience}</dd>
      </dl>`
    )}
    ${filePanel(
      content.icu,
      'locales/icu-messages/{locale}.json',
      html`<p class="text-sm">${icuMessages.greeting({ name: 'Ada' })}</p>
        <div class="mt-2 flex items-center gap-3 text-sm">
          <label class="flex items-center gap-2 text-xs text-neutral">
            ${content.messages}
            <input
              type="range"
              min="0"
              max="${MAX_MESSAGE_COUNT}"
              value="${messageCount}"
              data-input="${MESSAGE_COUNT_ACTION}"
              class="w-20 accent-(--accent)"
            />
          </label>
          ${inboxRegion.render()}
        </div>`
    )}
    ${filePanel(
      content.po,
      'locale-po/po-messages.{locale}.po',
      html`<div class="text-sm font-medium">${poMessages.headline}</div>
        <p class="mt-1 text-sm text-neutral">${poMessages.tooling}</p>`
    )}
  </div>`;
};
