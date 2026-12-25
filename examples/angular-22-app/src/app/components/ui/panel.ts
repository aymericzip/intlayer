import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IntlayerNodeComponent } from 'angular-intlayer';

/** A bordered sub-section of a card, with a small heading. */
@Component({
  selector: 'app-panel',
  imports: [IntlayerNodeComponent],
  template: `
    @if (heading()) {
      <div class="mb-3 text-xs font-medium text-neutral">
        <intlayer-node [node]="heading()" />
      </div>
    }
    <ng-content />
  `,
  host: { class: 'block rounded-xl border border-border bg-card p-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Panel {
  /** Heading of the panel, usually the API it demonstrates. */
  readonly heading = input<unknown>();
}
