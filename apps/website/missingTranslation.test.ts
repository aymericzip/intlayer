/* @vitest-environment node */
import { describe, expect, it } from 'bun:test';
import { listMissingTranslations } from 'intlayer/cli';

describe('listMissingTranslations', () => {
  it('should return the missing translations', () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
