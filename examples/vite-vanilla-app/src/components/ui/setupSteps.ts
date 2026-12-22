import { codeBlock } from './codeBlock';
import type { CodeLanguage } from './highlighter';
import { type HtmlValue, html, type SafeHtml } from './html';

/** One step of a setup: what to do, and the code or command it takes. */
export type SetupStep = {
  label: HtmlValue;
  code?: string;
  language?: CodeLanguage;
};

/** Numbered setup steps, each with its highlighted code. */
export const setupSteps = (steps: readonly SetupStep[]): SafeHtml =>
  html`<ol class="flex flex-col gap-4">
    ${steps.map(
      ({ label, code, language }, stepIndex) =>
        html`<li class="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 text-sm">
          <span class="font-mono text-xs leading-5 text-neutral tabular-nums"
            >${stepIndex + 1}</span
          >
          <div class="min-w-0">
            <p class="leading-5">${label}</p>
            ${code ? codeBlock({ code, language, className: 'mt-2 overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 leading-5' }) : ''}
          </div>
        </li>`
    )}
  </ol>`;
