import { describe, expect, it } from 'vitest';
import { findDynamicAccessParent } from './findDynamicAccessParent';

describe('findDynamicAccessParent', () => {
  it('finds the parent read with a runtime key', () => {
    expect(findDynamicAccessParent('errors.noActiveTab', ['errors'])).toBe(
      'errors'
    );
  });

  it('covers every field for a runtime key on the content root', () => {
    expect(findDynamicAccessParent('title', [''])).toBe('');
  });

  it('prefers the closest parent', () => {
    expect(findDynamicAccessParent('a.b.c', ['', 'a', 'a.b'])).toBe('a.b');
  });

  it('ignores the field itself and same-prefix siblings', () => {
    expect(findDynamicAccessParent('errors', ['errors'])).toBeNull();
    expect(findDynamicAccessParent('errorsList.item', ['errors'])).toBeNull();
  });
});
