---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: الترحيل من NGX-Translate إلى Intlayer
description: تعرّف على كيفية ترحيل تطبيق Angular الخاص بك من ngx-translate إلى Intlayer باستخدام محول التوافق.
keywords:
  - ngx-translate
  - angular
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "إعادة تسمية الإضافة إلى `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من NGX-Translate إلى Intlayer

ينقل محول التوافق تطبيق Angular من `ngx-translate` إلى Intlayer دون إعادة كتابة القوالب.

## ما يجب فعله

ابدأ بتشغيل:

```bash
npx intlayer init --interactive
```

هذا ينشئ `intlayer.config.ts`. بعد ذلك وجّه `@ngx-translate/core` إلى `@intlayer/ngx-translate` باستخدام `ngxTranslate()` من `@intlayer/ngx-translate/plugin` (Vite و Analog) أو `@intlayer/ngx-translate/esbuild` (Angular CLI). استبدل `TranslateModule.forRoot()` بـ `provideTranslateService()`: لا يحتوي المحول على `TranslateModule`.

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

## كيف يعمل تحت الغطاء

يستخدم `ngx-translate` `TranslateService` (`instant` و `get` و `stream`) جنباً إلى جنب مع pipe `{{ 'KEY' | translate:params }}` و directive `[translate]`.

تحت الغطاء:

- **الخدمات:** يغلف `TranslateService` الدالة `getIntlayer` و observable للغة، بالدوال نفسها.
- **Pipes والتوجيهات:** أعيدت كتابتها لتقرأ قواميس Intlayer.
- **Loaders:** يترجم Intlayer قواميسك في وقت البناء (أو يحملها بواردات ديناميكية)، لذا لا تحتاج إلى أي محمل HTTP: أزل الخيار `loader` و `TranslateHttpLoader`. المحمل الذي تبقيه يستمر في العمل، وتكون لترجماته الأولوية على القواميس.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

للإعداد خطوة بخطوة، اقرأ [دليل الترحيل من ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_ngx-translate_to_intlayer.md).

## الأسئلة الشائعة

<FAQ>

<Question title="هل يمكنني الاحتفاظ بملفات `i18n/*.json` الخاصة بـ ngx-translate مع Intlayer؟">

نعم. صرّح بـ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "i18next"`، التي تطابق العناصر النائبة `{{name}}` في ngx-translate. مع ملف متداخل واحد لكل لغة، أضف `splitKeys: true` ليصبح كل مفتاح في المستوى الأعلى قاموسًا.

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

<Question title="هل ما زال `TranslateService.use()` يغيّر اللغة؟">

نعم. يضبط `use('fr')` لغة Intlayer ويطلق `onLangChange`، لذا تتشارك الـ pipes والتوجيهات ومحتوى `useIntlayer` لغة نشطة واحدة. والخدمات المنشأة عبر `provideChildTranslateService()` تفوّض `use()` إلى الخدمة الأم، وهذا يناسب المسارات المحمَّلة بشكل كسول.

</Question>

<Question title="لماذا تعرض pipe الترجمة المفتاح بدلًا من النص؟">

لم تُوجد ترجمة في اللغة الحالية أو في اللغات الاحتياطية. مع Intlayer، يحدد الجزء الأول من المفتاح اسم القاموس، لذا يحتاج `'home.title' | translate` إلى قاموس `home` يحتوي على حقل `title`. يستقبل `missingTranslationHandler` المخصص هذه المفاتيح، ما يساعدك على حصر النواقص أثناء الترحيل.

</Question>

</FAQ>
