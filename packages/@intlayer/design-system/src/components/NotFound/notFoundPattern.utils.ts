/** "404", one character per block of `BLOCK_SIZE` squares. */
const NUMBER_BITMAP = [
  '##...##...#####...##...##',
  '##...##..#######..##...##',
  '##...##..##...##..##...##',
  '##...##..##...##..##...##',
  '##...##..##...##..##...##',
  '#######..##...##..#######',
  '#######..##...##..#######',
  '.....##..##...##.......##',
  '.....##..#######.......##',
  '.....##...#####........##',
] as const;

/** Side of a block of the bitmap, in squares. */
const BLOCK_SIZE = 2;

/** Size of the number, in squares. */
export const NUMBER_COLUMN_COUNT = NUMBER_BITMAP[0].length * BLOCK_SIZE;
export const NUMBER_ROW_COUNT = NUMBER_BITMAP.length * BLOCK_SIZE;

/** Where the text starts in the height of the page: the number ends above. */
export const TEXT_TOP_RATIO = 0.55;

/** Space between the number and the text, in pixels. */
const TEXT_GAP = 40;

/** Distance at which the light stops having an effect, in squares. */
const LIGHT_RADIUS = 17;

/** Durations of the two swings that make the path of the light, in ms. */
const LIGHT_X_DURATION = 9000;
const LIGHT_Y_DURATION = 5600;

/** Time for one square to appear, in ms. */
const APPEARANCE_DURATION = 450;

/** Distance between two squares: the number must fit in the page. */
export const getCellSize = (canvasWidth: number): number => {
  if (canvasWidth < 640) return 6;
  if (canvasWidth < 1024) return 10;
  return 14;
};

type Grid = {
  columnCount: number;
  rowCount: number;
  cellSize: number;
};

/** First square of the number: centered, right above the text. */
export const getNumberPlacement = ({
  columnCount,
  rowCount,
  cellSize,
}: Grid): { firstColumn: number; firstRow: number } => ({
  firstColumn: Math.round((columnCount - NUMBER_COLUMN_COUNT) / 2),
  firstRow: Math.max(
    0,
    Math.floor(rowCount * TEXT_TOP_RATIO - TEXT_GAP / cellSize) -
      NUMBER_ROW_COUNT
  ),
});

/** Whether a square, placed from the start of the number, is part of it. */
export const isNumberSquare = (column: number, row: number): boolean =>
  NUMBER_BITMAP[Math.floor(row / BLOCK_SIZE)]?.[
    Math.floor(column / BLOCK_SIZE)
  ] === '#';

/**
 * Light received by a square: 1 in the center of the light, 0 away from it.
 * The light swings around the number, as if it was looking for the page.
 *
 * @param column - Position from the start of the number, in squares.
 * @param row - Position from the top of the number, in squares.
 */
export const getLightLevel = (
  column: number,
  row: number,
  time: number
): number => {
  const lightColumn =
    NUMBER_COLUMN_COUNT *
    (0.5 - 0.55 * Math.cos((2 * Math.PI * time) / LIGHT_X_DURATION));
  const lightRow =
    NUMBER_ROW_COUNT *
    (0.5 + 0.45 * Math.sin((2 * Math.PI * time) / LIGHT_Y_DURATION));
  const distance = Math.hypot(column - lightColumn, row - lightRow);

  return distance >= LIGHT_RADIUS
    ? 0
    : (Math.cos((distance / LIGHT_RADIUS) * Math.PI) + 1) / 2;
};

/** Progress of a square appearing, in [0, 1], slower at the end. */
export const getAppearanceProgress = (elapsedTime: number): number => {
  const ratio = Math.min(1, Math.max(0, elapsedTime / APPEARANCE_DURATION));
  return 1 - (1 - ratio) ** 3;
};
