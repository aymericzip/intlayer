/** Build-time values inlined by `esbuild.plugins.ts`. */
interface ImportMetaEnv {
  /** Public origin of the site, without a trailing slash. */
  readonly NG_APP_SITE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
