import { useLocation } from '@tanstack/solid-router';
import { useIntlayer } from 'solid-intlayer';
import { useTracker } from 'solid-intlayer/analytics';
import { useFlag, useFlags } from 'solid-intlayer/flags';
import { type Component, createSignal } from 'solid-js';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { getForcedFlagsUrl } from '../flags/forcedFlags';

const ARMS = ['default', 'urgent'] as const;

/** A call to action whose copy is A/B tested. */
export const ExperimentsDemo: Component = () => {
  const content = useIntlayer('experiments-card');
  // The `cta-copy` flag picks the variant: no selector here
  const cta = useIntlayer('experiment-cta');
  const arm = useFlag('cta-copy');
  const flagValues = useFlags();
  const location = useLocation();
  const { track } = useTracker();
  const [clickCount, setClickCount] = createSignal(0);

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-4">
        <div class="rounded-xl border border-border bg-card p-8">
          <span class="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral">
            {content.yourArm({ arm: arm() })}
          </span>
          <div class="mt-4 text-2xl font-medium">{cta.headline}</div>
          <button
            type="button"
            onClick={() => {
              track('cta_click');
              setClickCount(clickCount() + 1);
            }}
            class="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]"
          >
            {cta.label}
          </button>
          <div class="mt-3 text-xs text-neutral">
            {content.clicks(clickCount())} ·{' '}
            <CodeBlock inline code="track('cta_click')" />
          </div>
        </div>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-neutral">{content.forceArm}:</span>
          {ARMS.map((armOption) => (
            <a
              href={getForcedFlagsUrl(
                { ...flagValues(), 'cta-copy': armOption },
                { pathname: location().pathname, search: location().searchStr }
              )}
              class={cn(
                'rounded-lg border px-2.5 py-1 font-mono text-xs',
                armOption === arm()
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
            <li>{step}</li>
          ))}
        </ol>
      </Panel>
    </div>
  );
};
