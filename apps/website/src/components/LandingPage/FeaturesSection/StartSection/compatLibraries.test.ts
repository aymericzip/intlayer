import { describe, expect, it } from 'bun:test';
import { COMPAT_FRAMEWORKS, getCompatSelection } from './compatLibraries';
import { COMPAT_SAMPLES } from './compatSamples';

describe('getCompatSelection', () => {
  it('keeps the library picked when it is for the framework', () => {
    expect(getCompatSelection('react', 'lingui').library.id).toBe('lingui');
  });

  it('shows the first library of another framework', () => {
    expect(getCompatSelection('vue', 'lingui').library.id).toBe('vue-i18n');
  });

  it('shows React for a framework without adapter', () => {
    expect(getCompatSelection('lit').framework).toBe('react');
  });

  it('has a sample for each library', () => {
    const libraryIds = COMPAT_FRAMEWORKS.flatMap((framework) =>
      getCompatSelection(framework).libraries.map(({ id }) => id)
    );

    expect(libraryIds.toSorted()).toEqual(
      expect.arrayContaining(Object.keys(COMPAT_SAMPLES).toSorted())
    );
    expect(libraryIds).toHaveLength(Object.keys(COMPAT_SAMPLES).length);
  });
});
