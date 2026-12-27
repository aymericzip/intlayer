'use client';

import { Check, ChevronsUpDown, Globe, GripVertical } from '@components/Icons';
import { usePersistedStore } from '@hooks/usePersistedStore';
import {
  getSortableItemProps,
  getSortableListProps,
  SORTABLE_HANDLE_PROPS,
} from '@hooks/useSortable';
import { getHTMLTextDir, getLocaleName } from '@intlayer/core/localization';
import { ENGLISH } from '@intlayer/types/locales';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { cn } from '@utils/cn';
import { searchItems } from '@utils/searchItems';
import { type FC, useMemo, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Button, type ButtonColor, type ButtonVariant } from '../Button';
import { Container, type ContainerProps } from '../Container';
import { DropDown, type PanelProps } from '../DropDown';
import { Input } from '../Input';
import type { LocaleSwitcherSize } from '../LocaleSwitcherDropDown/LocaleSwitcher';
import { SwitchSelector } from '../SwitchSelector';
import { useLocaleSwitcherContent } from './LocaleSwitcherContentContext';
import { useLocaleReorder } from './useLocaleReorder';

export type LocaleSwitcherContentProps = {
  panelProps?: Omit<PanelProps, 'identifier'>;
  isMultilingual?: boolean;
  /** Border of the locale list container. */
  border?: ContainerProps['border'];
  borderColor?: ContainerProps['borderColor'];
  /** Trigger style. Defaults to a quiet bordered button. */
  variant?: ButtonVariant;
  color?: ButtonColor;
  /** Corner rounding of the locale list container. */
  roundedSize?: ContainerProps['roundedSize'];
  /** `sm` renders a compact trigger, matching the `xs` `SwitchSelector`. */
  size?: LocaleSwitcherSize;
  /** Classes of the trigger, e.g. to match sibling buttons. */
  className?: string;
};

const DROPDOWN_IDENTIFIER = 'locale-switcher-content';

const MAX_LISTED_LOCALES = 2;

/** Short text of the trigger: `EN`, `EN, FR` or `EN, FR +3`. */
export const getSelectedLocalesSummary = (locales: LocalesValues[]): string => {
  const listedLocales = locales
    .slice(0, MAX_LISTED_LOCALES)
    .map((selectedLocale) => selectedLocale.toUpperCase())
    .join(', ');
  const hiddenCount = locales.length - MAX_LISTED_LOCALES;

  return hiddenCount > 0 ? `${listedLocales} +${hiddenCount}` : listedLocales;
};

type MultilingualAvailableLocales = {
  locale: LocalesValues;
  englishName: string;
  currentLocaleName: string;
  ownLocaleName: string;
};

