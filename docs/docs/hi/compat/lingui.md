---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Astro सेटअप जोड़ा गया"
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

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Astro के साथ `astro-intlayer/compat` का इंटीग्रेशन इस्तेमाल करें। यह `intlayer()` और Vite प्लगइन की जगह लेता है, और आपके `@lingui/*` इम्पोर्ट वैसे ही रहते हैं:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## यह हुड के नीचे क्या करता है

Lingui macros (जैसे `` t`Hello ${name}` `` और `<Trans>`) का उपयोग करता है जो runtime calls जैसे `i18n._(id, values)` में compile होते हैं।

हुड के नीचे:

- **Macros:** वे पहले की तरह compile होते हैं, इसलिए आपका source code नहीं बदलता।
- **Runtime translation:** alias किया गया `i18n._()` Intlayer dictionaries पढ़ता है, जिन्हें एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) आपके catalogs से बनाता है। स्पष्ट message ids इस्तेमाल करें: source text से बने ids catalogs में resolve नहीं होते।
- **ICU capabilities:** Intlayer का ICU parser plural, select और बाकी ICU variants को संभालता है, और rendered output वही रहता है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

चरण-दर-चरण सेटअप के लिए [Lingui माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_lingui_to_intlayer.md) पढ़ें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या मैं Intlayer के साथ अपने Lingui `.po` catalogs रख सकता हूँ?">

हाँ। `format: "lingui"` के साथ एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) declare करें। `locales/en/messages.po` जैसी file `messages` dictionary बन जाती है, और `@lingui/format-json` के JSON catalogs भी उसी rule के साथ काम करते हैं।

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="क्या `@intlayer/lingui` पर switch करने के बाद भी `i18n.load()` काम करता है?">

हाँ, fallback के रूप में। `i18n.load()` या `loadAndActivate()` को pass किए गए messages तब इस्तेमाल होते हैं जब कोई id compiled dictionaries में न मिले, जिन्हें प्राथमिकता मिलती है। वे catalogs फिर भी आपके bundle में जाते हैं और adapter development में warning log करता है, इसलिए content rule के उन्हें cover करने के बाद imports हटा दें।

</Question>

<Question title="मेरा app translation की जगह source message क्यों दिखाता है?">

id नहीं मिली, इसलिए adapter आपके code में लिखे `message` पर, और फिर id पर fallback करता है। आम वजह source text से generate हुई id होती है। हर message को अपने catalog से मेल खाती एक explicit id दें, जैसे `t({ id: "hero.title", message: "Welcome" })` या `<Trans id="hero.title">`।

</Question>

</FAQ>
