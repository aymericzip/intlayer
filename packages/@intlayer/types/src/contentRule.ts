import type { IntlayerConfig } from './config';
import type { DeclaredLocales } from './module_augmentation';

/**
 * Variables a `content` or `fill` path is built from. Values given for
 * `src/pages/home/HeroBanner.tsx`.
 */
export type ContentPathVariables = {
  /** Name of the component: `HeroBanner`. */
  componentName: string;
  /** Uncapitalized name of the component file: `heroBanner`. */
  fileName: string;
  /** Dictionary key: `hero-banner`. */
  key: string;
  /** Directory of the component, from the project root: `src/pages/home`. */
  componentDirPath: string;
  /** Name of the component file, without extension: `HeroBanner`. */
  componentFileName: string;
  /** Extension of the component file: `.tsx`. */
  componentExtension: string;
  /** Format of the component file: `ts`. */
  componentFormat: string;
  /** Locale of the file: `fr`. */
  locale: string;
  /** Extension of the content declaration: `.content.ts`. */
  extension: string;
  /** Format of the content declaration: `ts`. */
  format: string;
};

/** Variables a dictionary key is built from: `key` is the default key. */
export type DictionaryKeyVariables = Omit<
  ContentPathVariables,
  'locale' | 'extension' | 'format'
>;

/**
 * Path of a content file, as a function or a `{{variable}}` template.
 *
 * - `./` starts from the component when the rule has a `code`, from the
 *   project root otherwise.
 * - `/`, or no prefix, starts from the project root.
 *
 * The function of a message catalog must only interpolate its variables, so
 * the key and the locale can be read back from the path.
 *
 * @example
 * ({ fileName }) => `./${fileName}.content.ts`
 * @example
 * '/locales/{{locale}}/{{key}}.json'
 */
export type ContentPath =
  | string
  | ((variables: ContentPathVariables) => string | Promise<string>);

/**
 * Where translations are written. `false` disables the fill, `true` is the
 * default: next to `content` when its path depends on the locale, in the same
 * file otherwise.
 */
export type ContentFill =
  | boolean
  | ContentPath
  | Partial<Record<DeclaredLocales, boolean | ContentPath>>;

/**
 * Dictionary key, as a function or a `{{variable}}` template.
 *
 * @example
 * ({ key }) => `shop-${key}`
 */
export type DictionaryKeyPattern =
  | string
  | ((variables: DictionaryKeyVariables) => string);

/**
 * Glob(s) of the components a rule applies to, from the project root. The
 * files to leave out go in the `exclude` of the rule.
 *
 * Code outside the project is read from the directory a pattern starts with:
 * `../../packages/design-system/src/**`, or an installed package
 * (`@my-org/design-system/dist/**`).
 */
export type CodePattern =
  | string
  | string[]
  | ((variables: { baseDir: string }) => string | string[]);

/**
 * Convention of the message files: syntax, dictionaries and default path.
 * A format named after a library writes files that library reads on its own.
 * The extension of the path tells how a file is written: JSON, PO, or a script
 * exporting an object (`messages/en.ts`).
 */
export type ContentFormat =
  | 'intlayer'
  | 'icu'
  | 'po'
  | 'i18next'
  | 'vue-i18n'
  | 'next-intl'
  | 'react-intl'
  | 'lingui';

/**
 * How the keys of a message file map onto dictionaries.
 *
 * - `false`: one dictionary holds the whole file.
 * - `true`: each first-level key is a dictionary (`next-intl` namespaces).
 * - `'key-prefix'`: the first segment of each id is a dictionary
 *   (`footer.github` is the key `github` of `footer`).
 */
export type SplitKeysMode = boolean | 'key-prefix';

/** Structured content of a message file. */
export type SyncContent = Record<string, unknown>;

/** Context handed to every {@link ContentAdapter} call. */
export type ContentAdapterContext = {
  configuration: IntlayerConfig;
};

/** One translatable resource found by a {@link ContentAdapter}. */
export type ContentEntry = {
  /** Dictionary key the entry maps to. */
  key: string;
  /** Locale of the entry content. */
  locale: DeclaredLocales;
  /** Absolute file path, or identifier of a remote resource. */
  uri: string;
  /** Absolute file path, undefined for a remote entry. */
  filePath?: string;
};

/** Identifies what a {@link ContentAdapter} writes. */
export type ContentTarget = {
  key: string;
  locale: DeclaredLocales;
};

/**
 * Where content lives, and how to list, read and write it (file system,
 * translation platform, other CMS…).
 */
