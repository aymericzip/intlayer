import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IntlayerNodeComponent } from 'angular-intlayer';
import { CodeBlock } from './codeBlock';
import type { CodeLanguage } from './highlighter';

/** One step of a setup: what to do, and the code or command it takes. */
export type SetupStep = {
  /** Stable key of the step, such as `install`. */
  id: string;
  label: unknown;
  code?: string;
  language?: CodeLanguage;
};

/** Numbered setup steps, each with its highlighted code. */
@Component({
  selector: 'app-setup-steps',
  imports: [CodeBlock, IntlayerNodeComponent],
  template: `
    <ol class="flex flex-col gap-4">
      @for (step of steps(); track step.id; let stepIndex = $index) {
        <li class="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 text-sm">
          <span class="font-mono text-xs leading-5 text-neutral tabular-nums">
            {{ stepIndex + 1 }}
          </span>
          <div class="min-w-0">
            <p class="leading-5"><intlayer-node [node]="step.label" /></p>
            @if (step.code) {
              <pre
                appCodeBlock
                [code]="step.code"
                [language]="step.language ?? 'typescript'"
                class="mt-2 overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 leading-5"
              ></pre>
            }
          </div>
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SetupSteps {
  readonly steps = input.required<readonly SetupStep[]>();
}
