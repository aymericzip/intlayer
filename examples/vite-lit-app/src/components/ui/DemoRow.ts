import { html, nothing, type TemplateResult } from 'lit';
import './CodeBlock';

type DemoRowProps = {
  /** The API shown, such as `plural()`. */
  api: unknown;
  /** The call that produced the result, such as `content.inbox(3)`. */
  call?: string;
};

/** One line of a demo: the API on the left, its live result on the right. */
export const demoRow = (
  { api, call }: DemoRowProps,
  result: unknown
): TemplateResult =>
  html`<div
    class="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6"
  >
    <div class="min-w-0">
      <code dir="ltr" class="font-mono text-xs font-medium">${api}</code>
      ${
        call
          ? html`<code-block
              .code=${call}
              blockClass="mt-1 wrap-break-word whitespace-pre-wrap"
            ></code-block>`
          : nothing
      }
    </div>
    <div class="min-w-0 text-sm">${result}</div>
  </div>`;
