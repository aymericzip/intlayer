import { describe, expect, it } from 'bun:test';
import { replaceSpaces } from './replaceSpaces';

describe('replaceSpaces', () => {
  it('turns each run of spaces into a dash', () => {
    expect(replaceSpaces('my home  page')).toBe('my-home-page');
    expect(replaceSpaces('home\tpage ')).toBe('home-page-');
  });

  it('keeps a key without spaces', () => {
    expect(replaceSpaces('home-page_2')).toBe('home-page_2');
  });
});
