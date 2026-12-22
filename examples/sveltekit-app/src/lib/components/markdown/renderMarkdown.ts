import DOMPurify from 'dompurify';
import {
  compileMarkdown,
  type MarkdownProviderOptions,
  type RenderMarkdownOptions,
} from 'svelte-intlayer/markdown';

type MarkdownProps = { children: string[]; href?: string };

/**
 * Renders the Callout tag. Its markup is written the way the browser
 * serialises it (`<circle></circle>`, not `<circle />`): DOMPurify returns
 * that form, and the client HTML must equal the server HTML.
 */
const Callout = ({ children }: MarkdownProps) =>
  `<div class="my-3 flex gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="mt-0.5 shrink-0 text-accent"><circle cx="12" cy="12" r="9"></circle><path d="M12 16v-4M12 8h.01"></path></svg><div>${children.join('')}</div></div>`;

/** The root Markdown provider recognises the Callout tag. */
export const rootComponents = { Callout };

/**
 * Renders with the components the renderer merged: the provider's, then the
 * `use()` ones. The editor can receive arbitrary Markdown, so the client
 * sanitises it. Only trusted dictionaries run on the server.
 */
export const renderMarkdown = (
  source: string,
  options?: MarkdownProviderOptions,
  components?: RenderMarkdownOptions['components']
) => {
  const html = compileMarkdown(source, { ...options, components });
  return typeof window === 'undefined' ? html : DOMPurify.sanitize(html);
};

/** Components of a nested provider: they replace the ones of the app root. */
export const providerComponents = {
  h2: ({ children }: MarkdownProps) =>
    `<h2 class="mb-2 text-xl font-medium text-accent">${children.join('')}</h2>`,
  a: ({ children, href }: MarkdownProps) =>
    `<a href="${href}" class="text-accent underline decoration-accent/40 underline-offset-4">${children.join('')}</a>`,
  Callout,
};

/** Overrides of `use()`, merged over the components of the provider. */
export const localComponents = {
  h2: ({ children }: MarkdownProps) =>
    `<h2 class="mb-2 font-mono text-lg text-accent">${children.join('')}</h2>`,
  blockquote: ({ children }: MarkdownProps) =>
    `<blockquote class="my-3 rounded-lg bg-foreground px-4 py-3 text-background">${children.join('')}</blockquote>`,
};
