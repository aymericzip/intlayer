import { getLocaleName, getLocalizedUrl, localeMap } from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { ArrowUpRightIcon, IntlayerMark, RemixMark } from '../ui/public/icons';
import { type CanonicalLocation, getLocaleSwitch } from './localeSwitch';
import { LocaleSwitcher } from './public/LocaleSwitcher';
import { ThemeToggle } from './public/ThemeToggle';

/** Page of the Remix 3 guide on intlayer.org. */
export const REMIX_GUIDE_URL = 'https://intlayer.org/doc/environment/remix-3';

type HeaderProps = {
  /** The page, without its locale prefix. */
  canonicalLocation: CanonicalLocation;
};

/** Sticky bar with the logo, the framework, the docs, the locale and the theme. */
export const Header = (handle: Handle<HeaderProps>) => () => {
  const { header } = useIntlayer('showcase');
  const { locale: currentLocale } = useLocale();

  return (
    <header class="sticky top-0 z-40 border-b border-border bg-background">
      <div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <a href="#top" class="flex items-center gap-2">
          <IntlayerMark />
          <span class="text-lg font-semibold">Intlayer</span>
        </a>
        <span aria-hidden="true" class="ms-1 text-neutral/50">
          /
        </span>
        <span class="flex items-center gap-1.5 text-sm text-neutral">
          <RemixMark class="text-accent" />
          <span class="sr-only sm:not-sr-only">Remix</span>
        </span>

        <div class="ms-auto flex items-center gap-2">
          <a
            href={getLocalizedUrl(REMIX_GUIDE_URL, currentLocale)}
            target="_blank"
            rel="noopener"
            class="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex"
          >
            {header.documentation}
            <ArrowUpRightIcon size={14} />
          </a>
          <LocaleSwitcher
            label={header.localeSwitcherLabel}
            currentLocale={currentLocale}
            locales={localeMap(({ locale }) => ({
              locale,
              ownName: getLocaleName(locale),
              localizedName: getLocaleName(locale, currentLocale),
              ...getLocaleSwitch(handle.props.canonicalLocation, locale),
            }))}
          />
          <ThemeToggle label={header.themeToggleLabel} />
        </div>
      </div>
    </header>
  );
};
