import { describe, expect, it } from 'bun:test';
import { decodeEntities } from './decodeEntities';

describe('decodeEntities', () => {
  it('decodes named, decimal and hexadecimal entities', () => {
    expect(decodeEntities('?a=1&amp;b=2')).toBe('?a=1&b=2');
    expect(decodeEntities('l&#39;app l&#x27;app')).toBe("l'app l'app");
  });

  it('decodes only once', () => {
    expect(decodeEntities('&amp;lt;')).toBe('&lt;');
  });

  it('keeps unknown and out-of-range entities', () => {
    expect(decodeEntities('&unknown; &#x110000; a & b')).toBe(
      '&unknown; &#x110000; a & b'
    );
  });
});
