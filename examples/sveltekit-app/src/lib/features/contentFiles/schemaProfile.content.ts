import { type Dictionary, t } from 'intlayer';

/**
 * Validated against the `profile` zod schema of `intlayer.config.ts`: a
 * missing field or a wrong type fails the build, in every locale.
 */
const schemaProfileContent = {
  key: 'schema-profile',
  schema: 'profile',

  content: {
    name: 'Ada Lovelace',
    role: t({
      en: 'Lead translator',
      fr: 'Traductrice principale',
      es: 'Traductora principal',
      ru: 'Ведущий переводчик',
      ja: 'リード翻訳者',
      ko: '수석 번역가',
      zh: '首席译者',
      ar: 'رئيسة المترجمين',
      it: 'Responsabile traduzioni',
      'en-GB': 'Lead translator',
      pt: 'Tradutora principal',
      hi: 'मुख्य अनुवादक',
      tr: 'Baş çevirmen',
      pl: 'Główna tłumaczka',
      id: 'Penerjemah utama',
      vi: 'Trưởng nhóm dịch',
      uk: 'Провідна перекладачка',
      'he-IL': 'מתרגמת ראשית',
      de: 'Leitung Übersetzung',
    }),
    yearsOfExperience: 8,
  },
} satisfies Dictionary;

export default schemaProfileContent;
