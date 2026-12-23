/** The info icon of the callout, as markup: the components return HTML. */
const INFO_ICON =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="mt-0.5 shrink-0 text-accent"><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></svg>';

/**
 * A component authors can write in Markdown content, as an MDX tag. In
 * remix-intlayer, a Markdown component is a function that returns HTML:
 * `children` is the HTML the compiler rendered inside the tag.
 */
export const Callout = ({ children }: { children?: string }): string =>
  `<div class="my-3 flex gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm">${INFO_ICON}<div>${children ?? ''}</div></div>`;
