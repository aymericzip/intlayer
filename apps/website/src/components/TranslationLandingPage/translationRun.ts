import {
  type AIProviderId,
  type AIProviderSample,
  getAIProvider,
} from './aiProviders';
import {
  BOOKING_TEXTS,
  CLI_LOCALE_NAMES,
  DOCUMENT_LINES,
  type SampleLocale,
  type SampleText,
  type TargetLocale,
} from './bookingSample';

/** What the visitor translates. */
export const RUN_SUBJECTS = ['content', 'messages', 'documents'] as const;

export type RunSubject = (typeof RUN_SUBJECTS)[number];

/** Provider of a run, or the Intlayer server. */
export type RunProvider = AIProviderId | 'intlayer';

export type RunOptions = {
  subject: RunSubject;
  locales: readonly TargetLocale[];
  provider: RunProvider;
};

/** Line of a file: the value stands apart, to keep its text direction. */
export type FileLine = {
  key: string;
  before: string;
  value?: string;
  after?: string;
  /** Path of the file starting on this line. */
  isPath?: boolean;
  /** Written by the run. */
  isWritten?: boolean;
  /** Language of a written line. */
  locale?: TargetLocale;
};

export type SampleFile = { path: string; lines: FileLine[] };

export const getFileLineText = ({
  before,
  value = '',
  after = '',
}: FileLine): string => `${before}${value}${after}`;

/** Lines of each file, a path starting a new one. */
export const groupFiles = (lines: readonly FileLine[]): SampleFile[] => {
  const files: SampleFile[] = [];

  for (const line of lines) {
    if (line.isPath) files.push({ path: line.before, lines: [] });
    else files.at(-1)?.lines.push(line);
  }

  return files;
};

export type TranslationRun = {
  command: string;
  output: string[];
  file: FileLine[];
};

const CONTENT_FILE = 'src/bookingCard.content.ts';

/** Message keys a developer would write by hand. */
const MESSAGE_KEYS = ['title', 'note', 'submit'] as const;

const getProviderFlags = ({
  id,
  model,
  keyVariable,
}: AIProviderSample): string[] => [
  `--provider ${id}`,
  ...(model ? [`--model ${model}`] : []),
  ...(keyVariable ? [`--api-key $${keyVariable}`] : []),
];

/** First lines of any AI command (`setupAI` of the CLI). */
const getProviderOutput = (provider: RunProvider): string[] => {
  if (provider === 'intlayer') {
    return ['Provider: (default) - Model: (default) - API Key: (not set)'];
  }

  const { id, model, keyVariable } = getAIProvider(provider);

  return [
    '@intlayer/ai found - Run process locally',
    `Provider: ${id} - Model: ${model ?? '(default)'} - API Key: ${keyVariable ? '✓' : '(not set)'}`,
  ];
};

const formatLocaleTag = (locale: SampleLocale): string =>
  `[${CLI_LOCALE_NAMES[locale]}]`.padEnd(18);

const getFillOutput = (
  dictionaryKey: string,
  sourceFile: string,
  locales: readonly TargetLocale[],
  getTargetFile: (locale: TargetLocale) => string
): string[] => [
  `Affected dictionary keys for processing: ${dictionaryKey}`,
  ` - [${dictionaryKey}]  Processing ${sourceFile}`,
  ...locales.map(
    (locale) =>
      ` - [${dictionaryKey}] ${formatLocaleTag(locale)} Preparing ${getTargetFile(locale)}`
  ),
  ` - [${dictionaryKey}]  Translation completed successfully for ${sourceFile}`,
];

