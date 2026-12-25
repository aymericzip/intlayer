import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import { IntlayerNodeComponent } from 'angular-intlayer';

/** One choice of a {@link SegmentedControl}. */
export type SegmentedOption<Value extends string> = {
  value: Value;
  /** Text of the button: a string or a content node. */
  label: unknown;
};

/**
 * A row of mutually exclusive toggle buttons, bound with
 * `[(value)]="selectedValue"`.
 */
@Component({
  selector: 'app-segmented-control',
  imports: [IntlayerNodeComponent],
  template: `
    <fieldset
      [attr.aria-label]="label()"
      class="inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1"
    >
      @for (option of options(); track option.value) {
        <button
          type="button"
          [attr.aria-pressed]="option.value === value()"
          (click)="value.set(option.value)"
          class="h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors"
          [class]="
            option.value === value()
              ? 'bg-foreground/10 text-foreground'
              : 'text-neutral hover:text-foreground'
          "
        >
          <intlayer-node [node]="option.label" />
        </button>
      }
    </fieldset>
  `,
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedControl<Value extends string> {
  /** Accessible name of the group. */
  readonly label = input.required<string>();
  readonly options = input.required<readonly SegmentedOption<Value>[]>();
  readonly value = model.required<Value>();
}
