import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  isDevMode,
  signal,
} from '@angular/core';
import {
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import {
  getIntlayer,
  getLocaleName,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { InlineCode } from '../../components/ui/codeBlock';
import { Notice } from '../../components/ui/notice';
import { Panel } from '../../components/ui/panel';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import {
  injectDictionaryRequests,
  type RequestMatcher,
} from './dictionaryRequests';

const REQUEST_MATCHERS: Record<
  'import-mode-static' | 'import-mode-dynamic' | 'import-mode-fetch',
  RequestMatcher
> = {
  'import-mode-static': (path) => path.includes('import-mode-static'),
  'import-mode-dynamic': (path) => path.includes('import-mode-dynamic'),
  'import-mode-fetch': (path) => path.includes('import-mode-fetch'),
};

type ModeDictionaryKey = keyof typeof REQUEST_MATCHERS;

/** One import mode: its content, and the requests that loaded it. */
@Component({
  selector: 'app-mode-panel',
  imports: [InlineCode, IntlayerNodeComponent, Panel],
  template: `
    <app-panel>
      <div class="mb-3 text-xs font-medium text-neutral">
        <code appInlineCode [code]="'importMode: \\'' + mode() + '\\''"></code>
      </div>
      <ng-content />
      <div class="mt-4 border-t border-border pt-3">
        <div class="mb-1.5 text-xs text-neutral">
          <intlayer-node [node]="content().requests" />
        </div>
        @if (requestPaths().length === 0) {
          <div class="text-xs text-neutral">
            <intlayer-node [node]="content().noRequest" />
          </div>
        } @else {
          <ul class="space-y-1 font-mono text-xs">
            @for (path of requestPaths(); track path) {
              <li class="wrap-break-word">GET {{ path }}</li>
            }
          </ul>
        }
      </div>
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModePanel {
  readonly mode = input.required<string>();
  readonly dictionaryKey = input.required<ModeDictionaryKey>();

  protected readonly content = useIntlayer('import-modes-card');
  protected readonly requestPaths = injectDictionaryRequests((path) =>
    REQUEST_MATCHERS[this.dictionaryKey()](path)
  );
}

/** Loads a dictionary from an event handler, for any locale. */
@Component({
  selector: 'app-outside-component',
  imports: [IntlayerNodeComponent, Panel],
  template: `
    <app-panel [heading]="content().outsideTitle">
      <p class="mb-3 text-sm text-neutral">
        <intlayer-node [node]="content().outsideDescription" />
      </p>
      <div class="flex flex-wrap gap-2">
        @for (locale of visibleLocales(); track locale) {
          <button
            type="button"
            (click)="loadDescription(locale)"
            class="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover"
          >
            <intlayer-node [node]="content().load" />
            {{ getLocaleName(locale) }}
          </button>
        }
      </div>
      @if (loadedDescription(); as loadedDescription) {
        <p class="mt-3 rounded-lg bg-background px-4 py-3 text-sm">
          <intlayer-node [node]="loadedDescription" />
        </p>
      }
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OutsideComponent {
  protected readonly content = useIntlayer('import-modes-card');
  private readonly locale = useLocale().locale;

  protected readonly getLocaleName = getLocaleName;
  protected readonly loadedDescription = signal<string | undefined>(undefined);
  protected readonly visibleLocales = computed(
    () =>
      getVisibleLocales(
        localeMap(({ locale }) => locale),
        this.locale()
      ).visibleLocales
  );

  protected loadDescription = async (locale: LocalesValues) => {
    const { description } = await getIntlayer('import-mode-dynamic', locale);

    this.loadedDescription.set(description);
  };
}

/**
 * The three import modes side by side, with the requests each one makes.
 * `useIntlayer` is the same call in every mode: only the build differs.
 */
@Component({
  selector: 'app-import-modes-demo',
  imports: [IntlayerNodeComponent, ModePanel, Notice, OutsideComponent],
  template: `
    @if (isDevMode) {
      <app-notice tone="warning"
        ><intlayer-node [node]="content().devNotice"
      /></app-notice>
    }
    <div class="grid gap-4 lg:grid-cols-3">
      <app-mode-panel mode="static" dictionaryKey="import-mode-static">
        <p class="text-sm">
          <intlayer-node [node]="staticContent().description" />
        </p>
      </app-mode-panel>
      <app-mode-panel mode="dynamic" dictionaryKey="import-mode-dynamic">
        <p class="text-sm">
          <intlayer-node [node]="dynamicContent().description" />
        </p>
      </app-mode-panel>
      <app-mode-panel mode="fetch" dictionaryKey="import-mode-fetch">
        <p class="text-sm">
          <intlayer-node [node]="fetchContent().description" />
        </p>
      </app-mode-panel>
    </div>
    <app-outside-component />
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImportModesDemo {
  protected readonly content = useIntlayer('import-modes-card');
  protected readonly staticContent = useIntlayer('import-mode-static');
  protected readonly dynamicContent = useIntlayer('import-mode-dynamic');
  protected readonly fetchContent = useIntlayer('import-mode-fetch');
  protected readonly isDevMode = isDevMode();
}
