// From `intlayer`, which the config loader resolves itself: package imports
// of a preset are resolved from the inheriting project, which may lack
// `@intlayer/types` (e.g. the chrome extension).
import { type IntlayerConfig, type Locale, Locales } from 'intlayer';

export const locales: Locale[] = [
  Locales.ENGLISH,
  Locales.RUSSIAN,
  Locales.JAPANESE,
  Locales.FRENCH,
  Locales.KOREAN,
  Locales.CHINESE,
  Locales.SPANISH,
  Locales.GERMAN,
  Locales.ARABIC,
  Locales.ITALIAN,
  Locales.ENGLISH_UNITED_KINGDOM,
  Locales.PORTUGUESE,
  Locales.HINDI,
  Locales.TURKISH,
  Locales.POLISH,
  Locales.INDONESIAN,
  Locales.VIETNAMESE,
  Locales.UKRAINIAN,
  Locales.HEBREW_ISRAEL,
];

/**
 * Configuration shared by the apps built on the design system, inherited with
 * `preset: '../../packages/@intlayer/design-system/intlayer.preset.ts'`.
 *
 * Relative paths are resolved from the inheriting app's directory: they
 * assume an app of `apps/*`.
 */
const preset: IntlayerConfig = {
  internationalization: {
    locales,
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH],
    strictMode: 'strict',
  },
  routing: {
    mode: 'prefix-no-default',
  },
  content: {
    // The design system's dictionaries, and its code for purge to see the
    // fields it reads (hooks and providers too, not only components)
    contentDir: ['./src', '@intlayer/design-system'],
    codeDir: ['./src', '../../packages/@intlayer/design-system/dist'],
    formatCommand: 'bun x oxfmt "{{file}}"',
  },
  editor: {
    enabled: process.env.NODE_ENV === 'development',
    liveSync: false,
    dictionaryPriorityStrategy: 'local_first',
    backendURL: process.env.VITE_BACKEND_URL,
  },
  dictionary: {
    // 'dynamic' so a page ships only the locale it renders — 18 locales are far
    // too many to inline. The two costs this used to carry are handled in
    // `vite-intlayer` rather than by falling back to 'static': the chunk plugin
    // groups the per-dictionary chunks per code-split boundary (one request
    // instead of one per dictionary), and the preload plugin makes each entry
    // point await its locale as it evaluates, so content arrives with the route
    // chunk instead of suspending once that chunk renders.
    importMode: 'dynamic',
  },
  build: {
    minify: true,
    purge: true,
  },
  compiler: {
    output: ({ fileName }) => `./${fileName}.content.ts`,
  },
  log: {
    mode: 'verbose',
  },
};

export default preset;
