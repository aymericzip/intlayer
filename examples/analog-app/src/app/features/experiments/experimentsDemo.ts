import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { IntlayerNodeComponent, useIntlayer } from 'angular-intlayer';
import { useTracker } from 'angular-intlayer/analytics';
import { useFlag, useFlags } from 'angular-intlayer/flags';
import { InlineCode } from '../../components/ui/codeBlock';
import { Panel } from '../../components/ui/panel';
import { getForcedFlagsUrl } from '../flags/forcedFlags';

const ARMS = ['default', 'urgent'] as const;

/** A call to action whose copy is A/B tested. */
@Component({
  selector: 'app-experiments-demo',
  imports: [InlineCode, IntlayerNodeComponent, Panel],
  template: `
    <div class="flex flex-col gap-4">
      <div class="rounded-xl border border-border bg-card p-8">
        <span
          class="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral"
        >
          <intlayer-node [node]="content().yourArm({ arm: arm() })" />
        </span>
        <div class="mt-4 text-2xl font-medium">
          <intlayer-node [node]="cta().headline" />
        </div>
        <button
          type="button"
          (click)="trackClick()"
          class="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]"
        >
          <intlayer-node [node]="cta().label" />
        </button>
        <div class="mt-3 text-xs text-neutral">
          <intlayer-node [node]="content().clicks(clickCount())" /> ·
          <code appInlineCode code="track('cta_click')"></code>
        </div>
      </div>
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral"
          ><intlayer-node [node]="content().forceArm" />:</span
        >
        @for (armLink of armLinks(); track armLink.arm) {
          <a
            [href]="armLink.url"
            class="rounded-lg border px-2.5 py-1 font-mono text-xs"
            [class]="
              armLink.arm === arm()
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-border text-neutral hover:text-foreground'
            "
          >
            {{ armLink.arm }}
          </a>
        }
      </div>
    </div>

    <app-panel [heading]="content().howTitle">
      <ol class="list-decimal space-y-3 ps-5 text-sm">
        @for (step of content().how; track step.value) {
          <li><intlayer-node [node]="step" /></li>
        }
      </ol>
    </app-panel>
  `,
  host: { class: 'grid gap-4 lg:grid-cols-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperimentsDemo {
  protected readonly content = useIntlayer('experiments-card');
  // The `cta-copy` flag picks the variant: no selector here
  protected readonly cta = useIntlayer('experiment-cta');
  protected readonly arm = useFlag('cta-copy');
  private readonly flagValues = useFlags();
  private readonly routerUrl = inject(Router).url;
  private readonly tracker = useTracker();

  protected readonly clickCount = signal(0);
  protected readonly armLinks = computed(() =>
    ARMS.map((arm) => ({
      arm,
      url: getForcedFlagsUrl(
        { ...this.flagValues(), 'cta-copy': arm },
        this.routerUrl
      ),
    }))
  );

  protected trackClick = () => {
    this.tracker.track('cta_click');
    this.clickCount.update((count) => count + 1);
  };
}
