import { describe, expect, it } from 'bun:test';
import { splitInsertionTemplate } from './splitAndJoinInsertion';

describe('splitInsertionTemplate', () => {
  it('returns text when every value is a primitive', () => {
    expect(
      splitInsertionTemplate('{{name}} is {{ age }}', { name: 'Ada', age: 36 })
    ).toEqual({ isSimple: true, parts: 'Ada is 36' });
  });

  it('keeps the order of the template and repeated placeholders', () => {
    const first = { type: 'i' };
    const second = { type: 'b' };

    expect<unknown>(
      splitInsertionTemplate('x {{second}} y {{first}} z {{first}}', {
        first,
        second,
      })
    ).toEqual({
      isSimple: false,
      parts: ['x ', second, ' y ', first, ' z ', first],
    });
  });

  it('reads i18next unescaped `{{- name}}` as `-name`', () => {
    const node = { type: 'b' };

    expect<unknown>(
      splitInsertionTemplate('{{- name}}!', { '-name': node })
    ).toEqual({
      isSimple: false,
      parts: [node, '!'],
    });
  });
});
