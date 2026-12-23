import { cn } from '@intlayer/design-system/utils';
import type { FC, KeyboardEvent, PointerEvent, RefObject } from 'react';
import { getKeyboardShare, getPointerShare, SOURCE_SHARE } from './sheetSplit';

type SheetDividerProps = {
  sheetRef: RefObject<HTMLDivElement | null>;
  /** Element whose width the divider sets. */
  controls: string;
  label: string;
  share: number;
  onChange: (share: number) => void;
};

/** Draggable divider of the sheet, also moved with the arrow keys. */
export const SheetDivider: FC<SheetDividerProps> = ({
  sheetRef,
  controls,
  label,
  share,
  onChange,
}) => {
  const isSheetRTL = () =>
    sheetRef.current !== null &&
    getComputedStyle(sheetRef.current).direction === 'rtl';

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = sheetRef.current?.getBoundingClientRect();
    if (!box) return;

    onChange(
      getPointerShare({
        pointerX: event.clientX,
        sheetLeft: box.left,
        sheetWidth: box.width,
        isRTL: isSheetRTL(),
      })
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const nextShare = getKeyboardShare(event.key, share, isSheetRTL());
    if (nextShare === null) return;

    event.preventDefault();
    onChange(nextShare);
  };

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- <hr> takes no focus nor value
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={label}
      aria-controls={controls}
      aria-valuenow={share}
      aria-valuemin={SOURCE_SHARE.min}
      aria-valuemax={SOURCE_SHARE.max}
      onPointerDown={(event) =>
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      onDoubleClick={() => onChange(SOURCE_SHARE.initial)}
      className={cn(
        'group relative z-1 w-px cursor-col-resize touch-pan-y bg-text/15 py-8 outline-none select-none max-md:hidden',
        'before:absolute before:-inset-x-3 before:inset-y-0 before:content-[""]'
      )}
    >
      <span className="sticky top-1/2 flex h-12 w-0 items-center justify-center">
        <span className="h-10 w-2 shrink-0 rounded-full border border-text/20 bg-background transition-colors group-hover:border-text! group-focus-visible:border-text! group-focus-visible:bg-text group-active:bg-text motion-reduce:transition-none" />
      </span>
    </div>
  );
};
