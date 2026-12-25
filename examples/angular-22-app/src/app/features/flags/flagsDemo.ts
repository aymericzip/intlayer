import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { IntlayerNodeComponent, useIntlayer } from 'angular-intlayer';
import {
  type FlagRegistryValues,
  type FlagValueOf,
  useFlag,
  useFlags,
} from 'angular-intlayer/flags';
import { CodeBlock } from '../../components/ui/codeBlock';
import { Panel } from '../../components/ui/panel';
import { getForcedFlagsUrl, resetForcedFlags } from './forcedFlags';

type FlagKey = keyof FlagRegistryValues;

/** Values each flag can take, as declared in `intlayer.config.ts`. */
const FLAG_OPTIONS: {
  [Key in FlagKey]: readonly FlagRegistryValues[Key][];
} = {
  'new-checkout': [false, true],
  'card-accent': ['framework', 'emerald', 'amber'],
  'cta-copy': ['default', 'urgent'],
};

const ACCENT_CLASS_NAMES: Record<FlagValueOf<'card-accent'>, string> = {
  framework: 'border-accent/50 bg-accent/10 text-accent',
  emerald: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-400',
  amber: 'border-amber-400/50 bg-amber-400/10 text-amber-400',
};

/** Reads typed flags with `useFlag`, and forces their values from the URL. */
@Component({
  selector: 'app-flags-demo',
  imports: [CodeBlock, IntlayerNodeComponent, Panel],
  template: `
    <div
      class="flex flex-col justify-between gap-6 rounded-xl border p-6"
      [class]="accentClassNames[cardAccent()]"
    >
      <div>
        <pre appCodeBlock [code]="snippet()" class="mb-3"></pre>
        <div class="text-lg font-medium text-foreground">
          <intlayer-node
            [node]="
              isNewCheckout()
                ? content().checkout.newTitle
                : content().checkout.classicTitle
            "
          />
        </div>
        <p class="mt-1 text-sm text-neutral">
          <intlayer-node
            [node]="
              isNewCheckout()
                ? content().checkout.newDescription
                : content().checkout.classicDescription
            "
          />
        </p>
      </div>
      <button
        type="button"
        class="self-start rounded-lg bg-current px-4 py-2 text-sm font-medium"
      >
        <span class="text-background"
          ><intlayer-node [node]="content().checkout.pay"
        /></span>
      </button>
    </div>

    <app-panel [heading]="content().valuesTitle">
      <p class="mb-3 text-sm text-neutral">
        <intlayer-node [node]="content().forceDescription" />
      </p>
      <dl class="space-y-3">
        @for (flag of flagLinks(); track flag.key) {
          <div class="flex flex-wrap items-center gap-2">
            <dt class="w-32 font-mono text-xs">{{ flag.key }}</dt>
            <dd class="flex flex-wrap gap-1.5">
              @for (option of flag.options; track option.label) {
                <a
                  [href]="option.url"
                  class="rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors"
                  [class]="
                    option.isActive
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-border text-neutral hover:text-foreground'
                  "
                >
                  <intlayer-node [node]="option.label" />
                </a>
              }
            </dd>
          </div>
        }
      </dl>
      <button
        type="button"
        (click)="resetForcedFlags()"
        class="mt-4 cursor-pointer text-xs text-neutral underline underline-offset-2 hover:text-foreground"
      >
        <intlayer-node [node]="content().reset" />
      </button>
    </app-panel>
  `,
  host: { class: 'grid gap-4 lg:grid-cols-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlagsDemo {
  protected readonly content = useIntlayer('flags-card');
  protected readonly isNewCheckout = useFlag('new-checkout'); // Signal<boolean>
  protected readonly cardAccent = useFlag('card-accent'); // 'framework' | 'emerald' | 'amber'
  private readonly flagValues = useFlags();
  private readonly routerUrl = inject(Router).url;

  protected readonly accentClassNames = ACCENT_CLASS_NAMES;
  protected readonly resetForcedFlags = resetForcedFlags;

  protected readonly snippet = computed(
    () =>
      `useFlag('new-checkout')() // ${this.isNewCheckout()}\nuseFlag('card-accent')()  // '${this.cardAccent()}'`
  );

  /** One link per value of each flag, forcing it for the visit. */
  protected readonly flagLinks = computed(() => {
    const flagValues = this.flagValues();

    return (Object.keys(FLAG_OPTIONS) as FlagKey[]).map((key) => ({
      key,
      options: FLAG_OPTIONS[key].map((option) => ({
        label: String(option),
        isActive: flagValues[key] === option,
        url: getForcedFlagsUrl(
          { ...flagValues, [key]: option },
          this.routerUrl
        ),
      })),
    }));
  });
}
