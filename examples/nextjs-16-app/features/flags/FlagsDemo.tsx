'use client';

import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'next-intlayer';
import {
  type FlagRegistryValues,
  type FlagValueOf,
  useFlag,
  useFlags,
} from 'next-intlayer/flags';
import type { FC } from 'react';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { SearchParamsBoundary } from '../../components/ui/SearchParamsBoundary';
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
export const FlagsDemo: FC = () => {
  const { checkout, valuesTitle, forceDescription, reset } =
    useIntlayer('flags-card');
  // The path in the browser: Next.js rewrites `/` to `/en` on the server
  const { locale } = useLocale();
  const pathname = getLocalizedUrl('/', locale);
  const isNewCheckout = useFlag('new-checkout'); // boolean
  const cardAccent = useFlag('card-accent'); // 'framework' | 'emerald' | 'amber'
  const flagValues = useFlags();

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div
        className={cn(
          'flex flex-col justify-between gap-6 rounded-xl border p-6',
          ACCENT_CLASS_NAMES[cardAccent]
        )}
      >
        <div>
          <CodeBlock
            code={`useFlag('new-checkout') // ${isNewCheckout}\nuseFlag('card-accent')  // '${cardAccent}'`}
            className="mb-3"
          />
          <div className="text-lg font-medium text-foreground">
            {isNewCheckout ? checkout.newTitle : checkout.classicTitle}
          </div>
          <p className="mt-1 text-sm text-neutral">
            {isNewCheckout
              ? checkout.newDescription
              : checkout.classicDescription}
          </p>
        </div>
        <button
          type="button"
          className="self-start rounded-lg bg-current px-4 py-2 text-sm font-medium"
        >
          <span className="text-background">{checkout.pay}</span>
        </button>
      </div>

      <Panel title={valuesTitle}>
        <p className="mb-3 text-sm text-neutral">{forceDescription}</p>
        <SearchParamsBoundary>
          {(searchParams) => (
            <dl className="space-y-3">
              {Object.entries(FLAG_OPTIONS).map(([flagKey, options]) => (
                <div
                  key={flagKey}
                  className="flex flex-wrap items-center gap-2"
                >
                  <dt className="w-32 font-mono text-xs">{flagKey}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {options.map((option) => (
                      <a
                        key={String(option)}
                        href={getForcedFlagsUrl(
                          { ...flagValues, [flagKey]: option },
                          { pathname, search: searchParams.toString() }
                        )}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
                          flagValues[flagKey as keyof FlagRegistryValues] ===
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
          )}
        </SearchParamsBoundary>
        <button
          type="button"
          onClick={resetForcedFlags}
          className="mt-4 cursor-pointer text-xs text-neutral underline underline-offset-2 hover:text-foreground"
        >
          {reset}
        </button>
      </Panel>
    </div>
  );
};
