import { describe, expect, it } from 'bun:test';
import { getFrameworkFileIndex, getFrameworkFiles } from './frameworkFiles';
import { AB_TESTING_FILES } from './pages/abTestingFiles';
import { FEATURE_FLAGS_FILES } from './pages/featureFlagsFiles';

describe('frameworkFiles', () => {
  it('keeps the shared files and picks the one of the framework', () => {
    const files = getFrameworkFiles(FEATURE_FLAGS_FILES, 'vue');

    expect(files.map(({ path }) => path)).toEqual([
      'intlayer.config.ts',
      'src/components/Checkout.vue',
    ]);
    expect(files[1].code).toContain("from 'vue-intlayer/flags'");
  });

  it('finds the file that depends on the framework', () => {
    expect(getFrameworkFileIndex(FEATURE_FLAGS_FILES)).toBe(1);
    expect(getFrameworkFileIndex(AB_TESTING_FILES)).toBe(2);
  });
});
