import { describe, expect, it } from 'bun:test';
import { extractStrings } from './dictionaryWordCount.service';

describe('extractStrings', () => {
  it('reads the text of the nodes, not their attributes', () => {
    expect(
      extractStrings({
        title: { $t: { en: 'Hello world', fr: 'Bonjour' } },
        count: { $plural: { one: 'One item' }, $variable: 'count' },
        greeting: { $insert: 'Hi {{name}}', $fields: ['name'] },
        list: ['First', 'Second'],
      })
    ).toEqual([
      'Hello world',
      'Bonjour',
      'One item',
      'Hi {{name}}',
      'First',
      'Second',
    ]);
  });
});
