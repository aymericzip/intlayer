import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideTranslateService } from '@intlayer/ngx-translate';
import { IntlayerNodeComponent, useIntlayer } from 'angular-intlayer';
import { CodeBlock, InlineCode } from '../../components/ui/codeBlock';
import { Notice } from '../../components/ui/notice';
import { Panel } from '../../components/ui/panel';
import {
  type SegmentedOption,
  SegmentedControl,
} from '../../components/ui/segmentedControl';
import { NgxTranslateDemo } from './ngxTranslateDemo';

const ADAPTERS = ['ngxTranslate'] as const;

type Adapter = (typeof ADAPTERS)[number];

type AdapterSetup = {
  /** Name of the original library, shown in the switch. */
  library: string;
  /** Import of the original library, as written in an app. */
  importCode: string;
  /** Build setup of an app that keeps that import. */
  pluginCode: string;
  /** Content file holding the messages. */
  messagesFile: string;
};

const ADAPTER_SETUPS: Record<Adapter, AdapterSetup> = {
  ngxTranslate: {
    library: 'ngx-translate',
    importCode:
      "import { TranslatePipe, TranslateService } from '@ngx-translate/core';",
    pluginCode:
      "import { ngxTranslateVitePlugin } from '@intlayer/ngx-translate/plugin';\n\nplugins: [analog(), angular(), ngxTranslateVitePlugin()]",
    messagesFile: 'compatDemo.content.ts',
  },
};

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * The same messages read through the API of an Angular i18n library. The
 * adapter follows the Intlayer locale, so the language switch of the page
 * translates every tab.
 */
@Component({
  selector: 'app-compat-demo',
  imports: [
    CodeBlock,
    InlineCode,
    IntlayerNodeComponent,
    NgxTranslateDemo,
    Notice,
    Panel,
    SegmentedControl,
  ],
  // In an app, these providers go in `app.config.ts`. Here they stay with the
  // lazy card, so the adapter is not in the main chunk
  providers: [provideTranslateService({ fallbackLang: 'en' })],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <app-segmented-control
        [label]="content().libraryLabel.value"
        [(value)]="adapter"
        [options]="adapterOptions"
      />
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral"
          ><intlayer-node [node]="content().counter.label"
        /></span>
        <div
          class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1"
        >
          <button
            type="button"
            [attr.aria-label]="content().counter.decrement.value"
            [disabled]="count() === 0"
            (click)="decrement()"
            [class]="stepperButtonClassName"
          >
            −
          </button>
          <output
            aria-live="polite"
            class="w-8 text-center font-mono tabular-nums"
          >
            {{ count() }}
          </output>
          <button
            type="button"
            [attr.aria-label]="content().counter.increment.value"
            (click)="increment()"
            [class]="stepperButtonClassName"
          >
            +
          </button>
        </div>
      </div>
    </div>

    @for (adapterName of adapters; track adapterName) {
      @let setup = adapterSetups[adapterName];
      <div [hidden]="adapterName !== adapter()" class="flex flex-col gap-5">
        <p class="text-sm leading-relaxed text-neutral">
          <intlayer-node [node]="content().libraries[adapterName]" />
        </p>

        @switch (adapterName) {
          @case ('ngxTranslate') {
            <app-ngx-translate-demo [count]="count()" />
          }
        }

        <div class="grid gap-4">
          <app-panel [heading]="content().importTitle">
            <pre
              appCodeBlock
              [code]="setup.importCode"
              class="wrap-break-word whitespace-pre-wrap"
            ></pre>
          </app-panel>
          <app-panel [heading]="content().pluginTitle">
            <pre
              appCodeBlock
              [code]="setup.pluginCode"
              class="wrap-break-word whitespace-pre-wrap"
            ></pre>
          </app-panel>
        </div>

        <p class="text-sm leading-relaxed text-neutral">
          <code
            appInlineCode
            [code]="setup.messagesFile"
            class="text-xs"
          ></code>
          · <intlayer-node [node]="content().messagesDescription" />
        </p>
      </div>
    }

    <app-notice
      ><intlayer-node [node]="content().directImportNote"
    /></app-notice>
  `,
  host: { class: 'flex flex-col gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompatDemo {
  protected readonly content = useIntlayer('compat-card');

  protected readonly adapters = ADAPTERS;
  protected readonly adapterSetups = ADAPTER_SETUPS;
  protected readonly adapterOptions: readonly SegmentedOption<Adapter>[] =
    ADAPTERS.map((adapterName) => ({
      value: adapterName,
      label: ADAPTER_SETUPS[adapterName].library,
    }));
  protected readonly stepperButtonClassName = STEPPER_BUTTON_CLASS_NAME;

  protected readonly adapter = signal<Adapter>('ngxTranslate');
  /** Shared by every tab: the plural shows in each library. */
  protected readonly count = signal(0);

  protected decrement = () =>
    this.count.update((value) => Math.max(0, value - 1));

  protected increment = () => this.count.update((value) => value + 1);
}
