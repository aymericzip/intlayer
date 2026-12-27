---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "NGX-Translate से Intlayer में माइग्रेट करें"
description: "compat adapter का उपयोग करके अपने Angular एप्लिकेशन को ngx-translate से Intlayer में माइग्रेट करना सीखें।"
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "प्लगइन का नाम बदलकर `ngxTranslate()` किया गया"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# NGX-Translate से Intlayer में माइग्रेट करें

compat adapter आपके Angular app को templates दोबारा लिखे बिना `ngx-translate` से Intlayer पर ले आता है।

## क्या करें

निम्नलिखित को चलाकर शुरुआत करें:

```bash
npx intlayer init --interactive
```

यह `intlayer.config.ts` बनाता है। फिर `@intlayer/ngx-translate/plugin` के `ngxTranslate()` (Vite, Analog) या `@intlayer/ngx-translate/esbuild` (Angular CLI) से `@ngx-translate/core` को `@intlayer/ngx-translate` पर alias करें। `TranslateModule.forRoot()` की जगह `provideTranslateService()` लगाएँ: adapter में `TranslateModule` नहीं है।

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## यह हुड के अंदर क्या करता है

`ngx-translate` `TranslateService` (`instant`, `get`, `stream`) को `{{ 'KEY' | translate:params }}` pipe और `[translate]` directive के साथ उपयोग करता है।

हुड के अंदर:

- **Services:** `TranslateService`, `getIntlayer` और एक locale observable को wrap करता है, उन्हीं methods के साथ।
- **Pipes & Directives:** Intlayer dictionaries पढ़ने के लिए दोबारा लिखे गए हैं।
- **Loaders:** Intlayer आपकी dictionaries को build time पर compile करता है (या dynamic imports से load करता है), इसलिए आपको किसी HTTP loader की ज़रूरत नहीं: `loader` option और `TranslateHttpLoader` हटा दें। जो loader आप रखते हैं वह चलता रहता है, और उसके translations को dictionaries पर प्राथमिकता मिलती है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

चरण-दर-चरण सेटअप के लिए [ngx-translate माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_ngx-translate_to_intlayer.md) पढ़ें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या मैं Intlayer के साथ अपनी ngx-translate `i18n/*.json` files रख सकता हूँ?">

हाँ। `format: "i18next"` के साथ एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) declare करें, जो ngx-translate के `{{name}}` placeholders से मेल खाता है। हर locale की एक nested file होने पर, `splitKeys: true` जोड़ें ताकि हर top level key एक dictionary बन जाए।

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="क्या `TranslateService.use()` अब भी भाषा बदलता है?">

हाँ। `use('fr')` Intlayer locale set करता है और `onLangChange` emit करता है, इसलिए pipes, directives और `useIntlayer` content एक ही active language share करते हैं। `provideChildTranslateService()` से बनाई गई services `use()` को अपने parent को delegate करती हैं, जो lazy loaded routes के लिए सही है।

</Question>

<Question title="translate pipe text की जगह key क्यों print करता है?">

current language या fallback languages में कोई translation नहीं मिला। Intlayer के साथ, key का पहला हिस्सा dictionary का नाम होता है, इसलिए `'home.title' | translate` को `title` field वाली `home` dictionary चाहिए। custom `missingTranslationHandler` को ये keys मिलती हैं, जिससे migration के दौरान gaps की list बनाने में मदद मिलती है।

</Question>

</FAQ>
