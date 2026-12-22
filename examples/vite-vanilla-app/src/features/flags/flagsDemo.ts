import { useIntlayer } from 'vanilla-intlayer';
import {
  type FlagRegistryValues,
  type FlagValueOf,
  useFlag,
  useFlags,
} from 'vanilla-intlayer/flags';
import { codeBlock } from '../../components/ui/codeBlock';
import { defineAction, defineRegion } from '../../components/ui/dom';
import { cn, html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import { getPageLocation } from '../../router';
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

const RESET_ACTION = defineAction('flags:reset', resetForcedFlags);

/**
 * Reads typed flags with `useFlag`, and forces their values from the URL.
 * A forced value is a choice of the visitor: the build renders the defaults,
 * then `mountFlagsDemo` renders the values of the visit.
 */
const flagsRegion = defineRegion('flags-demo', () => {
  const { checkout, valuesTitle, forceDescription, reset } =
    useIntlayer('flags-card');
  const isNewCheckout = useFlag('new-checkout').value; // boolean
  const cardAccent = useFlag('card-accent').value; // 'framework' | 'emerald' | 'amber'
  const flagValues = useFlags().value;
  const location = getPageLocation();

  return html`<div class="grid gap-4 lg:grid-cols-2">
    <div
      class="${cn('flex flex-col justify-between gap-6 rounded-xl border p-6', ACCENT_CLASS_NAMES[cardAccent])}"
    >
      <div>
        ${codeBlock({
          code: `useFlag('new-checkout').value // ${isNewCheckout}\nuseFlag('card-accent').value  // '${cardAccent}'`,
          className: 'mb-3 wrap-break-word whitespace-pre-wrap',
        })}
        <div class="text-lg font-medium text-foreground">
          ${isNewCheckout ? checkout.newTitle : checkout.classicTitle}
        </div>
        <p class="mt-1 text-sm text-neutral">
          ${isNewCheckout ? checkout.newDescription : checkout.classicDescription}
        </p>
      </div>
      <button
        type="button"
        class="self-start rounded-lg bg-current px-4 py-2 text-sm font-medium"
      >
        <span class="text-background">${checkout.pay}</span>
      </button>
    </div>

    ${panel({
      title: valuesTitle,
      content: html`<p class="mb-3 text-sm text-neutral">${forceDescription}</p>
        <dl class="space-y-3">
          ${Object.entries(FLAG_OPTIONS).map(
            ([flagKey, options]) =>
              html`<div class="flex flex-wrap items-center gap-2">
                <dt dir="ltr" class="w-32 font-mono text-xs">${flagKey}</dt>
                <dd class="flex flex-wrap gap-1.5">
                  ${options.map((option) => {
                    const isCurrent =
                      flagValues[flagKey as keyof FlagRegistryValues] ===
                      option;

                    // A plain link: the page loads again with the forced values
                    return html`<a
                      href="${getForcedFlagsUrl({ ...flagValues, [flagKey]: option }, location)}"
                      ${isCurrent ? html` aria-current="true"` : ''}
                      class="${cn(
                        'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
                        isCurrent
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-border text-neutral hover:text-foreground'
                      )}"
                      >${String(option)}</a
                    >`;
                  })}
                </dd>
              </div>`
          )}
        </dl>
        <button
          type="button"
          data-click="${RESET_ACTION}"
          class="mt-4 cursor-pointer text-xs text-neutral underline underline-offset-2 hover:text-foreground"
        >
          ${reset}
        </button>`,
    })}
  </div>`;
});

export const renderFlagsDemo = (): SafeHtml => flagsRegion.render();

let isMounted = false;

/** Renders the flag values of the visit, then follows their changes. */
export const mountFlagsDemo = (): void => {
  flagsRegion.refresh();

  if (isMounted) return;
  isMounted = true;

  useFlags().subscribe(() => flagsRegion.refresh());
};
