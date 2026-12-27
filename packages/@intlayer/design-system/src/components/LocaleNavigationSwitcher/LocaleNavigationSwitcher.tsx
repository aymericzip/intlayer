'use client';

import { ChevronDown, Globe, Search } from '@components/Icons';
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
} from '@intlayer/core/localization';
import { cn } from '@utils/cn';
import { playSound } from '@utils/playSound';
import {
  type ComponentType,
  type FC,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { setLocaleInStorage, useIntlayer, useLocale } from 'react-intlayer';
import { useItemSelector } from '../../hooks/useItemSelector';
import { useLocaleSearch } from '../../hooks/useLocaleSearch';
import { Container } from '../Container';
import { DropDown, type PanelProps } from '../DropDown';
import { Input } from '../Input';
import { isModifiedClick, type LinkProps } from '../Link';
import { ScrollFade } from '../ScrollFade';

type LocaleLinkProps = Pick<
  LinkProps,
  | 'children'
  | 'id'
  | 'label'
  | 'locale'
  | 'isActive'
  | 'variant'
  | 'color'
  | 'className'
  | 'onClick'
> & {
  to: string;
  replace: boolean;
  preload: 'intent';
};

export type LocaleNavigationSwitcherSize = 'sm' | 'md';

/**
 * `md` keeps its text and icons in pixels, like the icons of the navbar buttons
 * next to it, so they stay aligned in the apps with a smaller root font size.
 */
const sizeClassNames: Record<
  LocaleNavigationSwitcherSize,
  { trigger: string; globe: string; chevron: string }
> = {
  sm: {
    trigger: 'h-8 gap-1.5 px-2.5 text-sm',
    globe: 'size-4',
    chevron: 'size-3.5',
  },
  md: {
    trigger: 'h-[calc(20px+0.75rem)] gap-[6px] px-[10px] text-[14px]',
    globe: 'size-[16px]',
    chevron: 'size-[14px]',
  },
};

export type LocaleNavigationSwitcherProps = {
  Link: ComponentType<LocaleLinkProps>;
  pathname: string;
  fullLocaleName?: boolean;
  /** `md` matches the navbar buttons, `sm` scales with the root font size. */
  size?: LocaleNavigationSwitcherSize;
  panelProps?: Omit<PanelProps, 'identifier'>;
};

/** Switches the current route's locale using the application's localized links. */
export const LocaleNavigationSwitcher: FC<LocaleNavigationSwitcherProps> = ({
  Link,
  pathname,
  fullLocaleName = false,
  size = 'md',
  panelProps,
}) => {
  const {
    switchTo,
    searchInput,
    localeSwitcherLabel,
    languageListLabel,
    defaultLocaleName,
  } = useIntlayer('locale-navigation-switcher');
  const inputRef = useRef<HTMLInputElement>(null);

  const { locale, availableLocales, setLocale } = useLocale();
  const identifier = useId();
  const getLocaleOptionId = (locale: string) => `${identifier}-${locale}`;

  // The current path in whatever locale's rewrite alias it is viewed under
  // (`/doc/リリース/v8`). Each `Link` re-localizes it for its target locale —
  // `getLocalizedUrl` resolves the alias to its canonical path first.
  const pathWithoutLocale = getPathWithoutLocale(pathname, availableLocales);
  const {
    searchResults,
    handleSearch,
    highlightedLocale,
    setItemElement,
    handleKeyDown,
  } = useLocaleSearch(availableLocales, locale);

  // One background slides to the pointed locale, then back to the current one
  const [hoveredLocale, setHoveredLocale] = useState<string | null>(null);
  const indicatedLocale = hoveredLocale ?? highlightedLocale ?? locale;
  const localeItemsRef = useRef<HTMLLIElement[]>([]);
  const { choiceIndicatorPosition, scheduleMeasurement } = useItemSelector(
    localeItemsRef,
    {
      selector: (item) => item?.getAttribute('data-indicator') === 'true',
      orientation: 'vertical',
    }
  );

  // A search moves the items, or replaces them
  useEffect(scheduleMeasurement, [
    scheduleMeasurement,
    searchResults,
    indicatedLocale,
  ]);

  const localeName = locale
    ? fullLocaleName
      ? getLocaleName(locale)
      : locale.toUpperCase()
    : defaultLocaleName.value;

  return (
    <div className="flex text-foreground">
      <DropDown identifier={identifier}>
        <DropDown.Trigger
          identifier={identifier}
          label={localeSwitcherLabel.value}
          size="custom"
          color="custom"
          roundedSize="full"
          className="ring-text/20"
          onClick={() => inputRef.current?.focus()}
        >
          <span
            className={cn(
              'flex items-center rounded-full border-[1.3px] border-text/20 transition-colors duration-300 group-focus-within/dropdown:border-text/40 group-hover/dropdown:border-text/40 motion-reduce:transition-none',
              sizeClassNames[size].trigger
            )}
          >
            <Globe
              className={cn(
                'shrink-0 max-[400px]:hidden',
                sizeClassNames[size].globe
              )}
              aria-hidden="true"
            />
            <span suppressHydrationWarning>{localeName}</span>
            <ChevronDown
              className={cn(
                'shrink-0 text-muted-foreground transition-transform duration-300 group-focus-within/dropdown:rotate-180 group-hover/dropdown:rotate-180 motion-reduce:transition-none',
                sizeClassNames[size].chevron
              )}
              aria-hidden="true"
            />
          </span>
        </DropDown.Trigger>

        <DropDown.Panel
          identifier={identifier}
          isOverable
          isFocusable
          align="end"
          {...panelProps}
        >
          <Container
            className="max-h-[min(80vh,28rem)] w-50 sm:w-64"
            border
            borderColor="neutral"
            separator="y"
            roundedSize="2xl"
            transparency="xs"
          >
            <div className="flex shrink-0 items-center py-1 ps-3.5 pe-1.5">
              <Search
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                variant="invisible"
                className="min-w-0 text-ellipsis"
                type="search"
                aria-label={searchInput.ariaLabel.value}
                placeholder={searchInput.placeholder.value}
                onChange={(e) => handleSearch(e.target.value)}
                onKeyDown={(event) => {
                  // The keyboard takes over from a resting pointer
                  setHoveredLocale(null);
                  handleKeyDown(event);
                }}
                aria-activedescendant={
                  highlightedLocale
                    ? getLocaleOptionId(highlightedLocale)
                    : undefined
                }
                ref={inputRef}
              />
            </div>
            <ScrollFade className="min-h-0 flex-1">
              <ul
                className="relative isolate flex flex-col gap-0.5 p-1.5"
                aria-label={languageListLabel.value}
                onMouseLeave={() => setHoveredLocale(null)}
              >
                {choiceIndicatorPosition && (
                  <li
                    role="presentation"
                    data-testid="locale-indicator"
                    className="pointer-events-none absolute inset-x-1.5 -z-1 rounded-xl bg-text/10 transition-[top,height,opacity] duration-300 ease-in-out [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl motion-reduce:transition-none"
                    style={choiceIndicatorPosition}
                  />
                )}
                {searchResults.map(
                  (
                    { locale: localeItem, currentLocaleName, ownLocaleName },
                    index
                  ) => (
                    <li
                      key={localeItem}
                      ref={(element) => {
                        setItemElement(index, element);
                        localeItemsRef.current[index] = element!;
                      }}
                      data-indicator={localeItem === indicatedLocale}
                      onMouseEnter={() => setHoveredLocale(localeItem)}
                    >
                      <Link
                        id={getLocaleOptionId(localeItem)}
                        label={switchTo({ locale: currentLocaleName }).value}
                        to={pathWithoutLocale}
                        locale={localeItem}
                        isActive={locale === localeItem}
                        variant="hoverable"
                        color="text"
                        // The sliding indicator draws the background
                        className="hover:bg-transparent aria-[current]:bg-transparent"
                        // The closed panel still intersects the viewport:
                        // `viewport` would download the page in every locale
                        preload="intent"
                        replace
                        onClick={(event) => {
                          // Modified clicks open a new tab: keep this tab's locale
                          if (isModifiedClick(event)) return;

                          // The committed route supplies the locale to IntlayerProvider.
                          setLocale(localeItem);
                          playSound('locale');
                        }}
                      >
                        <div className="flex items-center justify-between gap-6 px-2.5 py-1.5">
                          <div className="flex flex-col text-nowrap">
                            <span
                              className="text-sm font-medium"
                              dir={getHTMLTextDir(localeItem)}
                              lang={localeItem}
                              suppressHydrationWarning
                            >
                              {ownLocaleName}
                            </span>
                            <span
                              className="text-xs text-muted-foreground"
                              suppressHydrationWarning
                            >
                              {currentLocaleName}
                            </span>
                          </div>
                          {/* The filled code marks the current locale */}
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-xs text-nowrap',
                              locale === localeItem
                                ? 'bg-text font-medium text-text-opposite'
                                : 'text-muted-foreground'
                            )}
                          >
                            {localeItem.toUpperCase()}
                          </span>
                        </div>
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </ScrollFade>
          </Container>
        </DropDown.Panel>
      </DropDown>
    </div>
  );
};
