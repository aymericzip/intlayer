import { useLocation } from '@tanstack/solid-router';
import { useIntlayer } from 'solid-intlayer';
import {
  type FlagRegistryValues,
  type FlagValueOf,
  useFlag,
  useFlags,
} from 'solid-intlayer/flags';
import { type Component } from 'solid-js';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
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
export const FlagsDemo: Component = () => {
  const content = useIntlayer('flags-card');
  const location = useLocation();
  const isNewCheckout = useFlag('new-checkout'); // () => boolean
  const cardAccent = useFlag('card-accent'); // () => 'framework' | 'emerald' | 'amber'
  const flagValues = useFlags();

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <div
        class={cn(
          'flex flex-col justify-between gap-6 rounded-xl border p-6',
          ACCENT_CLASS_NAMES[cardAccent()]
        )}
      >
        <div>
          <CodeBlock
            code={`useFlag('new-checkout')() // ${isNewCheckout()}\nuseFlag('card-accent')()  // '${cardAccent()}'`}
            class="mb-3"
          />
          <div class="text-lg font-medium text-foreground">
            {isNewCheckout()
              ? content.checkout.newTitle
              : content.checkout.classicTitle}
          </div>
          <p class="mt-1 text-sm text-neutral">
            {isNewCheckout()
              ? content.checkout.newDescription
              : content.checkout.classicDescription}
          </p>
        </div>
        <button
          type="button"
          class="self-start rounded-lg bg-current px-4 py-2 text-sm font-medium"
        >
          <span class="text-background">{content.checkout.pay}</span>
        </button>
      </div>

      <Panel title={content.valuesTitle}>
        <p class="mb-3 text-sm text-neutral">{content.forceDescription}</p>
        <dl class="space-y-3">
          {Object.entries(FLAG_OPTIONS).map(([flagKey, options]) => (
            <div class="flex flex-wrap items-center gap-2">
              <dt class="w-32 font-mono text-xs">{flagKey}</dt>
              <dd class="flex flex-wrap gap-1.5">
                {options.map((option) => (
                  <a
                    href={getForcedFlagsUrl(
                      { ...flagValues(), [flagKey]: option },
                      {
                        pathname: location().pathname,
                        search: location().searchStr,
                      }
                    )}
                    class={cn(
                      'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
                      flagValues()[flagKey as keyof FlagRegistryValues] ===
                        option
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-border text-neutral hover:text-foreground'
                    )}
                  >
                    {String(option)}
                  </a>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={resetForcedFlags}
          class="mt-4 cursor-pointer text-xs text-neutral underline underline-offset-2 hover:text-foreground"
        >
          {content.reset}
        </button>
      </Panel>
    </div>
  );
};
