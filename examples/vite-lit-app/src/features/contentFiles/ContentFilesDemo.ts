import { html, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { customElement, state } from 'lit/decorators.js';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';

const MAX_MESSAGE_COUNT = 3;

/** A panel titled with the kind of file and the path of its source. */
const filePanel = (
  title: unknown,
  /** Path of the source, relative to the project */
  path: string,
  content: unknown
): TemplateResult =>
  panel(
    {
      title: html`<span
        class="flex flex-wrap items-baseline justify-between gap-2"
      >
        ${title}
        <span dir="ltr" class="font-mono text-xs text-neutral">${path}</span>
      </span>`,
    },
    content
  );

/** The same `useIntlayer` reads content from every kind of file. */
@customElement('content-files-demo')
export class ContentFilesDemo extends ShowcaseElement {
  private readonly content = useIntlayer('content-files-card').observe(this);

  private readonly perLocale = useIntlayer('per-locale-demo').observe(this);

  private readonly markdownFile =
    useIntlayer('markdown-file-demo').observe(this);

  private readonly embeddedFile =
    useIntlayer('embedded-file-demo').observe(this);

  private readonly profile = useIntlayer('schema-profile').observe(this);

  private readonly icuMessages = useIntlayer('icu-messages').observe(this);

  private readonly poMessages = useIntlayer('po-messages').observe(this);

  @state() private messageCount = 1;

  protected override render(): TemplateResult {
    const {
      content,
      perLocale,
      markdownFile,
      embeddedFile,
      profile,
      icuMessages,
      poMessages,
      messageCount,
    } = this;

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
            <span>${markdownFile.metadata.title}</span>·
            <span
              >${content.readingTime({
                minutes: markdownFile.metadata.readingTime.value,
              })}</span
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
                max=${MAX_MESSAGE_COUNT}
                value=${messageCount}
                .value=${String(messageCount)}
                @input=${(event: InputEvent) => {
                  this.messageCount = Number(
                    (event.target as HTMLInputElement).value
                  );
                }}
                class="w-20 accent-(--accent)"
              />
            </label>
            ${icuMessages.inbox(messageCount)}
          </div>`
      )}
      ${filePanel(
        content.po,
        'locale-po/po-messages.{locale}.po',
        html`<div class="text-sm font-medium">${poMessages.headline}</div>
          <p class="mt-1 text-sm text-neutral">${poMessages.tooling}</p>`
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'content-files-demo': ContentFilesDemo;
  }
}
