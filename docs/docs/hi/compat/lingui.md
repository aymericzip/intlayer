---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Lingui से Intlayer में माइग्रेट करें"
description: "Lingui से Intlayer में अपने एप्लिकेशन को माइग्रेट करना सीखें compat adapter का उपयोग करके।"
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Lingui से Intlayer में माइग्रेट करें

Lingui से Intlayer पर जाने पर आपका macro workflow बना रहता है: macros वैसे ही रहते हैं, और messages Intlayer का JSON compilation देता है।

## क्या करना है

शुरुआत करने के लिए, अपने प्रोजेक्ट में Intlayer को इनिशियलाइज़ करें:

```bash
npx intlayer init --interactive
```

यह आपका `intlayer.config.ts` बनाता है। `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` को अपने build में रखें, ताकि वह Intlayer compiler से _पहले_ चले। फिर अपनी Vite config में `@intlayer/lingui/plugin` से `lingui()` जोड़ें: यह `@lingui/core` और `@lingui/react` को `@intlayer/lingui` पर alias करता है।

## यह हुड के नीचे क्या करता है

Lingui macros (जैसे `` t`Hello ${name}` `` और `<Trans>`) का उपयोग करता है जो runtime calls जैसे `i18n._(id, values)` में compile होते हैं।

हुड के नीचे:

- **Macros:** वे पहले की तरह compile होते हैं, इसलिए आपका source code नहीं बदलता।
- **Runtime translation:** alias किया गया `i18n._()` Intlayer dictionaries पढ़ता है, जिन्हें एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) आपके catalogs से बनाता है। स्पष्ट message ids इस्तेमाल करें: source text से बने ids catalogs में resolve नहीं होते।
- **ICU capabilities:** Intlayer का ICU parser plural, select और बाकी ICU variants को संभालता है, और rendered output वही रहता है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

चरण-दर-चरण सेटअप के लिए [Lingui माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_lingui_to_intlayer.md) पढ़ें।
