import { infoIcon } from '../ui/icons';

/**
 * A component authors can write in Markdown content, as an MDX tag. In
 * vanilla-intlayer, a component is a function that returns HTML: `children` is
 * the HTML the compiler rendered inside the tag.
 */
export const Callout = ({ children }: { children?: string }): string =>
  `<div class="my-3 flex gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm">${infoIcon({ className: 'mt-0.5 shrink-0 text-accent' }).__html}<div>${children ?? ''}</div></div>`;
