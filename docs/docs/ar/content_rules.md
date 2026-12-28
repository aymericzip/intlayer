---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "قواعد المحتوى: أين يقرأ Intlayer ترجماتك ويكتبها"
description: "اضبط مكان المحتوى عبر قواعد المحتوى: ملفات .content، وملفات رسائل next-intl أو i18next أو vue-i18n أو react-intl أو Lingui، وأهداف الاستخراج، وأهداف AI fill."
keywords:
  - قواعد المحتوى
  - الإعداد
  - ملفات الرسائل
  - next-intl
  - i18next
  - Lingui
  - المترجم
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "يمكن لحقل `content` في القاعدة تغيير الامتداد `.content`، مثل `.i18n.ts`. إضافة `exclude` إلى القواعد بدل `system.excludedPath`؛ القاعدة الأكثر دقة هي التي تحدد ما يُستبعد. يسمّي `code` كودًا خارج المشروع أو داخل حزمة، بدل `system.codeDir`. إضافة قواعد المحتوى التي تستبدل `content.contentDir` و`compiler.output` و`dictionary.fill` وإضافات sync"
author: aymericzip
---

# قواعد المحتوى

يخبر الحقل `content` في `intlayer.config.ts` Intlayer بمكان محتواك. وهو يستبدل `content.contentDir` و`compiler.output` و`dictionary.fill` وإضافات `syncJSON` / `syncPO` من v9.

تجيب كل قاعدة عن ثلاثة أسئلة كحد أقصى:

- **`code`**: على أي مكوّنات تنطبق، عندما يستخرج [المترجم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) أو `intlayer extract` منها النصوص؟
- **`content`**: أين يوجد محتوى هذه المكوّنات، أو أي ملفات يجب قراءتها؟
- **`fill`**: أين تذهب الترجمات بالذكاء الاصطناعي؟

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="ملفات JSON الخاصة بـ i18n، يفحصها ويكملها الذكاء الاصطناعي" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## جدول المحتويات

<TOC/>

## قد لا تحتاج إلى أي قاعدة

بدون `content`، يقرأ Intlayer كل ملفات `.content.*` في المشروع (`.ts`، `.tsx`، `.js`، `.json`، `.jsonc`، `.json5`، `.md`، `.mdx`، `.yaml`…) ويكتب المترجم `./{{fileName}}.content.ts` بجانب كل مكوّن (`.content.js` في مشروع بدون TypeScript).

