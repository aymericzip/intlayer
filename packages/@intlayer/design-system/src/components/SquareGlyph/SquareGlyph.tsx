import type { FC } from 'react';
import {
  getGlyphSquares,
  SQUARE_GLYPHS,
  type SquareGlyphName,
} from './squareGlyph.utils';

/** Distance between two squares, in pixels. */
const CELL_SIZES = { sm: 4, md: 6 } as const;

/** Side of a square, relative to its cell. */
const SQUARE_RATIO = 0.75;

type SquareGlyphProps = {
  name: SquareGlyphName;
  /** `sm` fits a section or a panel, `md` the header of a page. */
  size?: keyof typeof CELL_SIZES;
};

/** Decorative icon drawn in small squares, like the brand patterns. */
export const SquareGlyph: FC<SquareGlyphProps> = ({ name, size = 'md' }) => {
  const rows = SQUARE_GLYPHS[name];
  const cellSize = CELL_SIZES[size];
  const squareSize = cellSize * SQUARE_RATIO;

  return (
    <svg
      aria-hidden
      width={rows[0].length * cellSize}
      height={rows.length * cellSize}
      className="shrink-0 fill-current text-text"
    >
      {getGlyphSquares(name).map(({ column, row, opacity }) => (
        <rect
          key={`${column}-${row}`}
          x={column * cellSize}
          y={row * cellSize}
          width={squareSize}
          height={squareSize}
          opacity={opacity}
        />
      ))}
    </svg>
  );
};
