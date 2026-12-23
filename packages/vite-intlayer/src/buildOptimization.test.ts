import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  getImportModeByDictionaryKey,
  isFieldRenameEnabled,
} from './buildOptimization';

const createConfig = (parameters: {
  minify?: boolean;
  isEditorEnabled?: boolean;
  isLiveContentEnabled?: boolean;
  importMode?: 'static' | 'dynamic' | 'fetch';
}): IntlayerConfig =>
  ({
    build: { minify: parameters.minify },
    editor: { enabled: parameters.isEditorEnabled ?? false },
    liveContent: { enabled: parameters.isLiveContentEnabled ?? false },
    dictionary: { importMode: parameters.importMode },
  }) as unknown as IntlayerConfig;

describe('isFieldRenameEnabled', () => {
  it('needs `minify`, without the editor nor live content', () => {
    expect(isFieldRenameEnabled(createConfig({ minify: true }))).toBe(true);
    expect(isFieldRenameEnabled(createConfig({ minify: false }))).toBe(false);
    expect(
      isFieldRenameEnabled(
        createConfig({ minify: true, isEditorEnabled: true })
      )
    ).toBe(false);
    expect(
      isFieldRenameEnabled(
        createConfig({ minify: true, isLiveContentEnabled: true })
      )
    ).toBe(false);
  });
});

describe('getImportModeByDictionaryKey', () => {
  const dictionaries: Dictionary[] = [
    { key: 'inherited', content: {} },
    { key: 'remote', importMode: 'fetch', content: {} },
  ];

  it('prefers the mode of the dictionary, then the configured one', () => {
    expect(
      getImportModeByDictionaryKey(
        dictionaries,
        createConfig({ importMode: 'dynamic' })
      )
    ).toEqual({ inherited: 'dynamic', remote: 'fetch' });
  });

  it('falls back to the default mode', () => {
    expect(
      getImportModeByDictionaryKey(dictionaries, createConfig({}))
    ).toEqual({ inherited: 'static', remote: 'fetch' });
  });
});
