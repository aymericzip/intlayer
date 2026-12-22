import { cn, type HtmlValue, html, type SafeHtml } from './html';

type PanelOptions = {
  /** Small heading of the panel, usually the API it demonstrates. */
  title?: HtmlValue;
  className?: string;
  content: HtmlValue;
};

/** A bordered sub-section of a card; shrinks inside grid and flex parents. */
export const panel = ({ title, className, content }: PanelOptions): SafeHtml =>
  html`<div
    class="${cn('min-w-0 rounded-xl border border-border bg-card p-4', className)}"
  >
    ${title ? html`<div class="mb-3 text-xs font-medium text-neutral">${title}</div>` : ''}
    ${content}
  </div>`;
