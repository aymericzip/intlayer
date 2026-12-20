import { describe, expect, it } from 'bun:test';
import {
  collapseHtmlWhitespace,
  trimHtmlWhitespaceSpan,
} from './htmlWhitespace';

describe('collapseHtmlWhitespace', () => {
  it('collapses line breaks and indentation, not no-break spaces', () => {
    expect(collapseHtmlWhitespace('Hello\n    big  world')).toBe(
      'Hello big world'
    );
    expect(collapseHtmlWhitespace('10\u00a0€ \u202f!')).toBe(
      '10\u00a0€ \u202f!'
    );
  });
});

describe('trimHtmlWhitespaceSpan', () => {
  it('excludes the outer whitespace from the span', () => {
    expect(trimHtmlWhitespaceSpan('<p> Hi you \n</p>', 3, 12)).toEqual({
      start: 4,
      end: 10,
    });
  });

  it('keeps a whitespace-only span', () => {
    expect(trimHtmlWhitespaceSpan('<p>  </p>', 3, 5)).toEqual({
      start: 3,
      end: 5,
    });
  });
});