export type ContentAdapter = {
  /** Lists every entry available. */
  list: (context: ContentAdapterContext) => Promise<ContentEntry[]>;

  /** Reads one entry, `undefined` when it is missing. */
  read: (
    entry: ContentEntry,
    context: ContentAdapterContext
  ) => Promise<SyncContent | undefined>;

  /** Writes the content of one key and locale. */
  write: (
    target: ContentTarget,
    content: SyncContent,
    context: ContentAdapterContext
  ) => Promise<void>;

  /**
   * Canonical URI of a key and locale. Can be omitted by adapters without
   * local files.
   */
  resolveUri?: (
    target: ContentTarget,
    context: ContentAdapterContext
  ) => Promise<string>;

  /**
   * Template of where the entries live, `{{key}}` and `{{locale}}` kept as
   * is. Used as the `fill` of the dictionaries.
   */
  getFillPattern?: (context: ContentAdapterContext) => Promise<string>;

  /** Description of the source, for the logs. */
  describeSource?: (context: ContentAdapterContext) => Promise<string>;

  /** Default {@link SplitKeysMode} of the source. */
  detectSplitKeys?: () => Promise<SplitKeysMode>;
};

/**
 * Where the content of some components lives, and where its translations go.
 * When several rules match a file, the most precise pattern applies,
 * whatever their order.
 *
 * @example
 * {
 *   code: 'src/**\/*.tsx',
 *   content: ({ fileName }) => `./${fileName}.content.ts`,
 *   fill: ({ fileName, locale }) => `./${fileName}.${locale}.content.ts`,
 * }
 * @example
 * { format: 'next-intl' }
 */
export type ContentRule = {
  /**
   * Components whose extracted content follows this rule. Without it, the
   * rule only describes existing files, never the target of an extraction.
   *
   * @example 'src/**\/*.tsx'
   */
  code?: CodePattern;

  /**
   * Where the content lives. Default: the convention of `format`, or a
   * `.content` file next to the component.
   *
   * The suffix before the extension names the content declarations: with
   * `./{{fileName}}.i18n.ts`, the `.i18n.*` files are read. They replace the
   * `.content.*` ones when `code` covers the whole project (`**\/*`), and are
   * added to them otherwise.
   *
   * @example ({ locale, key }) => `/locales/${locale}/${key}.json`
   * @example './{{fileName}}.content.ts'
   */
  content?: ContentPath | ContentAdapter;

  /**
   * Where the translations go, `false` to disable the fill of this rule.
   *
   * @example ({ locale, key }) => `/locales/${locale}/${key}.json`
   * @example './{{fileName}}.{{locale}}.content.ts'
   */
  fill?: ContentFill;

  /**
   * Dictionary key. Default: one per component, or the convention of
   * `format`.
   *
   * @example ({ key }) => `shop-${key}`
   * @example 'common'
   */
  key?: DictionaryKeyPattern;

  /** Syntax, dictionaries and default path of the messages. */
  format?: ContentFormat;

  /**
   * Locale of the files when their path has none. Default: the default
   * locale.
   */
  locale?: DeclaredLocales;

  /** Never rewrite the files. Default: `false`. */
  readOnly?: boolean;

  /** Precedence over the other sources of the same key. Default: `0`. */
  priority?: number;

  /** Name of the source, in the logs. Default: `content source 1`, its position. */
  name?: string;

  /** Overrides how `format` maps the keys of a file onto dictionaries. */
  splitKeys?: SplitKeysMode;

  /**
   * Paths the rule leaves out, in its code and in its content files. Replaces
   * the default list.
   *
   * A name (`generated`) or `**\/generated/**` applies at any depth, a path
   * (`src/legacy/**`) from the project root. The directory a `code` or
   * `content` pattern starts from is read even inside an excluded one.
   *
   * The rules without `code` set what the rest of the project leaves out.
   *
   * Default: `['**\/node_modules/**', '**\/dist/**', '**\/build/**',
   * '**\/.intlayer/**', '**\/*.test.*', '**\/*.spec.*', …]`
   *
   * @example ['**\/node_modules/**', '**\/*.stories.*']
   */
  exclude?: string[];
};

/**
 * Rules of the content, as an object or a list.
 *
 * The list is `readonly`: with a mutable array, the `fill` of the object form
 * is confused with `Array.prototype.fill` and its variables lose their type.
 */
export type ContentConfig = ContentRule | readonly ContentRule[];

/** `content` of a resolved configuration. */
export type ResolvedContentConfig = {
  /** Rules, in the order they are declared. */
  rules: ContentRule[];

  /**
   * Paths the rest of the project leaves out: the `exclude` of the rules
   * without `code`, the default list when none sets one.
   */
  exclude: string[];

  /**
   * Directories the code lives in, as absolute paths: the project root, then
   * the directory each `code` pattern starts from. Not configurable.
   */
  codeDirectories: string[];
};
