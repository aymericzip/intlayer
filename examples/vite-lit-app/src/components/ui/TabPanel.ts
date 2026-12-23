import { html, type TemplateResult } from 'lit';

/**
 * One panel of a tab group. Every panel is rendered and the inactive ones are
 * only `hidden`, so the content of each tab stays in the HTML for crawlers and
 * AI agents.
 */
export const tabPanel = (
  isActive: boolean,
  content: unknown,
  className = ''
): TemplateResult =>
  html`<div ?hidden=${!isActive} class=${className}>${content}</div>`;
