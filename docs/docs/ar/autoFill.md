---
createdAt: 2025-03-13
updatedAt: 2026-12-20
priority: 8
title: "Auto Fill: ترجمة المحتوى الناقص تلقائيًا"
description: "استخدم auto fill في Intlayer لتوليد الترجمات الناقصة من لغة المصدر وكتابتها في ملفات المحتوى الصحيحة."
keywords:
  - التعبئة التلقائية
  - أتمتة المحتوى
  - المحتوى الديناميكي
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "استبدال `dictionary.fill` بـ `fill` في قواعد المحتوى. ملفات الرسائل (next-intl، i18next…) تُملأ أيضًا"
  - version: 6.0.0
    date: 2025-09-20
    changes: "إضافة التهيئة العامة"
  - version: 6.0.0
    date: 2025-09-17
    changes: "إضافة متغير `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية السجل"
author: aymericzip
---

# ملء ترجمات ملفات إعلان المحتوى

**ملء ملفات إعلان المحتوى تلقائياً** في CI الخاص بك هو وسيلة لتسريع سير عملك التطويري.

## فهم السلوك

يتضمن أمر `fill` وضعين:

- **Complete**: ملء جميع المحتوى المفقود تلقائياً لكل لغة وتعديل الملف الحالي، أو ملف آخر إذا تم تحديده. أي أن وضع الملء الكامل سيتخطى ترجمة المحتوى الموجود، إذا كان مترجماً بالفعل.
- **Review**: ملء **جميع** المحتوى تلقائياً لكل لغة وإنشاء ملف معين، أو ملف آخر إذا تم تحديده.

سيعالج أمر `fill` جميع ملفات إعلان المحتوى حسب اللغة. أي أنه لن يعالج محتواك البعيد من نظام إدارة المحتوى (Studio). يتضمن نظام إدارة المحتوى إدارة ترجمات خاصة به.
ملفات الرسائل التي تُقرأ عبر [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) (next-intl، i18next، vue-i18n، react-intl، Lingui…) تُملأ أيضًا، بصيغتها الخاصة.

تتضمن الملفات المُنشأة حديثاً تعليمة `filled` كبيانات وصفية للقاموس. ستُستخدم هذه التعليمة بواسطة Intlayer لمعرفة ما إذا كان الملف قد تم ملؤه تلقائياً أم لا، وتخطيه من الترجمة مرة أخرى إذا كانت موجودة.

سيأخذ Intlayer في الاعتبار أيضاً التعليمة التالية للملء التلقائي:

- من `.content.{ts|js|json}` الخاص بك → تعليمة `fill`
- من ملف الإعداد `intlayer.config.ts` → `fill` في قاعدة المحتوى الخاصة بالملف
- سيتم تعيينها إلى `true` بشكل افتراضي وإلا

بالنسبة لملف إعلان محتوى لكل لغة، تُكتب كل لغة أخرى بجانبه: ينتج `example.en.content.ts` الملفات `example.fr.content.json` و`example.es.content.json`…

## السلوك الافتراضي

بشكل افتراضي، يتم تعيين `fill` إلى `true` عالميًا، مما يعني أن Intlayer سيملأ تلقائيًا جميع ملفات المحتوى وتحرير الملف نفسه. يمكن تخصيص هذا السلوك بعدة طرق:

### خيارات الإعدادات العامة

1. **`fill: true` (افتراضي)** - ملء جميع اللغات تلقائياً وتعديل الملف الحالي
2. **`fill: false`** - تعطيل الملء التلقائي لملف المحتوى هذا
3. **`fill: "./relative/path/to/file"`** - إنشاء/تحديث الملف المحدد دون تعديل الملف الحالي بالإشارة إلى مسار نسبي تم حله بناءً على موقع الملف الحالي
4. **`fill: "/absolute/path/to/file"`** - إنشاء/تحديث الملف المحدد دون تعديل الملف الحالي بالإشارة إلى مسار نسبي تم حله بناءً على موقع مجلد baseDir (الحقل `baseDir` في ملف الإعدادات `.intlayer.config.ts`)
5. **`fill: "C:\\absolute\path\to\file"`** - إنشاء/تحديث الملف المحدد دون تعديل الملف الحالي بالإشارة إلى مسار مطلق تم حله بناءً على نظام التشغيل الخاص بك
6. **`fill: { [key in Locales]?: string }`** - إنشاء/تحديث الملف المحدد لكل لغة

### تغييرات السلوك في الإصدار v7

في الإصدار v7، تم تحديث سلوك أمر `fill`:

- **`fill: true`** - يعيد كتابة الملف الحالي بمحتوى مملوء لجميع اللغات
- **`fill: "path/to/file"`** - يملأ الملف المحدد دون تعديل الملف الحالي
- **`fill: false`** - يعطل الملء التلقائي بالكامل

عند استخدام خيار المسار للكتابة إلى ملف آخر، تعمل آلية الملء من خلال علاقة _master-slave_ بين ملفات إعلان المحتوى. يعمل الملف الرئيسي (master) كمصدر الحقيقة، وعند تحديثه، سيقوم Intlayer تلقائياً بتطبيق تلك التغييرات على ملفات إعلان المحتوى المشتقة (المملوءة) المحددة بواسطة المسار.

