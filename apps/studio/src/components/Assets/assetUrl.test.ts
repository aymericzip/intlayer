import { describe, expect, it } from 'bun:test';
import { getAssetLocaleUrl, getAssetPreviewUrl } from './assetUrl';

describe('getAssetLocaleUrl', () => {
  const publicUrl = 'https://api.example.com/s3/assets/project/image.png';

  it('selects a locale', () => {
    expect(getAssetLocaleUrl(publicUrl, 'fr-CA')).toBe(
      `${publicUrl}?locale=fr-CA`
    );
  });

  it('selects the default file without a locale', () => {
    expect(getAssetLocaleUrl(publicUrl)).toBe(`${publicUrl}?locale=default`);
  });
});

describe('getAssetPreviewUrl', () => {
  const publicUrl = 'https://api.example.com/s3/assets/project/image.png';

  it('ignores the locale cookie only when the asset is localized', () => {
    expect(getAssetPreviewUrl({ publicUrl })).toBe(publicUrl);
    expect(
      getAssetPreviewUrl({
        publicUrl,
        localizedFiles: [
          {
            locale: 'fr',
            originalName: 'fr.png',
            mimeType: 'image/png',
            size: 1,
            s3Key: 'assets/project/fr.png',
            publicUrl,
            uploadedBy: 'user',
            uploadedAt: '',
          },
        ],
      })
    ).toBe(`${publicUrl}?locale=default`);
  });
});
