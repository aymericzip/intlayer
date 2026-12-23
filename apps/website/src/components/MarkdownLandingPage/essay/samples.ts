/** The same page in three files, for the language note. */
export const LANGUAGE_FILES = {
  en: {
    markdown: '# Pour-over coffee\n\nThree minutes, no more.',
  },
  fr: {
    markdown: '# Le café filtre\n\nTrois minutes, pas plus.',
  },
  ja: {
    markdown: '# ハンドドリップ\n\n抽出は3分です。',
  },
} as const;

export type SampleLanguage = keyof typeof LANGUAGE_FILES;

/** Front matter of the sample page, with the value code reads for each field. */
export const FRONT_MATTER_FIELDS = [
  { name: 'title', yaml: 'Pour-over coffee', value: "'Pour-over coffee'" },
  { name: 'author', yaml: 'Lena', value: "'Lena'" },
  { name: 'minutes', yaml: '3', value: '3' },
  { name: 'tags', yaml: '[coffee, guide]', value: "['coffee', 'guide']" },
] as const;

/** Tag removed by `tagfilter`. */
export const UNWANTED_TAG = '<script>steal()</script>';
