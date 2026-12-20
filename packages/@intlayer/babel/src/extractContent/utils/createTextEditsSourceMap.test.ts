import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { processTsxFile } from '../processTsxFile';
import { createTextEditsSourceMap } from './createTextEditsSourceMap';

const BASE64_DIGITS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decodes one VLQ-encoded mapping segment into its fields. */
const decodeSegment = (segment: string): number[] => {
  const values: number[] = [];
  let value = 0;
  let shift = 0;

  for (const character of segment) {
    const digit = BASE64_DIGITS.indexOf(character);
    value += (digit & 31) << shift;

    if (digit & 32) {
      shift += 5;
    } else {
      values.push(value & 1 ? -(value >>> 1) : value >>> 1);
      value = 0;
      shift = 0;
    }
  }

  return values;
};

/**
 * Original 0-based `[line, column]` of a generated position, from the
 * segment starting at or before it on that line.
 */
const getOriginalPosition = (
  mappings: string,
  generatedLine: number,
  generatedColumn: number
): [number, number] | null => {
  let sourceLine = 0;
  let sourceColumn = 0;
  let found: [number, number] | null = null;

  mappings.split(';').forEach((lineMappings, lineIndex) => {
    let column = 0;

    for (const segment of lineMappings.split(',').filter(Boolean)) {
      const [columnDelta = 0, , lineDelta = 0, sourceColumnDelta = 0] =
        decodeSegment(segment);
      column += columnDelta;
      sourceLine += lineDelta;
      sourceColumn += sourceColumnDelta;

      if (lineIndex === generatedLine && column <= generatedColumn) {
        found = [sourceLine, sourceColumn];
      }
    }
  });

  return found;
};

/** 0-based line and column of the first occurrence of `text`. */
const findPosition = (code: string, text: string): [number, number] => {
  const index = code.indexOf(text);
  const lines = code.slice(0, index).split('\n');
  return [lines.length - 1, lines[lines.length - 1]!.length];
};

describe('createTextEditsSourceMap', () => {
  it('places an insertion before a replacement starting at the same offset', () => {
    // Application order: descending start, then descending end
    const map = createTextEditsSourceMap(
      'abc',
      [
        { start: 1, end: 2, replacement: 'B' },
        { start: 1, end: 1, replacement: '>' },
      ],
      'a>Bc',
      'file.ts'
    );

    expect(map).not.toBeNull();
  });

  it('returns null when the edits do not reproduce the transformed code', () => {
    expect(
      createTextEditsSourceMap(
        'abc',
        [{ start: 1, end: 2, replacement: 'B' }],
        'something else',
        'file.ts'
      )
    ).toBeNull();
  });

  it('returns null for overlapping edits', () => {
    expect(
      createTextEditsSourceMap(
        'abcdef',
        [
          { start: 2, end: 5, replacement: 'X' },
          { start: 1, end: 3, replacement: 'Y' },
        ],
        'aYXf',
        'file.ts'
      )
    ).toBeNull();
  });
});

describe('processTsxFile source map', () => {
  const configuration = {
    internationalization: { locales: ['en'], defaultLocale: 'en' },
    content: { fileExtensions: ['.content.ts', '.content.json'] },
    compiler: { dictionaryKeyPrefix: '' },
    editor: { enabled: false },
    system: { baseDir: '/app' },
  } as unknown as IntlayerConfig;

  it('maps an unchanged identifier back to its original line', () => {
    const sourceCode = [
      "import { formatDate } from './format';",
      '',
      'export const Home = () => {',
      '  return (',
      '    <section>',
      '      <h1>Welcome back</h1>',
      '      <p>{formatDate(new Date())}</p>',
      '    </section>',
      '  );',
      '};',
      '',
    ].join('\n');

    const result = processTsxFile(
      '/app/src/Home.tsx',
      'home',
      'react-intlayer',
      configuration,
      false,
      {},
      sourceCode
    );

    expect(result?.modifiedCode).not.toBe(sourceCode);

    const map = result?.createSourceMap();
    expect(map).not.toBeNull();
    expect(map?.sources).toEqual(['/app/src/Home.tsx']);

    const [generatedLine, generatedColumn] = findPosition(
      result!.modifiedCode,
      'formatDate(new Date())'
    );
    const [originalLine, originalColumn] = findPosition(
      sourceCode,
      'formatDate(new Date())'
    );

    // The injected hook shifts the identifier down in the generated code
    expect(generatedLine).not.toBe(originalLine);
    expect(
      getOriginalPosition(map!.mappings, generatedLine, generatedColumn)
    ).toEqual([originalLine, originalColumn]);
  });
});