تُقرأ ملفات `.content.*` مهما كانت القواعد التي تضيفها، ما لم تقم إحداها [بتغيير امتدادها](#تغيير-الامتداد) أو [بتقييد أماكن البحث عنها](#وصفات). `node_modules` ومخرجات الـ build (`dist` و`build` و`.next`…) وملفات الاختبار افتراضيًا.

## إضافة نظام تصميم (design system)

لاستخدام مكوّنات نظام تصميم موجود خارج المشروع، أضف قاعدة تسمّي كوده. يبقى السلوك الافتراضي لبقية المشروع.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

تُقرأ أيضًا ملفات `.content` الموجودة بجانب مكوّنات نظام التصميم، ويستخرج المترجم محتواها بجانبها. تعمل الحزمة المثبّتة بالطريقة نفسها: `{ code: "@my-org/design-system/dist/**" }`. أما ملفات `.content` المترجمة داخل `dist` أو `node_modules` فلا تُقرأ، فلا يُعلن أي قاموس مرتين.

## تغيير الامتداد

سمِّ ملفات المحتوى `.i18n.ts` بدلًا من `.content.ts` بقاعدة تغطي المشروع بأكمله:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

تحل هذه القاعدة محل السلوك الافتراضي: تُقرأ جميع ملفات `.i18n.*` (`.i18n.ts` و`.i18n.json` و`.i18n.md`…)، ويكتب المُصرّف (compiler) ملفات `.i18n.ts`، ولا تعود ملفات `.content.*` تُقرأ. أعد تسمية الملفات الموجودة عند إضافتها.

مع `code` أضيق، مثل `src/shop/**`، تُقرأ ملفات `.i18n.*` في ذلك المجلد إضافةً إلى ملفات `.content.*` في المشروع.

القاعدة التي ينتهي مسارها بـ `.json` أو `.po` تصف ملفات رسائل، مهما كان ما يسبق الامتداد، باستثناء `.content.json` الذي يبقى ملف محتوى: `./{{key}}.i18n.json` يحتوي على رسائل فقط. اكتب `./{{fileName}}.i18n.{{format}}` لترك الصيغة مفتوحة.

## استبعاد الملفات

يسرد `exclude` المسارات التي تستبعدها القاعدة، من كودها ومحتواها. بدونه تُطبَّق القائمة الافتراضية.

```ts fileName="intlayer.config.ts"
content: [
  // بقية المشروع
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // نظام التصميم يحتفظ بالقائمة الافتراضية
  { code: "../../packages/design-system/src/**" },
],
```

- تعيين `exclude` يستبدل القائمة الافتراضية لتلك القاعدة.
- القواعد بدون `code` تحدد ما تستبعده بقية المشروع.
- كما في `.gitignore`، يسري الاسم (`generated`) على أي عمق، ويسري المسار (`src/legacy/**`) انطلاقًا من جذر المشروع.
- يُقرأ المجلد الذي يبدأ منه glob الخاص بـ `code` أو `content` حتى لو كان داخل مجلد مستبعد (`node_modules/@my-org/ui`). وتسري الاستثناءات ما دونه.
- عندما تطابق عدة قواعد ملفًا ما، تسري القاعدة الأكثر دقة ويحدد `exclude` الخاص بها المصير. لا تستعيد قاعدة أوسع، ولا بقية المشروع، ملفًا استبعدته.
- لمعالجة مجلد على حدة، امنحه قاعدته الخاصة: مع `{ code: "src/**", exclude: ["src/admin"] }`، تؤدي إضافة `{ code: "src/admin/public/**" }` إلى إعادة هذا المجلد.
- لا يقبل `code` أنماط `!`: اذكر هذه المسارات في `exclude`.

## الأشكال المقبولة

| ما تكتبه                  | ما يقرأه Intlayer      |
| ------------------------- | ---------------------- |
| لا شيء                     | السلوك الافتراضي        |
| `{ format: 'next-intl' }` | قاعدة واحدة            |
| `[{ … }, { … }]`          | عدة قواعد              |
| `[]`                      | ملفات `.content.*` فقط |

يستبدل `content` الخاص بالمشروع ذلك الموجود في [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md). لتوسيعه، استورد الـ preset وانشر (spread) مصفوفته.

## حقول القاعدة

| الحقل       | الوصف                                                                                                               | الافتراضي                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `code`      | glob (أو قائمة glob) للمكوّنات التي يتبع محتواها المستخرج هذه القاعدة. يمكن أن يكون خارج المشروع أو داخل حزمة.       | لا شيء: القاعدة للقراءة فقط              |
| `content`   | مسار المحتوى أو glob الخاص به.                                                                                      | اصطلاح `format`                          |
| `fill`      | مكان الترجمات بالذكاء الاصطناعي. القيمة `false` تعطّل fill للقاعدة أو للغة واحدة.                                     | `content`، أو الملف نفسه                |
| `key`       | مفتاح القاموس، مثل `` ({ key }) => `shop-${key}` `` أو `'common'`.                                                  | حسب اسم المكوّن                          |
| `format`    | المكتبة التي تُكتب لها الملفات: `next-intl`، `react-intl`، `i18next`، `vue-i18n`، `lingui`، `icu`، `po`، `intlayer`. | `intlayer`                              |
| `locale`    | لغة الملف الذي لا يحتوي مساره على `{{locale}}`.                                                                      | `defaultLocale`                         |
| `readOnly`  | لا تُعاد كتابة هذه الملفات أبدًا. تحتاج الترجمات حينها إلى مسار `fill`.                                                | `false`                                 |
| `priority`  | ترتيب الدمج عندما تعلن عدة مصادر المفتاح نفسه.                                                                      | `0`                                     |
| `name`      | اسم المصدر في السجلات وفي Studio.                                                                                    | `content source 1`: حسب موضعه           |
| `splitKeys` | ما إذا كان كل مفتاح علوي في الملف قاموسًا مستقلًا. تقسّم `'key-prefix'` معرّفات Lingui حسب المقطع الأول.                  | اصطلاح `format`                          |
| `exclude`   | مسارات مستبعدة من كود القاعدة ومحتواها. تعيينه يستبدل القائمة الافتراضية.                                            | `node_modules` وملفات البناء والاختبارات |

## المسارات والمتغيرات

المسار دالة أو قالب `{{variable}}`. كلاهما متكافئ. في TypeScript، يُفضَّل استخدام الدالة: المتغيرات ذات أنواع.

<Tabs>
  <Tab label="دالة (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="قالب (JSON، JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

القيم لـ `src/pages/home/HeroBanner.tsx`:

| المتغير              | القيمة           | في `key` |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | نعم      |
| `fileName`           | `heroBanner`     | نعم      |
| `key`                | `hero-banner`    | نعم      |
| `componentDirPath`   | `src/pages/home` | نعم      |
| `componentFileName`  | `HeroBanner`     | نعم      |
| `componentExtension` | `.tsx`           | نعم      |
| `componentFormat`    | `ts`             | نعم      |
| `locale`             | `fr`             | لا        |
| `extension`          | `.content.ts`    | لا        |
| `format`             | `ts`             | لا        |

مع `format: 'i18next'`، تقبل القوالب أيضًا `{{lng}}` و`{{ns}}`.

من أين يبدأ المسار:

| يبدأ المسار بـ | قاعدة مع `code` | قاعدة بدون `code` |
| -------------- | --------------- | ----------------- |
| `./`, `../`    | مجلد المكوّن     | جذر المشروع       |
| `/` أو لا شيء   | جذر المشروع     | جذر المشروع       |

يجب أن تكتفي دالة مسار ملف الرسائل باستيفاء متغيراتها: يستنتج Intlayer المفتاح من مسار الملف.

## عندما تتداخل القواعد

لا يهم ترتيب القواعد: تُطبَّق الأكثر دقة. يقارن Intlayer، بالترتيب، عدد المقاطع الحرفية، ثم عدد الأحرف الحرفية، ثم الأقل من `**` وأحرف البدل.

| الملف                     | القواعد                                               | المطبّقة                   |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

عندما تتساوى قاعدتان في الدقة تمامًا، تُطبَّق الأخيرة ويعرض Intlayer تحذيرًا. لرؤية القاعدة التي تنطبق على ملف ولماذا:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## الصيغ

يحدد `format` صيغة الرسائل، وكيفية تقسيم الملفات إلى قواميس، والمسار الافتراضي:

| `format`                  | الصيغة         | القاموس الواحد هو                                             | `content` الافتراضي                     |
| ------------------------- | -------------- | ------------------------------------------------------------- | -------------------------------------- |
| لا شيء، `.content.*`       | intlayer       | ملف واحد                                                      | `./{{fileName}}.content.ts`            |
| `next-intl` (وuse-intl)   | ICU            | مفتاح علوي                                                    | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU            | المقطع الأول من المعرّف                                         | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-، next-) | i18next        | ملف واحد (namespace)                                          | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (وNuxt)        | vue-i18n       | ملف واحد مع `{{key}}`، وإلا مفتاح علوي                         | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU أو gettext | الكتالوج كاملًا                                                 | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext   | ملف واحد مع `{{key}}`، وإلا مفتاح علوي (`icu`) أو الملف (`po`) | لا شيء: عيّن `content`                   |

الصيغة التي تحمل اسم مكتبة هي عقد: تقرأ المكتبة الملفات التي كتبها Intlayer دون Intlayer، وتبقى الترجمة المفقودة مفقودة ليُطبَّق الـ fallback الخاص بالمكتبة، ولا تُضاف أي بيانات وصفية لـ Intlayer.

يمكن أيضًا كتابة ملفات الرسائل بـ TypeScript أو JavaScript، كتصدير افتراضي أو ككائن واحد مُصدَّر:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

يعدّل Intlayer الرسائل المكتوبة في الملف ويحافظ على بقية الشيفرة: الاستيرادات والأنواع و`as const` والتعليقات. يجب أن يتضمن المسار اللغة، أو أن تحدد القاعدة `locale`. تُقرأ الرسائل التي يستوردها الملف أو يحسبها، لكن تغييرها خطأ: وجّه القاعدة إلى الملفات التي تحتويها، مثل `/messages/${locale}/${key}.ts`، حيث يُتجاهل كل `index.ts`.

المحتوى الذي لا تستطيع المكتبة قراءته يسبب خطأً ولا يُكتب أبدًا بشكل تقريبي. يحدد Intlayer القاموس والحقل والبديل. تم التحقق مع كل مكتبة بنفسها:

| المحتوى                             | ICU (next-intl, react-intl) | Lingui                  | vue-i18n | i18next |
| ----------------------------------- | --------------------------- | ----------------------- | -------- | ------- |
| نص، `insert()`، `md()`              | نعم                         | نعم                     | نعم      | نعم     |
| `html()` مع وسوم                    | نعم (rich text)             | نعم (خام، لـ `<Trans>`) | نعم      | نعم     |
| `html()` مع سمات                    | لا                           | نعم                     | نعم      | نعم     |
| `plural()` على `count`              | نعم                         | نعم                     | نعم      | نعم     |
| `plural()` مع `#` حرفي              | نعم                         | لا                       | نعم      | نعم     |
| `plural()` على متغير آخر            | نعم                         | نعم                     | نعم      | لا       |
| `enu()` بأرقام محددة                | نعم                         | نعم                     | نعم      | لا       |
| `enu()` مع نطاقات (`<=3`)، `cond()` | لا                           | لا                       | لا        | لا       |
| `gender()`, `select()`              | نعم                         | نعم                     | لا        | نعم     |
| `nest()` لحقل                       | لا                           | لا                       | لا        | نعم     |
| نص حول `plural()` (مصفوفة)          | نعم                         | نعم                     | لا        | لا       |
| أرقام، قيم منطقية                   | لا                           | لا                       | لا        | نعم     |

يُهرَّب النص المستخرج وفق الصيغة المستهدفة (`{` و`}` و`'` و`<` في ICU، و`{` و`}` و`@` و`|` في vue-i18n). لا يملك i18next تهريبًا لـ `{{` و`$t(`: يتوقف الاستخراج عندها ويقترح تعليق `intlayer-ignore-next-line`.

## وصفات

<Tabs>
  <Tab label="مكتبة موجودة">

أبقِ ملفات رسائل مكتبتك كما هي. يُطبَّق المسار الافتراضي للصيغة:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="مسار مخصص">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

`loadPath` في i18next هو URL: غالبًا ما يكون `/locales/…` هو الملف `/public/locales/…`.

  </Tab>
  <Tab label="ترحيل تدريجي">

تبقى الملفات الحالية، وينتقل الكود الجديد إلى ملفات `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="الاستخراج إلى next-intl">

يكتب المترجم كل مكوّن كمفتاح في `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

حالات أخرى:

```ts
// ملف JSON واحد لكل قسم، مع بقاء قاموس واحد لكل مكوّن في الـ bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui مع الاستخراج، مقسّم حسب المقطع الأول من المعرّف
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// ملف JSON واحد لكل لغة بجانب كل مكوّن
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// مصدر للقراءة فقط، والترجمات تُكتب في مكان آخر
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// تقييد أماكن البحث عن ملفات .content (`contentDir` في v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## أين يُكتب المحتوى

كل أداة تكتب (المترجم، `intlayer extract`، `intlayer fill`، `intlayer pull`، المحرر المرئي وإضافة VS Code) تتبع القواعد نفسها:

- المفتاح الموجود يُعاد كتابته في الملف الذي يعلنه؛
- المفتاح الجديد المستخرج من مكوّن يذهب إلى `content` القاعدة الأكثر دقة؛
- تذهب الترجمات إلى `fill` ملف `.content`، ثم `fill` القاعدة، ثم `content` إذا كان يعتمد على `{{locale}}`، وإلا إلى الملف نفسه.

تحافظ الملفات على ترتيب مفاتيحها، وشكلها المسطّح أو المتداخل، وإزاحتها، و`$schema`، وتعليقاتها. في الملف المشترك، تُعاد كتابة المفاتيح التي تغيّرت فقط.

## الترحيل من v9

رقِّ الحزم ورحّل إعداد TypeScript أو JavaScript أو JSON بأمر واحد:

```bash
npx intlayer@latest upgrade
```

إذا كانت حزمك بالفعل على v10، يرحّل `npx intlayer config migrate` الإعداد فقط. الإعداد بدون `content` لا يحتاج إلى أي قاعدة: تُقرأ كل ملفات `.content.*` افتراضيًا.

| v9                               | v10                                             |
| -------------------------------- | ----------------------------------------------- |
| `content.contentDir`             | قاعدة بدون `code`، مع glob                      |
| `content.fileExtensions`         | أُزيل: تُقرأ كل الامتدادات                         |
| `content.codeDir`                | قاعدة مع `code`، مثل `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` القواعد                               |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`            |
| `compiler.output`                | `{ code: '**/*', content }`                     |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``         |
| `compiler.noMetadata`            | أُزيل: ملفات الرسائل لا تحمل بيانات وصفية         |
| `dictionary.fill`                | `fill` القاعدة                                  |
| `syncJSON({ source, format })`   | `{ content, format }`                           |
| `syncPO({ source })`             | `{ content }` مع مسار `.po`                     |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                   |
| `location` الإضافة                | `name`                                          |

لا تزال إضافات sync تعمل في v10، مع تحذير، وستُزال في إصدار لاحق. راجع [ملاحظات إصدار v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v10.md).

## الأسئلة الشائعة

<FAQ>

<Question title="هل يستطيع Intlayer compiler كتابة السلاسل المستخرجة في ملفات JSON الخاصة بـ next-intl أو i18next؟">

نعم. أضف قاعدة محتوى بنمط glob في `code` مع `format` الخاص بالمكتبة، مثل `content: { code: "src/**/*.tsx", format: "next-intl" }`. عندها يكتب المترجم و`intlayer extract` سلاسل تلك المكونات في ملفات رسائل تلك المكتبة، التي تظل قادرة على قراءتها دون Intlayer. ودون نمط `code` لا يُستخرج إليها أي شيء.

</Question>

<Question title="كيف أمنع Intlayer من فحص ملفات stories أو مجلد قديم (legacy)؟">

أدرجها في حقل `exclude` لإحدى القواعد. ضبط `exclude` يستبدل القائمة الافتراضية، لذا كرّر القيم الافتراضية التي ما زلت تحتاجها، مثل `node_modules` ومجلدات البناء وملفات الاختبار:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="لماذا يتم تجاهل ملفات .content.ts بعد أن أضفت قاعدة محتوى؟">

القاعدة التي تشمل المشروع كله وتسمي امتدادًا آخر، مثل `./${componentName}.i18n.ts` مع `code: "**/*"`، تستبدل السلوك الافتراضي، فلا تعود ملفات `.content.*` تُقرأ. أعد تسميتها، أو ضيّق نمط `code` ليشمل مجلدًا واحدًا. تحقق أيضًا من `exclude` في قواعدك، وشغّل `npx intlayer config explain <file>` لمعرفة القاعدة المطبقة.

</Question>

</FAQ>

## ذو صلة

- [الإعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [المترجم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/autoFill.md)
- [محوّلات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat)
