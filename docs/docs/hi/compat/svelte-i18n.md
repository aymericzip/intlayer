---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Svelte I18n से Intlayer में माइग्रेट करें"
description: "compat adapter का उपयोग करके अपने Svelte एप्लिकेशन को svelte-i18n से Intlayer में माइग्रेट करना सीखें।"
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Svelte I18n से Intlayer में माइग्रेट करें

अपने Svelte एप्लिकेशन को `svelte-i18n` से Intlayer में माइग्रेट करना compat adapter का उपयोग करके बस एक पल में संभव है।

## क्या करें

अपने प्रोजेक्ट में init command चलाएँ:

```bash
npx intlayer init --interactive
```

यह `intlayer.config.ts` generate करता है। फिर अपने SvelteKit / Vite plugins में `@intlayer/svelte-i18n/plugin` से `svelteI18nVitePlugin()` जोड़ें: यह `svelte-i18n` को `@intlayer/svelte-i18n` पर alias करता है। content rule में `format: "icu"` सेट करें: `init` फ़िलहाल `i18next` लिखता है, जिससे `{name}` सादे text के रूप में छपता है।

## यह हुड के तहत क्या करता है

svelte-i18n, stores (`$_`, `$t`, `$format` आदि) और ICU MessageFormat पर बना है।

हुड के तहत:

- **Stores:** `@intlayer/svelte-i18n` इन्हें दोबारा implement करता है। `$_` मौजूदा locale से derived store है जो Intlayer resolver लौटाता है।
- **Keys:** `$_('home.title')` जैसी flat key में पहला segment Intlayer dictionary का नाम होता है।
- **ICU Syntax:** साझा ICU resolver इसे `intl-messageformat` की तरह parse करता है।
- **Formatters:** `$date`, `$time` और `$number` cached `Intl.DateTimeFormat` / `Intl.NumberFormat` instances इस्तेमाल करते हैं और आपके named formats मानते हैं।
- **Babel/SWC Analysis:** Intlayer analyzer build time पर आपकी `.svelte` files में store calls (`$_`) पढ़ता है, ताकि पता चले कि आप कौन सी dictionaries और fields इस्तेमाल करते हैं।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

चरण-दर-चरण सेटअप के लिए [svelte-i18n माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_svelte-i18n_to_intlayer.md) पढ़ें।
