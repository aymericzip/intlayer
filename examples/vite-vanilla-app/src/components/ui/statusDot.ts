import { cn, html, type SafeHtml } from './html';

/** A small colored dot: green when `isActive`, grey otherwise. */
export const statusDot = (isActive: boolean): SafeHtml =>
  html`<span
    aria-hidden="true"
    class="${cn('inline-block size-2 shrink-0 rounded-full', isActive ? 'bg-success' : 'bg-neutral/50')}"
  ></span>`;
