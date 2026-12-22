import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { useFlag, useFlags } from 'react-intlayer/flags';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { useBrowserLocation } from '../../components/ui/useBrowserLocation';
import { getForcedFlagsUrl } from '../flags/forcedFlags';

const ARMS = ['default', 'urgent'] as const;

/** A call to action whose copy is A/B tested. */
const ExperimentsDemoContent: FC<{ pathname: string }> = ({ pathname }) => {
  const content = useIntlayer('experiments-card');
  // The `cta-copy` flag picks the variant: no selector here
  const cta = useIntlayer('experiment-cta');
  const arm = useFlag('cta-copy');
  const flagValues = useFlags();
  // Links to this page: the query is only known in the browser
  const location = useBrowserLocation(pathname);
  const { track } = useTracker();
  const [clickCount, setClickCount] = useState(0);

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
          {ARMS.map((armOption) => (
            <a
              key={armOption}
              data-astro-reload=""
              href={getForcedFlagsUrl(
                { ...flagValues, 'cta-copy': armOption },
                location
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
          ))}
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

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const ExperimentsDemo: FC<IslandProps & { pathname: string }> = ({
  locale,
  pathname,
}) => (
  <IntlayerIsland locale={locale}>
    <ExperimentsDemoContent pathname={pathname} />
  </IntlayerIsland>
);
