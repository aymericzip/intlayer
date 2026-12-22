import { getFlag, getFlags } from 'intlayer/flags';
import { useIntlayer } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { getContext } from 'remix/middleware/async-context';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { cn } from '../../components/ui/public/cn';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import { getForcedFlagsUrl } from '../flags/forcedFlags';
import { ExperimentCta } from './public/ExperimentCta';

const ARMS = ['default', 'urgent'] as const;

/** A call to action whose copy is A/B tested, picked on the server. */
export const ExperimentsDemo = (_handle: Handle) => () => {
  const content = useIntlayer('experiments-card');
  // The `cta-copy` flag of the visitor picks the variant: no selector here
  const cta = useIntlayer('experiment-cta');
  const arm = getFlag('cta-copy');
  const flagValues = getFlags();
  const { pathname, search } = new URL(getContext().request.url);

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-4">
        <div class="rounded-xl border border-border bg-card p-8">
          <span class="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral">
            {content.yourArm({ arm })}
          </span>
          <div class="mt-4 text-2xl font-medium">{cta.headline}</div>
          <ExperimentCta
            label={cta.label}
            clicksUrl={getDemoFrameUrl(routes.demos.experimentClicks.href())}
          />
        </div>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-neutral">{content.forceArm}:</span>
          {ARMS.map((armOption) => (
            <a
              key={armOption}
              href={getForcedFlagsUrl(
                { ...flagValues, 'cta-copy': armOption },
                { pathname, search }
              )}
              // A full page load: the server picks the arm again
              data-rmx-document
              dir="ltr"
              class={cn(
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
        <ol class="list-decimal space-y-3 ps-5 text-sm">
          {content.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Panel>
    </div>
  );
};

/** Output of the frame route: the clicks counted on this page. */
export const ExperimentClicks = (handle: Handle<{ clicks: number }>) => () => {
  const content = useIntlayer('experiments-card');

  return (
    <div class="mt-3 text-xs text-neutral">
      {content.clicks(handle.props.clicks)} ·{' '}
      <CodeBlock inline code="track('cta_click')" />
    </div>
  );
};
