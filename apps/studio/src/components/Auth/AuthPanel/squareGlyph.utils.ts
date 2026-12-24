/** Icons of the authentication pages: each `#` is a square. */
export const SQUARE_GLYPHS = {
  key: [
    '..####.......',
    '.##..##......',
    '##....#######',
    '##....#######',
    '.##..##..#.#.',
    '..####...#.#.',
  ],
  lock: [
    '...#####...',
    '..#.....#..',
    '..#.....#..',
    '..#.....#..',
    '###########',
    '###########',
    '#####.#####',
    '#####.#####',
    '###########',
    '###########',
  ],
  user: [
    '...#####...',
    '..#######..',
    '..#######..',
    '..#######..',
    '...#####...',
    '...........',
    '.#########.',
    '###########',
    '###########',
  ],
  envelope: [
    '#############',
    '##.........##',
    '#.#.......#.#',
    '#..#.....#..#',
    '#...#...#...#',
    '#....###....#',
    '#...........#',
    '#############',
  ],
  shield: [
    '###########',
    '#.........#',
    '#.......#.#',
    '#......#..#',
    '#.#...#...#',
    '#..#.#....#',
    '#...#.....#',
    '.#.......#.',
    '..#.....#..',
    '...#...#...',
    '....###....',
  ],
  clock: [
    '...#####...',
    '..#.....#..',
    '.#...#...#.',
    '#....#....#',
    '#....#....#',
    '#....####.#',
    '#.........#',
    '#.........#',
    '.#.......#.',
    '..#.....#..',
    '...#####...',
  ],
  building: [
    '#######....',
    '#.#.#.#....',
    '#######....',
    '#.#.#.#####',
    '########.##',
    '#.#.#.#####',
    '########.##',
    '###.#######',
    '###.#######',
  ],
  card: [
    '#############',
    '#...........#',
    '#############',
    '#############',
    '#...........#',
    '#.###.......#',
    '#...........#',
    '#############',
  ],
  check: [
    '..........##',
    '.........##.',
    '........##..',
    '##.....##...',
    '.##...##....',
    '..##.##.....',
    '...###......',
    '....#.......',
  ],
} as const satisfies Record<string, readonly string[]>;

export type SquareGlyphName = keyof typeof SQUARE_GLYPHS;

export type GlyphSquare = { column: number; row: number; opacity: number };

const MIN_OPACITY = 0.55;
const OPACITY_LEVELS = 5;

/**
 * Squares of a glyph. Their opacity varies like in the brand patterns, but
 * only depends on their position: the server and the browser draw the same.
 */
export const getGlyphSquares = (name: SquareGlyphName): GlyphSquare[] =>
  SQUARE_GLYPHS[name].flatMap((line, row) =>
    [...line].flatMap((character, column) =>
      character === '#'
        ? [
            {
              column,
              row,
              opacity:
                MIN_OPACITY +
                ((1 - MIN_OPACITY) *
                  ((column * 7 + row * 13) % OPACITY_LEVELS)) /
                  (OPACITY_LEVELS - 1),
            },
          ]
        : []
    )
  );
