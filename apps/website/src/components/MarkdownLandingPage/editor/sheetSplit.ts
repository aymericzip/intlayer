/** Bounds and step of the source side, in percent of the sheet width. */
export const SOURCE_SHARE = { min: 25, max: 75, initial: 50, step: 5 } as const;

/** Keeps the share between its bounds, rounded to a whole percent. */
export const clampSourceShare = (share: number): number =>
  Math.round(Math.min(SOURCE_SHARE.max, Math.max(SOURCE_SHARE.min, share)));

type PointerSplit = {
  pointerX: number;
  sheetLeft: number;
  sheetWidth: number;
  isRTL: boolean;
};

/** Share of the source for a pointer position, the source being at the start. */
export const getPointerShare = ({
  pointerX,
  sheetLeft,
  sheetWidth,
  isRTL,
}: PointerSplit): number => {
  const share = ((pointerX - sheetLeft) / sheetWidth) * 100;

  return clampSourceShare(isRTL ? 100 - share : share);
};

/** Share after a key press on the divider, or `null` for any other key. */
export const getKeyboardShare = (
  key: string,
  share: number,
  isRTL: boolean
): number | null => {
  const forwardKey = isRTL ? 'ArrowLeft' : 'ArrowRight';
  const backwardKey = isRTL ? 'ArrowRight' : 'ArrowLeft';

  if (key === forwardKey) return clampSourceShare(share + SOURCE_SHARE.step);
  if (key === backwardKey) return clampSourceShare(share - SOURCE_SHARE.step);
  if (key === 'Home') return SOURCE_SHARE.min;
  if (key === 'End') return SOURCE_SHARE.max;

  return null;
};
