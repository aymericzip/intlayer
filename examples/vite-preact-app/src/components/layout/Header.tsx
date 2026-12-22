import { getLocalizedUrl } from 'intlayer';
import type { FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { ArrowUpRightIcon, IntlayerMark, PreactMark } from '../ui/icons';
import { LocaleSwitcher } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';

/** Sticky bar with the logo, the framework, the docs, the locale and the theme. */
export const Header: FunctionComponent = () => {
  const { header } = useIntlayer('showcase');
  const { locale } = useLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2">
          <IntlayerMark />
          <span className="text-lg font-semibold">Intlayer</span>
        </a>
        <span aria-hidden className="ms-1 text-neutral/50">
          /
        </span>
        <span className="flex items-center gap-1.5 text-sm text-neutral">
          <PreactMark className="text-accent" />
          <span className="sr-only sm:not-sr-only">Preact</span>
        </span>

        <div className="ms-auto flex items-center gap-2">
          <a
            href={getLocalizedUrl(
              'https://intlayer.org/doc/environment/vite-and-preact',
              locale
            )}
            target="_blank"
            rel="noopener"
            className="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex"
          >
            {header.documentation}
            <ArrowUpRightIcon width={14} height={14} />
          </a>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
