import { afterEach, describe, expect, it, vi } from 'bun:test';
import {
  LOCAL_DOC_ASSETS_PATH,
  getDarkDocImageRepositorySource,
  getDarkDocImageSource,
  getDocImageProps,
} from './localDocAsset';

const assetPath = 't3_code/gt_react_npm_downloads.svg';
const bundledUrl = '/assets/gt_react_npm_downloads-hash.svg';
const bundledImages = { [`./${assetPath}`]: bundledUrl };
const repository = 'aymericzip/intlayer';

afterEach(() => vi.unstubAllEnvs());

describe('getDocImageProps', () => {
  it.each([
    `https://github.com/${repository}/blob/main/docs/assets/${assetPath}?raw=true`,
    `https://github.com/${repository}/raw/main/docs/assets/${assetPath}`,
    `https://raw.githubusercontent.com/${repository}/main/docs/assets/${assetPath}`,
    `https://raw.githubusercontent.com/${repository}/refs/heads/main/docs/assets/${assetPath}`,
  ])('uses the bundled image for %s', (source) => {
    expect(getDocImageProps(source, bundledImages)).toEqual({
      src: bundledUrl,
    });
  });

  it.each([
    ['t3code_agents_md_performance', 808],
    ['t3code_agents_md_note_from_theo', 692],
  ] as const)('exposes the responsive sizes of %s', (name, height) => {
    const base = `./t3_code/${name}`;
    const source = `https://github.com/${repository}/blob/main/docs/assets/t3_code/${name}.webp?raw=true`;
    const images = {
      [`${base}.webp`]: '/assets/original.webp',
      [`${base}-640.webp`]: '/assets/small.webp',
      [`${base}-1280.webp`]: '/assets/large.webp',
    };

    expect(getDocImageProps(source, images)).toEqual({
      src: '/assets/small.webp',
      srcSet:
        '/assets/small.webp 640w, /assets/large.webp 1280w, /assets/original.webp 2058w',
      sizes: expect.stringMatching(/^auto,/),
      width: 2058,
      height,
    });
  });

  it('serves unbundled repository assets from disk only in development', () => {
    const source = `https://github.com/${repository}/blob/main/docs/assets/demo.gif?raw=true`;
    vi.stubEnv('DEV', true);
    expect(getDocImageProps(source, bundledImages)).toEqual({
      src: `${LOCAL_DOC_ASSETS_PATH}/demo.gif`,
    });

    vi.stubEnv('DEV', false);
    expect(getDocImageProps(source, bundledImages)).toEqual({ src: source });
  });

  it('preserves unrelated URLs', () => {
    const otherUrls = [
      `https://github.com/${repository}/blob/main/docs/docs/en/intlayer_with_vite.md`,
      `https://github.com/${repository}/blob/feature/docs/assets/${assetPath}?raw=true`,
      `https://github.com/someone/else/blob/main/docs/assets/${assetPath}?raw=true`,
      'https://img.shields.io/npm/v/intlayer',
      '/assets/logo.png',
      undefined,
    ];

    for (const url of otherUrls) {
      expect(getDocImageProps(url, bundledImages)).toEqual({ src: url });
    }
  });
});

describe('getDarkDocImageSource', () => {
  const darkImages = { './dark/mcp.png': '/assets/mcp-dark-hash.png' };
  const getSource = (name: string) =>
    `https://github.com/${repository}/blob/main/docs/assets/${name}?raw=true`;

  it('finds the variant stored at the same path in the dark folder', () => {
    expect(getDarkDocImageSource(getSource('mcp.png'), darkImages)).toBe(
      '/assets/mcp-dark-hash.png'
    );
  });

  it.each([getSource('demo.gif'), 'https://example.com/mcp.png', undefined])(
    'returns nothing for %s',
    (source) => {
      expect(getDarkDocImageSource(source, darkImages)).toBeUndefined();
    }
  );
});

describe('getDarkDocImageRepositorySource', () => {
  it('points to the same path in the dark folder', () => {
    expect(
      getDarkDocImageRepositorySource(
        `https://github.com/${repository}/blob/main/docs/assets/mcp.png?raw=true`
      )
    ).toBe(
      `https://github.com/${repository}/blob/main/docs/assets/dark/mcp.png?raw=true`
    );
  });

  it.each(['https://example.com/docs/assets/mcp.png', undefined])(
    'returns nothing for %s',
    (source) => {
      expect(getDarkDocImageRepositorySource(source)).toBeUndefined();
    }
  );
});
