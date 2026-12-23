import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  formatFieldHover,
  formatFieldValue,
  getFieldsAtPath,
} from './dictionaryUtils';

const content = {
  id: 'Identifier',
  ok: { $enu: { ok: 'Fine', pending: 'Waiting' } },
  $$price: '10',
  steps: ['one'],
};

describe('getFieldsAtPath', () => {
  it('lists two-letter fields, and escaped ones as they are read', () => {
    expect(getFieldsAtPath(content, [])).toEqual([
      'id',
      'ok',
      '$price',
      'steps',
    ]);
  });
});

describe('formatFieldValue', () => {
  it('shows every case of a node, two-letter ones or not', () => {
    const preview = formatFieldValue(content.ok);

    expect(preview).toContain('Fine');
    expect(preview).toContain('Waiting');
  });
});

describe('formatFieldHover', () => {
  const dictionaries = [{ key: 'home', content }] as unknown as Dictionary[];

  it('previews an escaped field', () => {
    expect(formatFieldHover(dictionaries, 'home', ['$price'])).toContain('10');
  });

  it('shows nothing for a method called on a value', () => {
    expect(formatFieldHover(dictionaries, 'home', ['steps', 'map'])).toBeNull();
  });
});
