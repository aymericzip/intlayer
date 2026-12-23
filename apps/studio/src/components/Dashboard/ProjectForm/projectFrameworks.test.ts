import { expect, it } from 'bun:test';
import { getFrameworkDisplay } from './projectFrameworks';

it('returns the logo of a detected framework', () => {
  expect(getFrameworkDisplay('sveltekit')).toEqual({
    name: 'SvelteKit',
    logo: 'svelte',
  });
});

it.each([undefined, '', 'unknown', 'constructor'])(
  'returns undefined for %j',
  (framework) => {
    expect(getFrameworkDisplay(framework)).toBeUndefined();
  }
);
