import { describe, expect, it } from 'bun:test';
import { getContentLayoutSetup } from './contentLayout';

describe('getContentLayoutSetup', () => {
  it('should map multilingual JSON to a rule for the components', () => {
    expect(getContentLayoutSetup('multilingual', 'json')).toEqual({
      contentRule: { code: '**/*', content: './{{fileName}}.content.json' },
    });
  });

  it('should leave multilingual TypeScript to the fallback rule', () => {
    expect(getContentLayoutSetup('multilingual', 'ts')).toEqual({});
  });

  it('should map per-locale layouts to a path depending on the locale', () => {
    expect(getContentLayoutSetup('per-locale', 'ts')).toEqual({
      contentRule: {
        code: '**/*',
        content: './{{fileName}}.{{locale}}.content.ts',
      },
    });
  });

  it('should map centralized json to a split icu syncJSON catalog', () => {
    expect(getContentLayoutSetup('centralized', 'json').syncConfig).toEqual({
      plugin: 'json',
      format: 'icu',
      sourceTemplate: './locales/${locale}.json',
      splitKeys: true,
    });
  });

  it('should map namespaces po to a per-key syncPO catalog', () => {
    expect(getContentLayoutSetup('namespaces', 'po').syncConfig).toEqual({
      plugin: 'po',
      format: 'icu',
      sourceTemplate: './locales/${locale}/${key}.po',
    });
  });

  it('should write the chosen message format', () => {
    expect(
      getContentLayoutSetup('namespaces', 'json', 'intlayer').syncConfig?.format
    ).toBe('intlayer');
  });

  it('should fall back to the layout default for an unsupported format', () => {
    expect(getContentLayoutSetup('multilingual', 'po')).toEqual({});
    expect(
      getContentLayoutSetup('centralized', 'ts').syncConfig?.sourceTemplate
    ).toBe('./locales/${locale}.json');
  });
});