export const LocaleSwitcherContent: FC<LocaleSwitcherContentProps> = ({
  panelProps,
  isMultilingual = true,
  className,
  size = 'md',
  border,
  borderColor,
  roundedSize,
  variant = 'hoverable',
  color = 'text',
}) => {
  const {
    switchTo,
    searchInput,
    localeSwitcherLabel,
    languageListLabel,
    seeAllLocalesSwitch,
    reorderLocale,
  } = useIntlayer('locale-switcher-content');
  // Same frame as the toolbar buttons of this variant
  const isSubtle = variant === 'outline-subtle';
  const inputRef = useRef<HTMLInputElement>(null);
  const { locale } = useLocale();
  const { availableLocales, selectedLocales, setSelectedLocales } =
    useLocaleSwitcherContent();
  const { sortableRef } = useLocaleReorder();

  // 1. Memoize the list construction so it doesn't rebuild every render
  const multilingualAvailableLocales: MultilingualAvailableLocales[] = useMemo(
    () =>
      availableLocales.map((localeEl) => {
        const englishName = getLocaleName(localeEl, ENGLISH);
        const currentLocaleName = getLocaleName(localeEl, locale);
        const ownLocaleName = getLocaleName(localeEl);
        return {
          locale: localeEl,
          englishName,
          currentLocaleName,
          ownLocaleName,
        };
      }),
    [availableLocales, locale]
  );

  // 2. State for Search Query only (Source of Truth)
  const [searchQuery, setSearchQuery] = useState('');

  const [seeAllLocales, setSeeAllLocales] = usePersistedStore(
    'locale-content-selector-see-all-locales',
    false
  );

  // 3. Derive results from Search Query; without one, selected locales come
  // first in their display order (the order they are reordered in)
  const results = useMemo(() => {
    if (searchQuery) {
      return searchItems(
        multilingualAvailableLocales,
        searchQuery,
        (localeItem) => [
          localeItem.ownLocaleName,
          localeItem.englishName,
          localeItem.currentLocaleName,
          localeItem.locale,
        ]
      );
    }

    const selectedItems = selectedLocales.flatMap((selectedLocale) =>
      multilingualAvailableLocales.filter(
        (item) => item.locale === selectedLocale
      )
    );
    const unselectedItems = multilingualAvailableLocales.filter(
      (item) => !selectedLocales.includes(item.locale)
    );

    return [...selectedItems, ...unselectedItems];
  }, [searchQuery, multilingualAvailableLocales, selectedLocales]);

  /** Selected locales are reordered by drag; disabled while searching. */
  const getIsReorderable = (localeItem: LocalesValues) =>
    isMultilingual &&
    !searchQuery &&
    selectedLocales.length > 1 &&
    selectedLocales.includes(localeItem);

  const handleClickLocale = (localeItem: LocalesValues) => {
    if (isMultilingual) {
      if (selectedLocales.includes(localeItem)) {
        if (selectedLocales.length > 1) {
          setSelectedLocales((prev) => prev.filter((el) => el !== localeItem));
        }
      } else {
        setSelectedLocales((prev) => [...prev, localeItem]);
      }
    } else {
      setSelectedLocales([localeItem]);
    }
  };

  const handleSeeAllLocales = (value: boolean) => {
    setSeeAllLocales(value);
    setSearchQuery('');

    if (value) {
      setSelectedLocales(availableLocales);
    } else {
      setSelectedLocales([locale]);
    }
  };

  return (
    <nav aria-label={localeSwitcherLabel.value}>
      <DropDown identifier={DROPDOWN_IDENTIFIER}>
        <DropDown.Trigger
          identifier={DROPDOWN_IDENTIFIER}
          label={localeSwitcherLabel.value}
          variant={variant}
          color={color}
          size={isSubtle ? 'custom' : size}
          roundedSize={isSubtle ? 'sm' : undefined}
          className={cn(
            isSubtle && 'text-sm',
            variant === 'hoverable' &&
              'rounded-xl border border-solid border-neutral/30 bg-card/50 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl',
            size === 'sm' ? 'px-2.5' : 'h-9 px-3',
            className
          )}
        >
          <div className="flex items-center gap-2">
            <Globe
              className={cn('shrink-0', size === 'sm' ? 'size-3.5' : 'size-4')}
            />
            <bdi dir="ltr" className="whitespace-nowrap">
              {getSelectedLocalesSummary(selectedLocales)}
            </bdi>
            <ChevronsUpDown className="size-3.5 shrink-0 opacity-50" />
          </div>
        </DropDown.Trigger>

        <DropDown.Panel
          identifier={DROPDOWN_IDENTIFIER}
          isOverable
          isFocusable
          align="end"
          {...panelProps}
        >
          <Container
            className="max-h-[60vh] min-w-28"
            separator="y"
            transparency="xs"
            border={border ?? true}
            roundedSize={roundedSize ?? '2xl'}
            borderColor={borderColor ?? 'neutral'}
            isScrollable
            header={
              <>
                {isMultilingual && (
                  <div className="m-auto p-2">
                    <SwitchSelector
                      defaultValue={seeAllLocales} // Ensure this uses the persisted state
                      onChange={handleSeeAllLocales}
                      shape="squircle"
                      size="sm"
                      className="w-80! max-w-[calc(100vw-4rem)]"
                      itemClassName="h-auto min-h-7.5 py-1 text-balance whitespace-normal"
                      choices={[
                        {
                          content: seeAllLocalesSwitch.true.value,
                          value: true,
                        },
                        {
                          content: seeAllLocalesSwitch.false.value,
                          value: false,
                        },
                      ]}
                    />
                  </div>
                )}
                {!(isMultilingual && seeAllLocales) && (
                  <div className="p-2">
                    <Input
                      type="search"
                      aria-label={searchInput.ariaLabel.value}
                      placeholder={searchInput.placeholder.value}
                      // Update search query state directly
                      onChange={(e) => setSearchQuery(e.target.value)}
                      ref={inputRef}
                    />
                  </div>
                )}
              </>
            }
          >
            {/* Kept in "see all" mode too, where it only reorders */}
            <ol
              ref={sortableRef}
              {...getSortableListProps('locales')}
              aria-label={languageListLabel.value}
              className="relative p-1"
            >
              {results.map(
                ({ locale: localeItem, currentLocaleName, ownLocaleName }) => (
                  <li
                    key={localeItem}
                    {...(getIsReorderable(localeItem)
                      ? getSortableItemProps(localeItem)
                      : {})}
                    className="px-1.5 py-1"
                  >
                    <Button
                      {...(getIsReorderable(localeItem)
                        ? {
                            ...SORTABLE_HANDLE_PROPS,
                            title: reorderLocale.value,
                          }
                        : {})}
                      onClick={() => handleClickLocale(localeItem)}
                      label={`${switchTo} ${currentLocaleName}`}
                      disabled={
                        !(availableLocales ?? availableLocales).includes(
                          localeItem
                        )
                      }
                      isActive={selectedLocales.includes(localeItem)}
                      variant="hoverable"
                      color="text"
                      isFullWidth
                      textAlign="left"
                      size="sm"
                    >
                      <div className="flex flex-row items-center justify-between gap-3 px-2 py-1">
                        {getIsReorderable(localeItem) && (
                          <GripVertical
                            aria-hidden
                            className="size-3.5 shrink-0 cursor-grab text-neutral"
                          />
                        )}
                        {isMultilingual && (
                          <div className="w-4">
                            {selectedLocales.includes(localeItem) && (
                              <Check className="size-full" />
                            )}
                          </div>
                        )}
                        <div className="flex flex-1 flex-row items-center justify-between gap-3 px-2 py-1">
                          <div className="flex flex-col text-nowrap">
                            <span
                              dir={getHTMLTextDir(localeItem)}
                              lang={localeItem}
                            >
                              {ownLocaleName}
                            </span>
                            <span className="text-xs text-neutral">
                              {currentLocaleName}
                            </span>
                          </div>
                          <span className="text-sm text-neutral">
                            {localeItem.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </Button>
                  </li>
                )
              )}
            </ol>
          </Container>
        </DropDown.Panel>
      </DropDown>
    </nav>
  );
};
