import { describe, expect, it } from 'bun:test';
import { getClientContentSyntax } from './clientContentSyntax';
import { convertContentFields } from './convertContentFields';

describe('getClientContentSyntax', () => {
  it.each([
    [{}, 'v9'],
    [{ 'x-intlayer-version': '' }, 'v9'],
    [{ 'x-intlayer-version': '9.4.2' }, 'v9'],
    [{ 'x-intlayer-version': '8.0.0' }, 'v9'],
    [{ 'x-intlayer-version': '10.0.0-canary.0' }, 'v10'],
    [{ 'x-intlayer-version': 'v11.1.0' }, 'v10'],
    [{ 'x-intlayer-version': 'next' }, 'v10'],
  ] as const)('reads %p as %s', (headers, expectedSyntax) => {
    expect(getClientContentSyntax(headers)).toBe(expectedSyntax);
  });
});

describe('convertContentFields', () => {
  const markConverted = (content: unknown) => ({ converted: content });

  it('converts each path, through the items of arrays', () => {
    const payload = {
      data: [{ content: 'a' }, { content: 'b' }, { key: 'none' }],
      entry: 'c',
    };

    expect(
      convertContentFields(
        payload,
        [['data', '*', 'content'], ['entry']],
        markConverted
      )
    ).toEqual({
      data: [
        { content: { converted: 'a' } },
        { content: { converted: 'b' } },
        { key: 'none' },
      ],
      entry: { converted: 'c' },
    });
  });

  it('never mutates the payload', () => {
    const payload = { data: { content: 'a' } };

    convertContentFields(payload, [['data', 'content']], markConverted);

    expect(payload).toEqual({ data: { content: 'a' } });
  });

  it('leaves missing, null and mismatching values as they are', () => {
    const payload = { data: { content: null }, list: 'not an array' };

    expect(
      convertContentFields(
        payload,
        [
          ['data', 'content'],
          ['list', '*', 'content'],
          ['missing', 'content'],
        ],
        markConverted
      )
    ).toEqual(payload);
  });
});
