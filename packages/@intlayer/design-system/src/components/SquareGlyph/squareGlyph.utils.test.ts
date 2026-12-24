import { describe, expect, it } from 'bun:test';
import {
  getGlyphSquares,
  SQUARE_GLYPHS,
  type SquareGlyphName,
} from './squareGlyph.utils';

const GLYPH_NAMES = Object.keys(SQUARE_GLYPHS) as SquareGlyphName[];

describe('SQUARE_GLYPHS', () => {
  it.each(GLYPH_NAMES)('draws %s on rows of the same width', (name) => {
    const rows: readonly string[] = SQUARE_GLYPHS[name];

    expect(new Set(rows.map((row) => row.length)).size).toBe(1);
    expect(rows.every((row) => /^[.#]+$/.test(row))).toBe(true);
  });
});

describe('getGlyphSquares', () => {
  it('returns one visible square per mark', () => {
    const squares = getGlyphSquares('check');
    const markCount = SQUARE_GLYPHS.check.join('').replaceAll('.', '').length;

    expect(squares).toHaveLength(markCount);
    expect(squares[0]).toMatchObject({ column: 10, row: 0 });
    expect(
      squares.every(({ opacity }) => opacity >= 0.55 && opacity <= 1)
    ).toBe(true);
  });
});
