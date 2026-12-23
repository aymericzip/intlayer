import { describe, expect, it } from 'bun:test';
import {
  hasV9ContentNodes,
  validateContentSyntax,
} from '@intlayer/core/messageFormat';
import { getDemoDictionaries } from './demoDictionaries';

describe('getDemoDictionaries', () => {
  const contents = getDemoDictionaries(['project'], 'creator').flatMap(
    ({ key, content }) =>
      [...content.values()].map((version) => ({
        key,
        content: version.content,
      }))
  );

  it.each(contents)('stores $key in the $ content syntax', ({ content }) => {
    expect(hasV9ContentNodes(content)).toBe(false);
    expect(validateContentSyntax(content, { onError: () => {} })).toEqual([]);
  });
});
