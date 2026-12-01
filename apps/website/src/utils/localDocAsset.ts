/**
 * Path the dev server serves the repository's `docs/assets` folder at.
 * Mapped to the files by the `local-doc-assets` plugin in `vite.config.ts`.
 */
export const LOCAL_DOC_ASSETS_PATH = '/__docs-assets';

/**
 * A `docs/assets` file on the repository's main branch, as docs link it:
 * `github.com/…/blob/main/…?raw=true`, `github.com/…/raw/main/…` or
 * `raw.githubusercontent.com/…/main/…`. Captures the path inside `docs/assets`.
 */
const GITHUB_DOC_ASSET_PATTERN =
  /^https:\/\/(?:github\.com\/aymericzip\/intlayer\/(?:blob|raw)|raw\.githubusercontent\.com\/aymericzip\/intlayer(?:\/refs\/heads)?)\/main\/docs\/assets\/([^?#]+)/;

/**
 * Points a GitHub-hosted `docs/assets` URL at the local copy of the file, so
 * images not yet pushed to `main` still render. Other URLs are returned as is.
 */
export const toLocalDocAssetUrl = <Source extends string | undefined>(
  source: Source
): Source | string => {
  const assetPath = source?.match(GITHUB_DOC_ASSET_PATTERN)?.[1];

  return assetPath ? `${LOCAL_DOC_ASSETS_PATH}/${assetPath}` : source;
};
