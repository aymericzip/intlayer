import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { html, type SafeHtml } from '../ui/html';
import { arrowUpRightIcon, intlayerMark, viteMark } from '../ui/icons';
import { localeSwitcher } from './localeSwitcher';
import { themeToggle } from './themeToggle';

/** Guide of this setup on intlayer.org (the `slugs` of its doc). */
export const DOCUMENTATION_URL =
  'https://intlayer.org/doc/environment/vite-and-vanilla';

/** Sticky bar with the logo, the framework, the docs, the locale and the theme. */
export const header = (): SafeHtml => {
  const { header: headerContent } = useIntlayer('showcase');
  const { locale } = useLocale();

  return html`<header
    class="sticky top-0 z-40 border-b border-border bg-background"
  >
    <div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
      <a href="#top" class="flex items-center gap-2">
        ${intlayerMark()}
        <span class="text-lg font-semibold">Intlayer</span>
      </a>
      <span aria-hidden="true" class="ms-1 text-neutral/50">/</span>
      <span class="flex items-center gap-1.5 text-sm text-neutral"
        >${viteMark({ className: 'text-accent' })}<span
          class="sr-only sm:not-sr-only"
          >Vanilla</span
        ></span
      >

      <div class="ms-auto flex items-center gap-2">
        <a
          href="${getLocalizedUrl(DOCUMENTATION_URL, locale)}"
          target="_blank"
          rel="noopener"
          class="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex"
          >${headerContent.documentation}${arrowUpRightIcon({ size: 14 })}</a
        >
        ${localeSwitcher()} ${themeToggle()}
      </div>
    </div>
  </header>`;
};
