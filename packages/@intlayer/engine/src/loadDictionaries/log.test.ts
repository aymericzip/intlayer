import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { stripVTControlCharacters } from 'node:util';
import { DictionariesLogger } from './log';

let output: string[];
let writeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  output = [];
  writeSpy = spyOn(process.stdout, 'write').mockImplementation(
    (text: string | Uint8Array) => {
      output.push(stripVTControlCharacters(String(text)).trimEnd());

      return true;
    }
  );
});

afterEach(() => {
  writeSpy.mockRestore();
});

/** Lines of the last render. */
const getFinalLines = (lineCount: number): string[] =>
  output.slice(-lineCount).map((line) => line.replace(/^.*?(?=[✓✗])/, ''));

describe('DictionariesLogger', () => {
  it('gives a line to each local source, and one to the plugins', () => {
    const logger = new DictionariesLogger();

    logger.setPluginNames(['my-plugin']);
    logger.startSource('declaration:.content', '.content');
    logger.updateSource('declaration:.content', [
      { dictionaryKey: 'hero', type: 'local', status: 'built' },
      { dictionaryKey: 'footer', type: 'local', status: 'built' },
    ]);
    logger.startSource('rule:0', 'ICU messages');
    logger.finishSource('rule:0', 19);
    logger.startSource('rule:1', 'PO catalogs');
    logger.finishSource('rule:1', 4);
    logger.setPluginTotal(3);
    logger.setPluginDone(3);
    logger.finish();

    expect(getFinalLines(4)).toEqual([
      '✓ .content: 2/2',
      '✓ ICU messages: 19/19',
      '✓ PO catalogs: 4/4',
      '✓ Plugin content: 3/3 (my-plugin)',
    ]);
  });

  it('reports the source that failed on its own line', () => {
    const logger = new DictionariesLogger();

    logger.startSource('rule:0', 'Platform');
    logger.setSourceError('rule:0', new Error('Unreachable'));
    logger.finish();

    expect(getFinalLines(1)).toEqual(['✗ Platform: Unreachable']);
  });
});
