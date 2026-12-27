'use client';

import { Button } from '@components/Button';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  WandSparkles,
  X,
} from '@components/Icons';
import { LocaleSwitcherContent } from '@components/LocaleSwitcherContentDropDown';
import { cn } from '@utils/cn';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { TextEditor } from '../ContentEditorView/TextEditor';
import { useContentGrid } from './ContentGridContext';
import {
  type ContentRow,
  getCellId,
  SHARED_CELL_KEY,
} from './flattenContentRows';
import {
  AI_BORDER_CLASS_NAME,
  AI_SURFACE_CLASS_NAME,
  AI_TEXT_CLASS_NAME,
} from './StatusDot';
import { TypeBadge } from './TypeBadge';

export type FocusPaneProps = {
  row: ContentRow;
  /** Locale (or shared key) the pane was opened on. */
  cellKey: string;
  /** Narrow layouts replace the list with the pane and show a back button. */
  isNarrow: boolean;
  onClose: () => void;
  isFullWidth?: boolean;
  /** Shows the full width button when set. */
  onToggleFullWidth?: () => void;
};

/**
 * Full editor for one field. Reuses the recursive {@link TextEditor}, so
 * markdown, html, file, nested and insertion editors behave as before.
 */
export const FocusPane: FC<FocusPaneProps> = ({
  row,
  cellKey,
  isNarrow,
  onClose,
  isFullWidth = false,
  onToggleFullWidth,
}) => {
  const {
    dictionary,
    aiCellIds,
    acceptAICell,
    revertAICell,
    getStatus,
    isStructureEditable,
  } = useContentGrid();
  const content = useIntlayer('content-grid');

  const fullWidthLabel = (
    isFullWidth ? content.exitFullWidth : content.fullWidth
  ).value;

  const focusedCell = row.cells[cellKey] ?? Object.values(row.cells)[0];
  // The locales of a translation are locked one by one, in their own column
  const isLocked =
    !row.isLocalized &&
    (row.kind === 'group'
      ? !isStructureEditable
      : getStatus(row, SHARED_CELL_KEY) === 'locked');
  const section = row.rootKeyPath ? row.rootNode : focusedCell?.value;
  const keyPath = row.rootKeyPath ?? focusedCell?.keyPath ?? [];

  const aiCellIdsOfRow = Object.keys(row.cells)
    .map((key) => getCellId(row.id, key))
    .filter((cellId) => aiCellIds.has(cellId));

  return (
    <section
      aria-label={row.id}
      className="flex h-full min-h-0 w-full min-w-0 flex-col"
    >
      <header className="flex items-center gap-2 border-b border-neutral/20 px-3 py-2">
        {isNarrow && (
          <Button
            label={content.backToList.value}
            variant="hoverable"
            color="text"
            size="icon-md"
            Icon={ArrowLeft}
            onClick={onClose}
          />
        )}
        <span
          dir="ltr"
          className="min-w-0 truncate font-mono text-sm font-semibold"
          title={row.id}
        >
          {row.id}
        </span>
        <TypeBadge row={row} />
        {isNarrow && row.isLocalized && (
          // The grid toolbar is hidden while the pane is open on narrow layouts
          <div className="ms-auto shrink-0">
            <LocaleSwitcherContent variant="outline-subtle" />
          </div>
        )}
        {!isNarrow && (
          <div className="ms-auto flex shrink-0 items-center gap-1">
            {onToggleFullWidth && (
              <Button
                label={fullWidthLabel}
                title={fullWidthLabel}
                variant="hoverable"
                color="text"
                size="icon-md"
                Icon={isFullWidth ? Minimize2 : Maximize2}
                aria-pressed={isFullWidth}
                onClick={onToggleFullWidth}
              />
            )}
            <Button
              label={content.close.value}
              variant="hoverable"
              color="text"
              size="icon-md"
              Icon={X}
              onClick={onClose}
            />
          </div>
        )}
      </header>

      {aiCellIdsOfRow.length > 0 && (
        <div
          className={cn(
            'flex flex-wrap items-center gap-2 border-b px-3 py-2 text-sm',
            AI_BORDER_CLASS_NAME,
            AI_SURFACE_CLASS_NAME,
            AI_TEXT_CLASS_NAME
          )}
        >
          <WandSparkles className="size-4 shrink-0" />
          <span className="flex-1">{content.aiBanner}</span>
          <Button
            label={content.revert.value}
            variant="outline"
            color="text"
            size="sm"
            onClick={() => aiCellIdsOfRow.forEach(revertAICell)}
          >
            {content.revert}
          </Button>
          <Button
            label={content.accept.value}
            color="text"
            size="sm"
            onClick={() => aiCellIdsOfRow.forEach(acceptAICell)}
          >
            {content.accept}
          </Button>
        </div>
      )}

      <div
        className="min-h-0 flex-1 overflow-y-auto p-3"
        title={isLocked ? content.lockedTooltip.value : undefined}
      >
        {focusedCell && (
          <div inert={isLocked} className={cn(isLocked && 'opacity-60')}>
            <TextEditor
              key={`${dictionary.localId}:${row.id}`}
              dictionary={dictionary}
              section={section}
              keyPath={keyPath}
            />
          </div>
        )}
      </div>
    </section>
  );
};
