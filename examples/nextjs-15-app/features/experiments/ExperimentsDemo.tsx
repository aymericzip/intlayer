'use client';

import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'next-intlayer';
import { useTracker } from 'next-intlayer/analytics';
import { useFlag, useFlags } from 'next-intlayer/flags';
import type { FC } from 'react';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { createDemoState } from '../../components/ui/createDemoState';
import { Panel } from '../../components/ui/Panel';
import { SearchParamsBoundary } from '../../components/ui/SearchParamsBoundary';
import { getForcedFlagsUrl } from '../flags/forcedFlags';

const useClickCount = createDemoState<number>();

const ARMS = ['default', 'urgent'] as const;

/** A call to action whose copy is A/B tested. */
export const ExperimentsDemo: FC = () => {
  const content = useIntlayer('experiments-card');
  // The `cta-copy` flag picks the variant: no selector here
  const cta = useIntlayer('experiment-cta');
  const arm = useFlag('cta-copy');
  const flagValues = useFlags();
  // The path in the browser: Next.js rewrites `/` to `/en` on the server
  const { locale } = useLocale();
  const pathname = getLocalizedUrl('/', locale);
  const { track } = useTracker();
  const [clickCount, setClickCount] = useClickCount(0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-border bg-card p-8">
          <span className="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral">
            {content.yourArm({ arm })}
          </span>
          <div className="mt-4 text-2xl font-medium">{cta.headline}</div>
          <button
            type="button"
            onClick={() => {
              track('cta_click');
              setClickCount(clickCount + 1);
            }}
            className="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]"
          >
            {cta.label}
          </button>
          <div className="mt-3 text-xs text-neutral">
            {content.clicks(clickCount)} ·{' '}
            <CodeBlock inline code="track('cta_click')" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-neutral">{content.forceArm}:</span>
          <SearchParamsBoundary>
            {(searchParams) =>
              ARMS.map((armOption) => (
                <a
                  key={armOption}
                  href={getForcedFlagsUrl(
                    { ...flagValues, 'cta-copy': armOption },
                    { pathname, search: searchParams.toString() }
                  )}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 font-mono text-xs',
                    armOption === arm
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-border text-neutral hover:text-foreground'
                  )}
                >
                  {armOption}
                </a>
              ))
            }
          </SearchParamsBoundary>
        </div>
      </div>

      <Panel title={content.howTitle}>
        <ol className="list-decimal space-y-3 ps-5 text-sm">
          {content.how.map((step) => (
            <li key={step.value}>{step}</li>
          ))}
        </ol>
      </Panel>
    </div>
  );
};
