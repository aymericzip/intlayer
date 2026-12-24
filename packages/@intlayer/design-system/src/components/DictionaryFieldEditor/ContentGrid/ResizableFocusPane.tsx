'use client';

import { useLocaleSwitcherContent } from '@components/LocaleSwitcherContentDropDown';
import { WithResizer } from '@components/WithResizer';
import { cn } from '@utils/cn';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { TranslationColumnsContext } from '../ContentEditorView/TranslationColumns';
import { FocusPane, type FocusPaneProps } from './FocusPane';

const PANE_INITIAL_WIDTH_PX = 560;
const PANE_MIN_WIDTH_PX = 320;

/**
 * Focus pane beside the grid. Dragging its edge widens it, up to covering the
 * whole grid, and the locales of the field are edited side by side.
 */
export const ResizableFocusPane: FC<
  Pick<FocusPaneProps, 'row' | 'cellKey' | 'onClose'>
> = ({ row, cellKey, onClose }) => {
  const { resizePane } = useIntlayer('content-grid');
  const { selectedLocales } = useLocaleSwitcherContent();
  const [isMaximized, setIsMaximized] = useState(false);
  const [requestedLocale, setExpandedLocale] = useState<string>();

  // Ignored once the locale is filtered out or the opened field has none
  const expandedLocale =
    row.isLocalized && selectedLocales.map(String).includes(requestedLocale!)
      ? requestedLocale
      : undefined;
  const isFullWidth = isMaximized || expandedLocale !== undefined;

  const toggleFullWidth = () => {
    setIsMaximized(!isFullWidth);
    setExpandedLocale(undefined);
  };

  const columnsLayout = useMemo(
    () => ({
      focusedLocale: cellKey,
      expandedLocale,
      onExpandedLocaleChange: setExpandedLocale,
    }),
    [cellKey, expandedLocale]
  );

  return (
    <WithResizer
      initialWidth={PANE_INITIAL_WIDTH_PX}
      minWidth={PANE_MIN_WIDTH_PX}
      handlePosition="left"
      isHandleVisible
      handleSize="sm"
      style={false}
      aria-label={resizePane.value}
      className={cn(
        'h-auto min-h-0 max-w-full',
        isFullWidth && 'w-full! [&>[role=slider]]:hidden'
      )}
    >
      <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral/20">
        <TranslationColumnsContext.Provider value={columnsLayout}>
          <FocusPane
            row={row}
            cellKey={cellKey}
            isNarrow={false}
            onClose={onClose}
            isFullWidth={isFullWidth}
            onToggleFullWidth={toggleFullWidth}
          />
        </TranslationColumnsContext.Provider>
      </div>
    </WithResizer>
  );
};
