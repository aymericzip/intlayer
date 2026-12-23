import { html, nothing, type TemplateResult } from 'lit';
import { cn } from './cn';

type PanelProps = {
  /** Small heading of the panel, usually the API it demonstrates. */
  title?: unknown;
  className?: string;
};

/** A bordered sub-section of a card. */
export const panel = (
  { title, className }: PanelProps,
  content: unknown
): TemplateResult =>
  html`<div
    class=${cn('rounded-xl border border-border bg-card p-4', className)}
  >
    ${
      title
        ? html`<div class="mb-3 text-xs font-medium text-neutral">
            ${title}
          </div>`
        : nothing
    }
    ${content}
  </div>`;
