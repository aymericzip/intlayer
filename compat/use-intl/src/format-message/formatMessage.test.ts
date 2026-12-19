// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import formatOnly from './format-only';
import formatMessage from './index';

const options = { locale: 'en' };

describe('format-message', () => {
  it('formats ICU messages with their values', () => {
    expect(
      formatMessage('greeting', 'Hello {name}', { name: 'Ann' }, options)
    ).toBe('Hello Ann');
    expect(
      formatOnly(
        'items',
        '{count, plural, one {# item} other {# items}}',
        { count: 1 },
        options
      )
    ).toBe('1 item');
  });

  it('flags raw support like upstream', () => {
    expect(formatMessage.raw).toBe(true);
    expect(formatOnly.raw).toBe(false);
  });

  it('rejects arrays and objects', () => {
    expect(() => formatMessage('list', ['a'], undefined, options)).toThrow(
      'resolved to an array'
    );
    expect(() =>
      formatMessage('nested', { a: 'b' }, undefined, options)
    ).toThrow('Use a `.` to retrieve nested messages');
  });
});
