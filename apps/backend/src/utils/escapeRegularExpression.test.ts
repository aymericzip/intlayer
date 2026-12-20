import { expect, it } from 'bun:test';
import { escapeRegularExpression } from './escapeRegularExpression';

it('matches special characters literally', () => {
  const text = 'a.b*(c)[d]$';

  expect(new RegExp(`^${escapeRegularExpression(text)}$`).test(text)).toBe(
    true
  );
  expect(new RegExp(`^${escapeRegularExpression('a.b')}$`).test('axb')).toBe(
    false
  );
});
