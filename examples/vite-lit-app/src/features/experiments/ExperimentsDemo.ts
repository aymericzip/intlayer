import { html, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { useTracker } from 'lit-intlayer/analytics';
import { useFlag, useFlags } from 'lit-intlayer/flags';
import { customElement, state } from 'lit/decorators.js';
import { cn } from '../../components/ui/cn';
import { inlineCode } from '../../components/ui/InlineCode';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { LocationController } from '../../routing';
import { getForcedFlagsUrl } from '../flags/forcedFlags';

const ARMS = ['default', 'urgent'] as const;

/** A call to action whose copy is A/B tested. */
@customElement('experiments-demo')
export class ExperimentsDemo extends ShowcaseElement {
  private readonly content = useIntlayer('experiments-card').observe(this);

  // The `cta-copy` flag picks the variant: no selector here
  private readonly cta = useIntlayer('experiment-cta').observe(this);

  private readonly arm = useFlag(this, 'cta-copy');

  private readonly flags = useFlags(this);

  private readonly tracker = useTracker();

  private readonly location = new LocationController(this);

  @state() private clickCount = 0;

  protected override render(): TemplateResult {
    const { content, cta, clickCount } = this;
    const arm = this.arm.value;

    return html`<div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-4">
        <div class="rounded-xl border border-border bg-card p-8">
          <span
            class="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral"
          >
            ${content.yourArm({ arm })}
          </span>
          <div class="mt-4 text-2xl font-medium">${cta.headline}</div>
          <button
            type="button"
            @click=${() => {
              this.tracker.track('cta_click');
              this.clickCount = clickCount + 1;
            }}
            class="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]"
          >
            ${cta.label}
          </button>
          <div class="mt-3 text-xs text-neutral">
            ${content.clicks(clickCount)} ·
            ${inlineCode("track('cta_click')", 'typescript')}
          </div>
        </div>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-neutral">${content.forceArm}:</span>
          ${ARMS.map(
            (armOption) =>
              html`<a
                dir="ltr"
                href=${getForcedFlagsUrl(
                  { ...this.flags.values, 'cta-copy': armOption },
                  this.location.location
                )}
                class=${cn(
                  'rounded-lg border px-2.5 py-1 font-mono text-xs',
                  armOption === arm
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border text-neutral hover:text-foreground'
                )}
                >${armOption}</a
              >`
          )}
        </div>
      </div>

      ${panel(
        { title: content.howTitle },
        html`<ol class="list-decimal space-y-3 ps-5 text-sm">
          ${content.how.map((step) => html`<li>${step}</li>`)}
        </ol>`
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'experiments-demo': ExperimentsDemo;
  }
}
