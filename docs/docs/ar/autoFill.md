---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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
  - version: 7.0.0
    date: 2025-10-23
    changes: "إعادة تسمية `autoFill` إلى `fill` وتحديث السلوك"
  - version: 6.0.0
    date: 2025-09-20
    changes: "إضافة التهيئة العامة. إضافة متغير `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية السجل"
author: aymericzip
---

# ملء ترجمات ملفات إعلان المحتوى

املأ ملفات إعلان المحتوى تلقائياً في CI لتسريع التطوير.

![الأمر npx intlayer fill يترجم عنوانًا إلى الإنجليزية والفرنسية والإسبانية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## فهم السلوك

لأمر `fill` وضعان، يُحدَّدان عبر `--mode`:

- **Complete** (الافتراضي): يملأ المحتوى المفقود فقط لكل لغة، في الملف الحالي أو الملف الذي تحدده. تُتخطى الترجمات الموجودة.
- **Review**: يملأ **كل** المحتوى لكل لغة، في الملف الحالي أو الملف الذي تحدده.

يعالج أمر `fill` ملفات إعلان المحتوى المحلية، لا المحتوى البعيد في Studio الذي يدير ترجماته بنفسه.
ملفات الرسائل التي تُقرأ عبر [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) (next-intl، i18next، vue-i18n، react-intl، Lingui…) تُملأ أيضًا، بصيغتها الخاصة.

تحمل الملفات المُنشأة بجانب إعلان المحتوى التعليمة `filled` في البيانات الوصفية للقاموس. لا يترجم Intlayer مثل هذا الملف مرة أخرى.

يقرأ Intlayer تعليمة الملء التلقائي بهذا الترتيب:

- من `.content.{ts|js|json}` الخاص بك → تعليمة `fill`
- من ملف الإعداد `intlayer.config.ts` → `fill` في قاعدة المحتوى الخاصة بالملف
- سيتم تعيينها إلى `true` بشكل افتراضي وإلا

بالنسبة لملف إعلان محتوى لكل لغة، تُكتب كل لغة أخرى بجانبه: ينتج `example.en.content.ts` الملفات `example.fr.content.json` و`example.es.content.json`…

## السلوك الافتراضي

قيمة `fill` الافتراضية هي `true`: يكتب `intlayer fill` الترجمات في ملف المحتوى نفسه، ما لم ترسلها قاعدة المحتوى إلى مكان آخر. يمكنك تغيير ذلك:

### خيارات الإعدادات العامة

1. **`fill: true` (افتراضي)** - ملء جميع اللغات تلقائياً وتعديل الملف الحالي
2. **`fill: false`** - تعطيل الملء التلقائي لملف المحتوى هذا
3. **`fill: "./relative/path/to/file"`** - الكتابة في هذا الملف، ويُحل المسار انطلاقاً من الملف الحالي الذي يبقى دون تعديل
4. **`fill: "/absolute/path/to/file"`** - الكتابة في هذا الملف، ويُحل المسار انطلاقاً من جذر المشروع (`baseDir` في `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - الكتابة في هذا المسار المطلق الخاص بنظام التشغيل لديك، داخل المشروع
6. **`fill: { [key in Locales]?: string }`** - إنشاء/تحديث الملف المحدد لكل لغة

### تغييرات السلوك في الإصدار v7

في الإصدار v7، أُعيدت تسمية `autoFill` إلى `fill` وتغيّر سلوكه:

- **`fill: true`** - يعيد كتابة الملف الحالي بمحتوى مملوء لجميع اللغات
- **`fill: "path/to/file"`** - يملأ الملف المحدد دون تعديل الملف الحالي
- **`fill: false`** - يعطل الملء التلقائي بالكامل

عند استخدام مسار، تشكّل ملفات إعلان المحتوى علاقة _master-slave_: الملف الرئيسي (master) هو مصدر الحقيقة. بعد تحديثه، شغّل `intlayer fill` لتطبيق التغييرات على الملفات المشتقة (المملوءة).

### تخصيص لكل Locale

يمكنك أيضًا تخصيص السلوك لكل locale باستخدام كائن:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // يُنصح به: يتجنب خطأ النوع "Property 'pl' is missing" في t()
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

export default config;
```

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

الملف أعلاه هو [ملف إعلان محتوى لكل locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) يستخدم تعليمة `fill`.

- [ملف إعلان المحتوى لكل locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

شغّل:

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
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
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
  fill: "./example.filled.content.ts",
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

يدعم الحقل `fill` أيضاً المسارات المطلقة، وتُحل انطلاقاً من جذر المشروع (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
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

يدعم الحقل `fill` أيضًا إنشاء ملفات إعلان المحتوى **لكل لغة**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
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

استخدام كائن للحقل `fill` يسمح لك بتطبيق عوامل تصفية وإنشاء ملفات لغة محددة فقط.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // المحتوى الخاص بك
  },
};
```

سيتم إنشاء ملف الترجمة الفرنسية فقط.

## متغيرات المسار

يمكنك استخدام المتغيرات داخل مسار `fill` لحل المسارات المستهدفة للملفات التي سيتم إنشاؤها بشكل ديناميكي.

**المتغيرات المتاحة:**

- `{{locale}}` – رمز اللغة (مثل `fr`، `es`)
- `{{fileName}}` – اسم الملف (مثل `index`)
- `{{key}}` – مفتاح القاموس (مثل `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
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
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // المحتوى الخاص بك
  },
};
```

سيؤدي هذا إلى إنشاء:

- `./index.fr.content.json`
- `./index.es.content.json`

## الأسئلة الشائعة

<FAQ>

<Question title="هل يستطيع Intlayer ترجمة ملفات JSON الخاصة بـ next-intl أو i18next تلقائيًا بالذكاء الاصطناعي؟">

نعم. صرّح بالملفات عبر [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)، ثم شغّل `npx intlayer fill`. يكتب الأمر الترجمات الناقصة بصيغة المكتبة ويحتفظ بالترجمات الموجودة.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="هل يستبدل intlayer fill ترجماتي الموجودة؟">

ليس افتراضيًا. يملأ وضع `complete` ما ينقص في كل لغة فقط ويتجاوز الترجمات الموجودة. مرّر `--mode review` عندما تريد أن يمرّ الذكاء الاصطناعي على كامل محتوى كل لغة مرة أخرى. ولحماية ملف واحد بالكامل، اضبط `fill: false` في تصريح محتواه، أو اضبطه على قاعدة المحتوى التي تشمل الملف.

</Question>

<Question title="لماذا يتجاوز intlayer fill أحد ملفات المحتوى الخاصة بي؟">

تحقق من ثلاثة أمور. قد يكون الملف أو قاعدة محتواه مضبوطًا على `fill: false`. والملف المُولَّد من تشغيل سابق يحمل `filled: true` في بياناته الوصفية، ولا يترجمه Intlayer مرة أخرى، فعدّل ملف المصدر بدلًا منه. وأخيرًا، يقرأ الأمر ملفات التصريح المحلية فقط: أما المحتوى المُدار في Studio فله سير ترجمة خاص به.

</Question>

</FAQ>
