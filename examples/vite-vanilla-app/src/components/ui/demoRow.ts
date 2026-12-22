import { codeBlock } from './codeBlock';
import { type HtmlValue, html, type SafeHtml } from './html';

type DemoRowOptions = {
  /** The API shown, such as `plural()`. */
  api: HtmlValue;
  /** The call that produced the result, such as `content.inbox(3)`. */
  call?: string;
  result: HtmlValue;
};

/** One line of a demo: the API on the left, its live result on the right. */
export const demoRow = ({ api, call, result }: DemoRowOptions): SafeHtml =>
  html`<div
    class="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6"
  >
    <div class="min-w-0">
      <code dir="ltr" class="font-mono text-xs font-medium">${api}</code>
      ${call ? codeBlock({ code: call, className: 'mt-1 wrap-break-word whitespace-pre-wrap' }) : ''}
    </div>
    <div class="min-w-0 text-sm">${result}</div>
  </div>`;
