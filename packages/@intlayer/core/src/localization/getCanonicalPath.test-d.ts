import { describe, expectTypeOf, it } from 'bun:test';
import { getCanonicalPath } from './getCanonicalPath';

describe('getCanonicalPath', () => {
  it('should accept an omitted locale (checks every locale)', () => {
    expectTypeOf(getCanonicalPath('/a-propos')).toEqualTypeOf<string>();
  });
});
