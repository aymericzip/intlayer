import {
  type FlagRegistryValues,
  type FlagValueOf,
  getFlag,
  getFlags,
} from 'intlayer/flags';
import { useIntlayer } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { getContext } from 'remix/middleware/async-context';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { cn } from '../../components/ui/public/cn';
import { getForcedFlagsUrl, getResetFlagsUrl } from './forcedFlags';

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

/**
 * Reads typed flags on the server with `getFlag`, for the visitor of the
 * request, and forces their values from the URL.
 */
export const FlagsDemo = (_handle: Handle) => () => {
  const { checkout, valuesTitle, forceDescription, reset } =
    useIntlayer('flags-card');
  // The public URL, with its locale prefix: the links stay on this locale
  const { pathname, search } = new URL(getContext().request.url);
  const isNewCheckout = getFlag('new-checkout'); // boolean
  const cardAccent = getFlag('card-accent'); // 'framework' | 'emerald' | 'amber'
  const flagValues = getFlags();

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <div
        class={cn(
          'flex flex-col justify-between gap-6 rounded-xl border p-6',
          ACCENT_CLASS_NAMES[cardAccent]
        )}
      >
        <div>
          <CodeBlock
            code={`getFlag('new-checkout') // ${isNewCheckout}\ngetFlag('card-accent')  // '${cardAccent}'`}
            class="mb-3"
          />
          <div class="text-lg font-medium text-foreground">
            {isNewCheckout ? checkout.newTitle : checkout.classicTitle}
          </div>
          <p class="mt-1 text-sm text-neutral">
            {isNewCheckout
              ? checkout.newDescription
              : checkout.classicDescription}
          </p>
        </div>
        <button
          type="button"
          class="self-start rounded-lg bg-current px-4 py-2 text-sm font-medium"
        >
          <span class="text-background">{checkout.pay}</span>
        </button>
      </div>

      <Panel title={valuesTitle}>
        <p class="mb-3 text-sm text-neutral">{forceDescription}</p>
        <dl class="space-y-3">
          {Object.entries(FLAG_OPTIONS).map(([flagKey, options]) => (
            <div key={flagKey} class="flex flex-wrap items-center gap-2">
              <dt dir="ltr" class="w-32 font-mono text-xs">
                {flagKey}
              </dt>
              <dd class="flex flex-wrap gap-1.5">
                {options.map((option) => (
                  <a
                    key={String(option)}
                    href={getForcedFlagsUrl(
                      { ...flagValues, [flagKey]: option },
                      { pathname, search }
                    )}
                    // A full page load: every flag of the page is read again
                    data-rmx-document
                    dir="ltr"
                    class={cn(
                      'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
                      flagValues[flagKey as keyof FlagRegistryValues] === option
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
        <a
          href={getResetFlagsUrl({ pathname, search })}
          data-rmx-document
          class="mt-4 inline-block text-xs text-neutral underline underline-offset-2 hover:text-foreground"
        >
          {reset}
        </a>
      </Panel>
    </div>
  );
};
