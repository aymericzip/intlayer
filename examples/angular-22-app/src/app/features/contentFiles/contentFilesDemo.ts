import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
} from '@angular/core';
import { useIntlayer } from 'angular-intlayer';
import { useTrustedHTML } from 'angular-intlayer/markdown';
import { Panel } from '../../components/ui/panel';

const MAX_MESSAGE_COUNT = 3;

/** A panel titled with the kind of file and its path in the project. */
@Component({
  selector: 'app-file-panel',
  imports: [Panel],
  template: `
    <app-panel>
      <div
        class="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-xs font-medium text-neutral"
      >
        {{ heading() }}
        <span dir="ltr" class="font-mono text-xs text-neutral">{{
          path()
        }}</span>
      </div>
      <ng-content />
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilePanel {
  readonly heading = input.required<unknown>();
  /** Path of the source, relative to the project */
  readonly path = input.required<string>();
}

/** The same `useIntlayer` reads content from every kind of file. */
@Component({
  selector: 'app-content-files-demo',
  imports: [FilePanel],
  template: `
    <app-file-panel
      [heading]="content().perLocale"
      path="perLocale.{en,fr,es}.content.ts"
    >
      <div class="text-sm font-medium">{{ perLocale().title }}</div>
      <p class="mt-1 text-sm text-neutral">{{ perLocale().description }}</p>
    </app-file-panel>

    <app-file-panel
      [heading]="content().markdownFile"
      path="guide.{en,fr,es}.content.md"
    >
      <div class="mb-1 flex gap-2 text-xs text-neutral">
        <span>{{ markdownFile().metadata.title }}</span
        >·
        <span>
          {{
            content().readingTime({
              minutes: markdownFile().metadata.readingTime.value,
            })
          }}
        </span>
      </div>
      <div class="prose-content" [innerHTML]="renderHTML(markdownFile())"></div>
    </app-file-panel>

    <app-file-panel
      [heading]="content().embeddedFile"
      path="files/terms.{en,fr,es}.md"
    >
      <div
        class="prose-content"
        [innerHTML]="renderHTML(embeddedFile().terms)"
      ></div>
    </app-file-panel>

    <app-file-panel [heading]="content().schema" path="schema: 'profile'">
      <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
        <dt class="text-neutral">name</dt>
        <dd>{{ profile().name }}</dd>
        <dt class="text-neutral">role</dt>
        <dd>{{ profile().role }}</dd>
        <dt class="text-neutral">{{ content().yearsOfExperience }}</dt>
        <dd>{{ profile().yearsOfExperience }}</dd>
      </dl>
    </app-file-panel>

    <app-file-panel
      [heading]="content().icu"
      path="locales/icu-messages/{locale}.json"
    >
      <p class="text-sm">{{ icuMessages().greeting({ name: 'Ada' }) }}</p>
      <div class="mt-2 flex items-center gap-3 text-sm">
        <label class="flex items-center gap-2 text-xs text-neutral">
          {{ content().messages }}
          <input
            type="range"
            min="0"
            [max]="maxMessageCount"
            [value]="messageCount()"
            (input)="updateMessageCount($event)"
            class="w-20 accent-(--accent)"
          />
        </label>
        {{ icuMessages().inbox(messageCount()) }}
      </div>
    </app-file-panel>

    <app-file-panel
      [heading]="content().po"
      path="locale-po/po-messages.{locale}.po"
    >
      <div class="text-sm font-medium">{{ poMessages().headline }}</div>
      <p class="mt-1 text-sm text-neutral">{{ poMessages().tooling }}</p>
    </app-file-panel>
  `,
  host: { class: 'grid gap-4 md:grid-cols-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentFilesDemo {
  protected readonly content = useIntlayer('content-files-card');
  protected readonly perLocale = useIntlayer('per-locale-demo');
  protected readonly markdownFile = useIntlayer('markdown-file-demo');
  protected readonly embeddedFile = useIntlayer('embedded-file-demo');
  /** Renders the Markdown nodes of our dictionaries with their components. */
  protected readonly renderHTML = useTrustedHTML();
  protected readonly profile = useIntlayer('schema-profile');
  protected readonly icuMessages = useIntlayer('icu-messages');
  protected readonly poMessages = useIntlayer('po-messages');

  protected readonly maxMessageCount = MAX_MESSAGE_COUNT;
  protected readonly messageCount = signal(1);

  protected updateMessageCount = (event: Event) =>
    this.messageCount.set(Number((event.target as HTMLInputElement).value));
}
