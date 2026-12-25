import type { ComponentProps } from 'react';

/** Path the local-doc-assets Vite plugin serves from disk during development. */
export const LOCAL_DOC_ASSETS_PATH = '/__docs-assets';

/**
 * A `docs/assets` file on the repository's main branch, as docs link it:
 * `github.com/…/blob/main/…?raw=true`, `github.com/…/raw/main/…` or
 * `raw.githubusercontent.com/…/main/…`. Captures the path inside `docs/assets`.
 */
const GITHUB_DOC_ASSET_PATTERN =
  /^https:\/\/(?:github\.com\/aymericzip\/intlayer\/(?:blob|raw)|raw\.githubusercontent\.com\/aymericzip\/intlayer(?:\/refs\/heads)?)\/main\/docs\/assets\/([^?#]+)/;

/** Original dimensions for screenshots with 640w and 1280w WebP variants. */
const responsiveScreenshots: Readonly<
  Record<string, { width: number; height: number }>
> = {
  't3_code/t3code_agents_md_performance.webp': { width: 2058, height: 808 },
  't3_code/t3code_agents_md_note_from_theo.webp': { width: 2058, height: 692 },
};

const getDocAssetPath = (source: string | undefined): string | undefined =>
  source?.match(GITHUB_DOC_ASSET_PATTERN)?.[1];

/**
 * Finds the dark variant of a repository image: the same path inside
 * `docs/assets/dark`. Images without one are shown as is in both themes.
 */
export const getDarkDocImageSource = (
  source: string | undefined,
  darkImages: Readonly<Record<string, string>>
): string | undefined => {
  const assetPath = getDocAssetPath(source);
  return assetPath ? darkImages[`./dark/${assetPath}`] : undefined;
};

/** Repository URL of the dark variant of a repository image. */
export const getDarkDocImageRepositorySource = (
  source: string | undefined
): string | undefined =>
  getDocAssetPath(source)
    ? source?.replace('/docs/assets/', '/docs/assets/dark/')
    : undefined;

/** Resolves repository images and their available sizes for the article column. */
export const getDocImageProps = (
  source: string | undefined,
  bundledImages: Readonly<Record<string, string>>
): Pick<
  ComponentProps<'img'>,
  'src' | 'srcSet' | 'sizes' | 'width' | 'height'
> => {
  const assetPath = getDocAssetPath(source);

  if (!assetPath) return { src: source };

  const original = bundledImages[`./${assetPath}`];
  if (!original) {
    return {
      src: import.meta.env.DEV
        ? `${LOCAL_DOC_ASSETS_PATH}/${assetPath}`
        : source,
    };
  }

  const dimensions = responsiveScreenshots[assetPath];
  if (!dimensions) return { src: original };

  const base = `./${assetPath.slice(0, -'.webp'.length)}`;
  const small = bundledImages[`${base}-640.webp`];
  const large = bundledImages[`${base}-1280.webp`];
  if (!small || !large) return { src: original, ...dimensions };

  return {
    ...dimensions,
    src: small,
    srcSet: `${small} 640w, ${large} 1280w, ${original} ${dimensions.width}w`,
    sizes: 'auto, (max-width: 48rem) calc(100vw - 4rem), 40rem',
  };
};
