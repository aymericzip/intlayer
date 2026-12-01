import { describe, expect, it } from 'vitest';
import { LOCAL_DOC_ASSETS_PATH, toLocalDocAssetUrl } from './localDocAsset';

const localUrl = `${LOCAL_DOC_ASSETS_PATH}/t3_code/gt_react_npm_downloads.webp`;

describe('toLocalDocAssetUrl', () => {
  it('rewrites a blob URL with ?raw=true', () => {
    expect(
      toLocalDocAssetUrl(
        'https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true'
      )
    ).toBe(localUrl);
  });

  it('rewrites raw GitHub URLs', () => {
    expect(
      toLocalDocAssetUrl(
        'https://github.com/aymericzip/intlayer/raw/main/docs/assets/t3_code/gt_react_npm_downloads.webp'
      )
    ).toBe(localUrl);
    expect(
      toLocalDocAssetUrl(
        'https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/t3_code/gt_react_npm_downloads.webp'
      )
    ).toBe(localUrl);
    expect(
      toLocalDocAssetUrl(
        'https://raw.githubusercontent.com/aymericzip/intlayer/refs/heads/main/docs/assets/t3_code/gt_react_npm_downloads.webp'
      )
    ).toBe(localUrl);
  });

  it('keeps other URLs untouched', () => {
    const otherUrls = [
      'https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite.md',
      'https://github.com/aymericzip/intlayer/blob/feature/docs/assets/image.webp?raw=true',
      'https://github.com/someone/else/blob/main/docs/assets/image.webp?raw=true',
      'https://img.shields.io/npm/v/intlayer',
      '/assets/logo.png',
      undefined,
    ];

    for (const url of otherUrls) {
      expect(toLocalDocAssetUrl(url)).toBe(url);
    }
  });
});
