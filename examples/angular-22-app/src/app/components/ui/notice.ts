import { ChangeDetectionStrategy, Component, input } from '@angular/core';

type NoticeTone = 'info' | 'success' | 'warning' | 'error';

const TONE_DOT_CLASS_NAMES: Record<NoticeTone, string> = {
  info: 'bg-neutral',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
};

/** A short message about the state of a demo, such as a missing setup. */
@Component({
  selector: 'app-notice',
  template: `
    <span
      aria-hidden="true"
      class="mt-2.5 size-1.5 shrink-0 rounded-full"
      [class]="toneDotClassNames[tone()]"
    ></span>
    <div class="min-w-0"><ng-content /></div>
  `,
  host: {
    class:
      'flex gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Notice {
  readonly tone = input<NoticeTone>('info');

  protected readonly toneDotClassNames = TONE_DOT_CLASS_NAMES;
}
