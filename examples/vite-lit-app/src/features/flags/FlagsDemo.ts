import { html, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import {
  type FlagRegistryValues,
  type FlagValueOf,
  useFlag,
  useFlags,
} from 'lit-intlayer/flags';
import { customElement } from 'lit/decorators.js';
import '../../components/ui/CodeBlock';
import { cn } from '../../components/ui/cn';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { LocationController } from '../../routing';
import { getForcedFlagsUrl, resetForcedFlags } from './forcedFlags';

/** Values each flag can take, as declared in `intlayer.config.ts`. */
const FLAG_OPTIONS: {
  [Key in keyof FlagRegistryValues]: readonly FlagRegistryValues[Key][];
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
@customElement('flags-demo')
export class FlagsDemo extends ShowcaseElement {
  private readonly content = useIntlayer('flags-card').observe(this);

  private readonly isNewCheckout = useFlag(this, 'new-checkout'); // boolean

  private readonly cardAccent = useFlag(this, 'card-accent'); // 'framework' | 'emerald' | 'amber'

  private readonly flags = useFlags(this);

  private readonly location = new LocationController(this);

  protected override render(): TemplateResult {
    const { checkout, valuesTitle, forceDescription, reset } = this.content;
    const isNewCheckout = this.isNewCheckout.value;
    const cardAccent = this.cardAccent.value;
    const flagValues = this.flags.values;

    return html`<div class="grid gap-4 lg:grid-cols-2">
      <div
        class=${cn(
          'flex flex-col justify-between gap-6 rounded-xl border p-6',
          ACCENT_CLASS_NAMES[cardAccent]
        )}
      >
        <div>
          <code-block
            .code=${`useFlag(this, 'new-checkout').value // ${isNewCheckout}\nuseFlag(this, 'card-accent').value  // '${cardAccent}'`}
            blockClass="mb-3 block wrap-break-word whitespace-pre-wrap"
          ></code-block>
          <div class="text-lg font-medium text-foreground">
            ${isNewCheckout ? checkout.newTitle : checkout.classicTitle}
          </div>
          <p class="mt-1 text-sm text-neutral">
            ${
              isNewCheckout
                ? checkout.newDescription
                : checkout.classicDescription
            }
          </p>
        </div>
        <button
          type="button"
          class="self-start rounded-lg bg-current px-4 py-2 text-sm font-medium"
        >
          <span class="text-background">${checkout.pay}</span>
        </button>
      </div>

      ${panel(
        { title: valuesTitle },
        html`<p class="mb-3 text-sm text-neutral">${forceDescription}</p>
          <dl class="space-y-3">
            ${Object.entries(FLAG_OPTIONS).map(
              ([flagKey, options]) =>
                html`<div class="flex flex-wrap items-center gap-2">
                  <dt dir="ltr" class="w-32 font-mono text-xs">${flagKey}</dt>
                  <dd class="flex flex-wrap gap-1.5">
                    ${options.map(
                      (option) =>
                        // A full page load: the forced values apply on load
                        html`<a
                          dir="ltr"
                          href=${getForcedFlagsUrl(
                            { ...flagValues, [flagKey]: option },
                            this.location.location
                          )}
                          class=${cn(
                            'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
                            flagValues[flagKey as keyof FlagRegistryValues] ===
                              option
                              ? 'border-accent bg-accent/10 text-accent'
                              : 'border-border text-neutral hover:text-foreground'
                          )}
                          >${String(option)}</a
                        >`
                    )}
                  </dd>
                </div>`
            )}
          </dl>
          <button
            type="button"
            @click=${resetForcedFlags}
            class="mt-4 cursor-pointer text-xs text-neutral underline underline-offset-2 hover:text-foreground"
          >
            ${reset}
          </button>`
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'flags-demo': FlagsDemo;
  }
}
