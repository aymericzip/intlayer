import { useIntlayer } from 'vanilla-intlayer';
import { useFlag, useFlags } from 'vanilla-intlayer/flags';
import { track } from '../../analytics';
import { codeBlock } from '../../components/ui/codeBlock';
import { defineAction, defineRegion } from '../../components/ui/dom';
import { cn, html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import { getPageLocation } from '../../router';
import { getForcedFlagsUrl } from '../flags/forcedFlags';

const ARMS = ['default', 'urgent'] as const;

/** Clicks on the call to action since the page loaded. */
let clickCount = 0;

const clicksRegion = defineRegion(
  'experiments-clicks',
  () =>
    html`${useIntlayer('experiments-card').clicks(clickCount)} ·
    ${codeBlock({ code: "track('cta_click')", inline: true })}`,
  { className: 'mt-3 text-xs text-neutral' }
);

const CTA_ACTION = defineAction('experiments:cta', () => {
  track('cta_click');
  clickCount += 1;
  clicksRegion.refresh();
});

/**
 * A call to action whose copy is A/B tested. The arm is assigned to the
 * visitor in the browser: the build renders the default arm, then
 * `mountExperimentsDemo` renders the arm of the visit.
 */
const experimentRegion = defineRegion('experiments-demo', () => {
  const content = useIntlayer('experiments-card');
  // The `cta-copy` flag picks the variant: no selector here
  const cta = useIntlayer('experiment-cta');
  const arm = useFlag('cta-copy').value;
  const flagValues = useFlags().value;
  const location = getPageLocation();

  return html`<div class="grid gap-4 lg:grid-cols-2">
    <div class="flex flex-col gap-4">
      <div class="rounded-xl border border-border bg-card p-8">
        <span
          class="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral"
          >${content.yourArm({ arm })}</span
        >
        <div class="mt-4 text-2xl font-medium">${cta.headline}</div>
        <button
          type="button"
          data-click="${CTA_ACTION}"
          class="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]"
        >
          ${cta.label}
        </button>
        ${clicksRegion.render()}
      </div>
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral">${content.forceArm}:</span>
        ${ARMS.map(
          (armOption) =>
            html`<a
              href="${getForcedFlagsUrl({ ...flagValues, 'cta-copy': armOption }, location)}"
              ${armOption === arm ? html` aria-current="true"` : ''}
              class="${cn(
                'rounded-lg border px-2.5 py-1 font-mono text-xs',
                armOption === arm
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border text-neutral hover:text-foreground'
              )}"
              >${armOption}</a
            >`
        )}
      </div>
    </div>

    ${panel({
      title: content.howTitle,
      content: html`<ol class="list-decimal space-y-3 ps-5 text-sm">
        ${content.how.map((step) => html`<li>${step}</li>`)}
      </ol>`,
    })}
  </div>`;
});

export const renderExperimentsDemo = (): SafeHtml => experimentRegion.render();

let isMounted = false;

/** Renders the arm of the visit, then follows the changes of the flag. */
export const mountExperimentsDemo = (): void => {
  experimentRegion.refresh();

  if (isMounted) return;
  isMounted = true;

  useFlag('cta-copy').subscribe(() => experimentRegion.refresh());
};
