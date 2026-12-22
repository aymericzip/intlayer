import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import './CodeBlock';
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
export const setupSteps = (steps: readonly SetupStep[]): TemplateResult =>
  html`<ol class="flex flex-col gap-4">
    ${repeat(
      steps,
      (step) => step.id,
      ({ label, code, language }, stepIndex) =>
        html`<li class="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 text-sm">
          <span class="font-mono text-xs leading-5 text-neutral tabular-nums">
            ${stepIndex + 1}
          </span>
          <div class="min-w-0">
            <p class="leading-5">${label}</p>
            ${
              code
                ? html`<code-block
                    .code=${code}
                    .language=${language ?? 'typescript'}
                    blockClass="mt-2 overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 leading-5"
                  ></code-block>`
                : nothing
            }
          </div>
        </li>`
    )}
  </ol>`;
