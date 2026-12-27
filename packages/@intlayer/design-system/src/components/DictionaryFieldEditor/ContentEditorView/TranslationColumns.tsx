'use client';

import { Button } from '@components/Button';
import { Maximize2, Minimize2 } from '@components/Icons';
import { WithResizer } from '@components/WithResizer';
import { getLocaleName } from '@intlayer/core/localization';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { cn } from '@utils/cn';
import {
  createContext,
  type FC,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';

const COLUMN_INITIAL_WIDTH_PX = 320;
const COLUMN_MIN_WIDTH_PX = 224;

export type TranslationColumnsLayout = {
  /** Locale the editor was opened on, scrolled into view. */
  focusedLocale?: string;
  /** Locale taking all the room; the other ones are hidden. */
  expandedLocale: string | undefined;
  onExpandedLocaleChange: (locale: string | undefined) => void;
};

/**
 * Set by the containers wide enough to show the locales of a translation side
 * by side. Without it, they are stacked.
 */
export const TranslationColumnsContext =
  createContext<TranslationColumnsLayout | null>(null);

export const useTranslationColumns = () =>
  useContext(TranslationColumnsContext);

type TranslationColumnsProps = TranslationColumnsLayout & {
  locales: string[];
  renderLocale: (locale: string) => ReactNode;
};

/** Locales of a translation side by side, in columns of adjustable width. */
export const TranslationColumns: FC<TranslationColumnsProps> = ({
  locales,
  renderLocale,
  focusedLocale,
  expandedLocale,
  onExpandedLocaleChange,
}) => {
  const { locale: interfaceLocale } = useLocale();
  const { fullWidth, exitFullWidth, resizeColumn } =
    useIntlayer('content-grid');
  const columnsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focusedLocale) return;

    columnsRef.current
      ?.querySelector(`[data-locale-column="${focusedLocale}"]`)
      ?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  }, [focusedLocale]);

  return (
    <div ref={columnsRef} className="flex w-full items-stretch overflow-x-auto">
      {locales.map((locale, index) => {
        const localeName = getLocaleName(
          locale as LocalesValues,
          interfaceLocale
        );
        const isExpanded = locale === expandedLocale;
        // Hidden rather than unmounted, so no pending edit is lost
        const isHidden = expandedLocale !== undefined && !isExpanded;
        const toggleLabel = (isExpanded ? exitFullWidth : fullWidth).value;

        const column = (
          <div
            data-locale-column={locale}
            className="group/column flex h-full min-w-0 flex-col gap-2 p-1"
          >
            <div className="flex min-h-7 items-center justify-between gap-2 text-xs">
              <span className="truncate">{localeName}</span>
              {locales.length > 1 && (
                <Button
                  label={`${toggleLabel} (${localeName})`}
                  title={toggleLabel}
                  Icon={isExpanded ? Minimize2 : Maximize2}
                  variant="hoverable"
                  color="text"
                  size="icon-sm"
                  aria-pressed={isExpanded}
                  onClick={() =>
                    onExpandedLocaleChange(isExpanded ? undefined : locale)
                  }
                  className={cn(
                    'shrink-0 transition-opacity',
                    !isExpanded &&
                      'opacity-0 group-focus-within/column:opacity-100 group-hover/column:opacity-100 pointer-coarse:opacity-100'
                  )}
                />
              )}
            </div>
            {renderLocale(locale)}
          </div>
        );

        // The last column takes the remaining room
        if (index === locales.length - 1) {
          return (
            <div
              key={locale}
              className={cn('min-w-56 flex-1', isHidden && 'hidden')}
            >
              {column}
            </div>
          );
        }

        return (
          <WithResizer
            key={locale}
            initialWidth={COLUMN_INITIAL_WIDTH_PX}
            minWidth={COLUMN_MIN_WIDTH_PX}
            isHandleVisible
            handleSize="sm"
            style={false}
            aria-label={`${resizeColumn.value} (${localeName})`}
            className={cn(
              'h-auto max-w-none',
              isExpanded && 'w-full! [&>[role=slider]]:hidden',
              isHidden && 'hidden'
            )}
          >
            {column}
          </WithResizer>
        );
      })}
    </div>
  );
};
