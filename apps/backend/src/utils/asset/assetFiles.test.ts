import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import { getAssetS3Keys, selectLocalizedFile } from './assetFiles';

const createFiles = (...locales: string[]) =>
  locales.map((locale) => ({ locale: locale as Locale }));

describe('selectLocalizedFile', () => {
  it('picks the exact locale, whatever its case', () => {
    const files = createFiles('fr', 'fr-CA');

    expect(selectLocalizedFile(files, 'fr-ca')?.locale).toBe('fr-CA');
    expect(selectLocalizedFile(files, 'fr')?.locale).toBe('fr');
  });

  it('falls back to the parent locale', () => {
    expect(selectLocalizedFile(createFiles('fr'), 'fr-CA')?.locale).toBe('fr');
  });

  it('never picks a sibling or a more specific locale', () => {
    const files = createFiles('en-GB');

    expect(selectLocalizedFile(files, 'en')).toBeUndefined();
    expect(selectLocalizedFile(files, 'en-AU')).toBeUndefined();
  });

  it('ignores unknown and malformed values', () => {
    const files = createFiles('fr');

    expect(selectLocalizedFile(files, 'default')).toBeUndefined();
    expect(selectLocalizedFile(files, '')).toBeUndefined();
    expect(selectLocalizedFile(files, '--')).toBeUndefined();
  });
});

describe('getAssetS3Keys', () => {
  it('returns the default file, then the localized ones', () => {
    expect(
      getAssetS3Keys({ s3Key: 'default', localizedFiles: [{ s3Key: 'fr' }] })
    ).toEqual(['default', 'fr']);
    expect(getAssetS3Keys({ s3Key: 'default' })).toEqual(['default']);
  });
});
