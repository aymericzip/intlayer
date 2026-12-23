import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'solid-intlayer';
import { type Component } from 'solid-js';
import { Link } from '../LocalizedLink';
import { ArrowUpRightIcon, IntlayerMark, TanStackMark } from '../ui/icons';
import { LocaleSwitcher } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';

/** Sticky bar with the logo, the framework, the docs, the locale and the theme. */
export const Header: Component = () => {
  const content = useIntlayer('showcase');
  const { locale } = useLocale();

  return (
    <header class="sticky top-0 z-40 border-b border-border bg-background">
      <div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <Link to="/" hash="top" class="flex items-center gap-2">
          <IntlayerMark />
          <span class="text-lg font-semibold">Intlayer</span>
        </Link>
        <span aria-hidden="true" class="ms-1 text-neutral/50">
          /
        </span>
        <span class="flex items-center gap-1.5 text-sm text-neutral">
          <TanStackMark class="text-accent" />
          {/* Next to the emblem, the name has no room on a phone */}
          <span class="sr-only sm:not-sr-only">TanStack Start (Solid)</span>
        </span>

        <div class="ms-auto flex items-center gap-2">
          <a
            href={getLocalizedUrl(
              'https://intlayer.org/doc/environment/tanstack-start/solid',
              locale()
            )}
            target="_blank"
            rel="noopener"
            class="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex"
          >
            {content.header.documentation}
            <ArrowUpRightIcon width={14} height={14} />
          </a>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
