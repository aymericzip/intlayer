// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import { createHash } from 'node:crypto';
import * as upstream from '@lingui/core/runtime-macro';
import { generateMessageId } from './generateMessageId';
import * as compat from './index';
import { sha256 } from './sha256';

describe('runtime macros', () => {
  it.each([
    '',
    'مرحبا 👋',
    ...[55, 56, 63, 64, 65, 128, 4096].map((length) => 'a'.repeat(length)),
  ])('matches SHA-256 across padding boundaries %#', (message) => {
    expect(Buffer.from(sha256(message))).toEqual(
      createHash('sha256').update(message).digest()
    );
    expect(generateMessageId(message, 'context')).toBe(
      upstream.msg({ message, context: 'context' }).id
    );
  });

  const descriptors = ({
    msg,
    plural,
    select,
    selectOrdinal,
    defineMessage,
  }: typeof upstream) => {
    const greeting = msg`Hello ${{ name: 'Léa' }}`;
    const choice = plural(
      { count: 3 },
      { offset: 1, 0: '', one: greeting, other: 42 }
    );
    const nested = select(
      { gender: 'other' },
      { _id: 'identifier', other: choice }
    );
    return [
      greeting,
      choice,
      nested,
      selectOrdinal({ rank: 2 }, { other: nested }),
      msg`Inbox: ${choice}`,
      msg({ message: nested, comment: 'menu', context: 'inbox' }),
      defineMessage({ message: greeting }),
      msg({ id: 'explicit' }),
      msg``,
    ];
  };

  it('matches descriptors, choice markers and nested values', () => {
    expect(descriptors(compat)).toEqual(descriptors(upstream));
    expect(compat.defineMessage).toBe(compat.msg);
  });

  it.each(
    [undefined, null, 2, 'text', [], {}, { a: 1, b: 2 }, () => 'value'].map(
      (value) => ({ value })
    )
  )('matches invalid placeholder errors %#', ({ value }) => {
    for (const call of [
      (api: typeof upstream) => api.msg`Invalid ${value}`,
      (api: typeof upstream) => api.plural(value, {}),
    ]) {
      let expected: unknown;
      try {
        call(upstream);
      } catch (error) {
        expected = error;
      }
      expect(expected).toBeInstanceOf(Error);
      expect(() => call(compat)).toThrow((expected as Error).message);
    }
  });
});