/** Lines of a `.content.ts` file holding the texts and their translations. */
export const getContentFileLines = (
  texts: readonly SampleText[],
  locales: readonly TargetLocale[]
): FileLine[] => [
  { key: 'path', before: CONTENT_FILE, isPath: true },
  { key: 'open', before: 'content: {' },
  ...texts.flatMap(({ key, values }) => [
    { key: `${key}-open`, before: `  ${key}: t({` },
    { key: `${key}-en`, before: '    en: "', value: values.en, after: '",' },
    ...locales.map((locale) => ({
      key: `${key}-${locale}`,
      before: `    ${locale}: "`,
      value: values[locale],
      after: '",',
      isWritten: true,
      locale,
    })),
    { key: `${key}-close`, before: '  }),' },
  ]),
  { key: 'close', before: '},' },
];

const getMessageFileLines = (locale: TargetLocale): FileLine[] => [
  {
    key: `${locale}-path`,
    before: `messages/${locale}.json`,
    isPath: true,
  },
  {
    key: `${locale}-open`,
    before: '{ "BookingCard": {',
    isWritten: true,
    locale,
  },
  ...BOOKING_TEXTS.map(({ values }, index) => ({
    key: `${locale}-${MESSAGE_KEYS[index]}`,
    before: `  "${MESSAGE_KEYS[index]}": "`,
    value: values[locale],
    after: index === BOOKING_TEXTS.length - 1 ? '"' : '",',
    isWritten: true,
    locale,
  })),
  { key: `${locale}-close`, before: '} }', isWritten: true, locale },
];

const getDocumentLines = (locale: TargetLocale): FileLine[] => [
  {
    key: `${locale}-path`,
    before: `docs/${locale}/booking.md`,
    isPath: true,
  },
  ...DOCUMENT_LINES[locale].map((line, index) => ({
    key: `${locale}-${index}`,
    before: '',
    value: line,
    isWritten: true,
    locale,
  })),
];

/**
 * Command, terminal output and files of a run. The lines follow the ones
 * printed by `@intlayer/cli`, without the build of the dictionaries.
 */
export const getTranslationRun = ({
  subject,
  locales,
  provider,
}: RunOptions): TranslationRun => {
  const providerFlags =
    provider === 'intlayer' ? [] : getProviderFlags(getAIProvider(provider));
  const localeList = locales.join(' ');
  const providerOutput = getProviderOutput(provider);

  if (subject === 'documents') {
    return {
      command: [
        'npx intlayer doc translate',
        '--doc-pattern "docs/en/**/*.md"',
        '--base-locale en',
        `--locales ${localeList}`,
        ...providerFlags,
      ].join(' '),
      output: [
        ...providerOutput,
        `Translating 1 files to ${locales.length} locales.`,
        'Global Concurrency: 20 chunks in parallel.',
        ...locales.map(
          () => '[docs/en/booking.md]  Split into 1 chunks. Queuing...'
        ),
        ...locales.map(
          (locale, index) =>
            `✔ File docs/${locale}/booking.md completed in ${(1.42 + index * 0.17).toFixed(2)}s.`
        ),
        `✔ Batch completed successfully in ${(1.45 + (locales.length - 1) * 0.17).toFixed(2)}s.`,
      ],
      file: locales.flatMap(getDocumentLines),
    };
  }

  const command = [
    'npx intlayer fill',
    `--output-locales ${localeList}`,
    ...providerFlags,
  ].join(' ');

  if (subject === 'messages') {
    return {
      command,
      output: [
        ...providerOutput,
        ...getFillOutput(
          'BookingCard',
          'en.json',
          locales,
          (locale) => `${locale}.json`
        ),
        ...locales.map(
          (locale) =>
            `Translations of 'BookingCard' written to messages/${locale}.json for locale ${CLI_LOCALE_NAMES[locale]}`
        ),
      ],
      file: locales.flatMap(getMessageFileLines),
    };
  }

  return {
    command,
    output: [
      ...providerOutput,
      ...getFillOutput(
        'booking-card',
        'bookingCard.content.ts',
        locales,
        () => 'bookingCard.content.ts'
      ),
      `Translations of 'booking-card' written to ${CONTENT_FILE}`,
    ],
    file: getContentFileLines(BOOKING_TEXTS, locales),
  };
};