### تخصيص لكل Locale

يمكنك أيضًا تخصيص السلوك لكل locale باستخدام كائن:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // يُنصح به لتجنب Property 'pl' is missing in type '{ en: string; xxx } على دالة t الخاصة بك إذا
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // ملء وتعديل الملف الحالي للغة الإنجليزية
      fr: "./translations/fr.json", // إنشاء ملف منفصل للفرنسية
      pl: false, // تعطيل fill للبولندية
    },
  },
};
```

هذا يسمح لك بوجود سلوكيات ملء مختلفة لـ locales مختلفة ضمن نفس المشروع.

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

إليك [ملف إعلان المحتوى لكل locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) باستخدام تعليمات `fill`.

- [ملف إعلان المحتوى لكل locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

بعد ذلك، عند تشغيل الأمر التالي:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

سيقوم Intlayer تلقائيًا بإنشاء ملف الإعلان المشتق في `src/components/example/example.content.json`، وملء جميع locales التي لم يتم إعلانها بالفعل في الملف الرئيسي.

```json5 fileName="src/components/example/example.content.json"
{
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
}
```

بعد ذلك، سيتم دمج ملفات الإعلان معًا في قاموس واحد، يمكن الوصول إليه باستخدام hook `useIntlayer("example")` القياسي (react) / composable (vue).

## الإعدادات العامة

يُحدَّد مكان كتابة الترجمات عبر الحقل `fill` في [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) داخل `intlayer.config.ts`. القيمة الافتراضية `fill: true`، و`fill: false` يعطّل fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // كل ملفات .content: تُكتب الترجمات في ملف آخر
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // ملفات رسائل مكتبة: ملف واحد لكل لغة
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // مصدر للقراءة فقط، والترجمات في مجلد آخر
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // بدون الإسبانية
      },
    },
  ],
};

export default config;
```

تُكتب الترجمات، بهذا الترتيب، في `fill` ملف المحتوى، ثم `fill` قاعدته، ثم `content` القاعدة إذا كان يعتمد على `{{locale}}`، وإلا في الملف نفسه.

## تنسيق الملف المعبأ تلقائيًا

التنسيق الموصى به لملفات الإعلان المعبأة تلقائيًا هو **JSON**، والذي يساعد في تجنب قيود التنسيق. ومع ذلك، يدعم Intlayer أيضًا صيغ `.ts`، `.js`، `.mjs`، `.cjs`، وصيغ أخرى.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./example.filled.content.ts",
  content: {
    // المحتوى الخاص بك
  },
};
```

سيتم إنشاء الملف في:

```
src/components/example/example.filled.content.ts
```

> يتم إنشاء ملفات `.js`، `.ts`، والملفات المشابهة كما يلي:
>
> - إذا كان الملف موجودًا بالفعل، سيقوم Intlayer بتحليله باستخدام شجرة البنية المجردة (AST) لتحديد كل حقل وإدخال أي ترجمات مفقودة.
> - إذا لم يكن الملف موجودًا، سيقوم Intlayer بإنشائه باستخدام قالب ملف إعلان المحتوى الافتراضي.

## المسارات المطلقة

يدعم الحقل `autoFill` أيضًا المسارات المطلقة.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/example.content.json",
  content: {
    // المحتوى الخاص بك
  },
};
```

سيتم إنشاء الملف في:

```
/messages/example.content.json
```

## إنشاء ملفات إعلان المحتوى لكل لغة تلقائيًا

يدعم الحقل `autoFill` أيضًا إنشاء ملفات إعلان المحتوى **لكل لغة**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // المحتوى الخاص بك
  },
};
```

سيتم إنشاء ملفين منفصلين:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> في هذه الحالة، إذا لم يحتوي الكائن على جميع اللغات، يتخطى Intlayer إنشاء اللغات المتبقية.

## تصفية تعبئة تلقائية للغة محددة

استخدام كائن للحقل `autoFill` يسمح لك بتطبيق عوامل تصفية وإنشاء ملفات لغة محددة فقط.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // المحتوى الخاص بك
  },
};
```

سيتم إنشاء ملف الترجمة الفرنسية فقط.

## متغيرات المسار

يمكنك استخدام المتغيرات داخل مسار `autoFill` لحل المسارات المستهدفة للملفات التي سيتم إنشاؤها بشكل ديناميكي.

**المتغيرات المتاحة:**

- `{{locale}}` – رمز اللغة (مثل `fr`، `es`)
- `{{fileName}}` – اسم الملف (مثل `index`)
- `{{key}}` – مفتاح القاموس (مثل `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // المحتوى الخاص بك
  },
};
```

سيؤدي هذا إلى إنشاء:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./{{fileName}}.content.json",
  content: {
    // المحتوى الخاص بك
  },
};
```

سيؤدي هذا إلى إنشاء:

- `./index.content.json`
- `./index.content.json`
