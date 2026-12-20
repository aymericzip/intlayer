import type { ContentFormat, SplitKeysMode } from '@intlayer/types/contentRule';
import type { DictionaryFormat } from '@intlayer/types/dictionary';

/** Convention of a {@link ContentFormat}. */
export type ContentFormatConvention = {
  /** Syntax of the messages. */
  syntax: DictionaryFormat;

  /** Default `content`, when the files have a conventional place. */
  defaultContent?: string;

  /**
   * How the keys of a file that does not name its dictionary map onto
   * dictionaries.
   */
  splitKeys: SplitKeysMode;

  /** Dictionary of a file that is not split, without a key in its path. */
  defaultKey?: string;

  /** Packages reading these files, the first one being the library itself. */
  packages: readonly string[];
};

/**
 * Conventions of every format: the only place they are defined, for the
 * build, `init`, `config migrate` and the tools.
 */
export const CONTENT_FORMATS = {
  intlayer: { syntax: 'intlayer', splitKeys: true, packages: [] },
  icu: { syntax: 'icu', splitKeys: true, packages: [] },
  po: {
    syntax: 'po',
    splitKeys: false,
    defaultKey: 'messages',
    packages: [],
  },
  'next-intl': {
    syntax: 'icu',
    defaultContent: '/messages/{{locale}}.json',
    splitKeys: true,
    packages: ['next-intl', 'use-intl'],
  },
  'react-intl': {
    syntax: 'icu',
    defaultContent: '/src/i18n/{{locale}}.json',
    splitKeys: 'key-prefix',
    packages: ['react-intl'],
  },
  i18next: {
    syntax: 'i18next',
    defaultContent: '/src/locales/{{locale}}/{{key}}.json',
    splitKeys: false,
    defaultKey: 'translation',
    packages: ['i18next', 'react-i18next', 'next-i18next', 'i18next-vue'],
  },
  'vue-i18n': {
    syntax: 'vue-i18n',
    defaultContent: '/locales/{{locale}}/{{key}}.json',
    splitKeys: true,
    packages: ['vue-i18n', '@nuxtjs/i18n'],
  },
  lingui: {
    syntax: 'icu',
    defaultContent: '/src/locales/{{locale}}/{{key}}.po',
    splitKeys: false,
    defaultKey: 'messages',
    packages: ['@lingui/core', '@lingui/react'],
  },
} as const satisfies Record<ContentFormat, ContentFormatConvention>;

/** Convention of a format, an absent one meaning Intlayer content. */
export const getContentFormatConvention = (
  format: ContentFormat | undefined
): ContentFormatConvention => CONTENT_FORMATS[format ?? 'intlayer'];
