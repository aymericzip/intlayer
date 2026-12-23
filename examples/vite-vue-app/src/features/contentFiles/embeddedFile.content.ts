import { type Dictionary, file, md, t } from 'intlayer';

/** Embeds one Markdown file per locale with `file()`. */
const embeddedFileContent = {
  key: 'embedded-file-demo',

  content: {
    terms: t({
      en: md(file('./files/terms.en.md')),
      fr: md(file('./files/terms.fr.md')),
      es: md(file('./files/terms.es.md')),
      ru: md(file('./files/terms.ru.md')),
      ja: md(file('./files/terms.ja.md')),
      ko: md(file('./files/terms.ko.md')),
      zh: md(file('./files/terms.zh.md')),
      ar: md(file('./files/terms.ar.md')),
      it: md(file('./files/terms.it.md')),
      'en-GB': md(file('./files/terms.en-GB.md')),
      pt: md(file('./files/terms.pt.md')),
      hi: md(file('./files/terms.hi.md')),
      tr: md(file('./files/terms.tr.md')),
      pl: md(file('./files/terms.pl.md')),
      id: md(file('./files/terms.id.md')),
      vi: md(file('./files/terms.vi.md')),
      uk: md(file('./files/terms.uk.md')),
      'he-IL': md(file('./files/terms.he-IL.md')),
      de: md(file('./files/terms.de.md')),
    }),
  },
} satisfies Dictionary;

export default embeddedFileContent;
