import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IntlayerNodeComponent } from 'angular-intlayer';
import { CodeBlock } from './codeBlock';

/** One line of a demo: the API on the left, its live result on the right. */
@Component({
  selector: 'app-demo-row',
  imports: [CodeBlock, IntlayerNodeComponent],
  template: `
    <div class="min-w-0">
      <code dir="ltr" class="font-mono text-xs font-medium"
        ><intlayer-node [node]="api()"
      /></code>
      @if (call(); as call) {
        <pre
          appCodeBlock
          [code]="call"
          class="mt-1 wrap-break-word whitespace-pre-wrap"
        ></pre>
      }
    </div>
    <div class="min-w-0 text-sm"><ng-content /></div>
  `,
  host: {
    class:
      'grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoRow {
  /** The API shown, such as `plural()`. */
  readonly api = input.required<unknown>();
  /** The call that produced the result, such as `content().inbox(3)`. */
  readonly call = input<string>();
}
