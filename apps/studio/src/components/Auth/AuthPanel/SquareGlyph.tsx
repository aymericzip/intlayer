import type { FC } from 'react';
import {
  getGlyphSquares,
  SQUARE_GLYPHS,
  type SquareGlyphName,
} from './squareGlyph.utils';

/** Distance between two squares, then the side of a square, in pixels. */
const CELL_SIZE = 6;
const SQUARE_SIZE = 4.5;

type SquareGlyphProps = {
  name: SquareGlyphName;
};

/** Decorative icon drawn in small squares, like the brand patterns. */
export const SquareGlyph: FC<SquareGlyphProps> = ({ name }) => {
  const rows = SQUARE_GLYPHS[name];

  return (
    <svg
      aria-hidden
      width={rows[0].length * CELL_SIZE}
      height={rows.length * CELL_SIZE}
      className="shrink-0 fill-current text-text"
    >
      {getGlyphSquares(name).map(({ column, row, opacity }) => (
        <rect
          key={`${column}-${row}`}
          x={column * CELL_SIZE}
          y={row * CELL_SIZE}
          width={SQUARE_SIZE}
          height={SQUARE_SIZE}
          opacity={opacity}
        />
      ))}
    </svg>
  );
};
