---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "ملفات تعريف المحتوى لكل لغة"
description: اكتشف كيفية إعلان المحتوى لكل لغة في Intlayer. اتبع الوثائق لفهم التنسيقات المختلفة وحالات الاستخدام.
keywords:
  - التدويل
  - التوثيق
  - Intlayer
  - لكل لغة
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء التاريخ"
author: aymericzip
---

# إعلان محتوى "لكل لغة" في Intlayer

يدعم Intlayer طريقتين لإعلان المحتوى متعدد اللغات:

- ملف واحد يحتوي على جميع الترجمات
- ملف واحد لكل لغة (تنسيق لكل لغة)

وهذا يتيح:

- سهولة الترحيل من أدوات التدويل الأخرى
- دعم سير عمل الترجمة الآلية
- تنظيم واضح للترجمات في ملفات منفصلة خاصة بكل لغة

## ملف واحد مع ترجمات متعددة

استخدم هذا التنسيق عندما:

- التكرار السريع في الكود.
- التكامل السلس مع نظام إدارة المحتوى (Studio).

حدد الحقل `locale` لكتابة ملف لكل لغة:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// محتوى مرحب بالعالم
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.ar.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "ar", // مهم
  "content": {
    "multilingualContent": "عنوان مكونتي",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> مهم: الحقل `locale` يخبر Intlayer باللغة التي يمثلها الملف.

> ملاحظة: في كلا التنسيقين، يجب أن يطابق اسم الملف `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. اللاحقة `.[locale]` مجرد اصطلاح تسمية اختياري.

### التكوين العام لملفات كل لغة

حدد اللغة الافتراضية لملفات اللغة المنفردة في `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

عندها تكون الإنجليزية هي الافتراضية لهذه الملفات، بما في ذلك ملفات `.content` التي ينشئها الأمر `extract` والمترجم. (راجع [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

## تنسيق حسب اللغة

مثالي لـ:

- تريد إصدار أو تجاوز الترجمات بشكل مستقل.
- تقوم بدمج سير عمل الترجمة الآلية أو البشرية.

موصى به لمعظم الحالات: تبقى كل الترجمات في مكان واحد.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // مهم
  content: { multilingualContent: "عنوان المكون الخاص بي" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // مهم
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // مهم
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> الأنسب مع محرر Intlayer المرئي، أو عند إدارة الترجمات في الكود.

## مزج الصيغ

يمكنك الجمع بين التنسيقين لنفس مفتاح المحتوى. مثلًا:

- أعلن عن المحتوى الأساسي الخاص بك بشكل ثابت في ملف مثل index.content.ts.
- أضف أو استبدل الترجمات المحددة في ملفات منفصلة مثل index.fr.content.ts أو index.content.json.

مفيد عندما:

- تريد تعريف هيكل المحتوى الأولي في الكود.
- تخطط لإثراء أو إكمال الترجمات لاحقًا باستخدام نظام إدارة المحتوى (Studio) أو الأدوات الآلية.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### مثال

ملف بلغة واحدة وملف متعدد اللغات يتشاركان المفتاح نفسه:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "عنوان المكون الخاص بي",
    projectName: "مشروعي",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

يقوم Intlayer بدمج الملفات متعددة اللغات وملفات كل لغة تلقائيًا.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // اللغة الافتراضية هي الإنجليزية، لذا ستُرجع المحتوى باللغة الإنجليزية

console.log(JSON.stringify(intlayer, null, 2));
// النتيجة:
// {
//  "multilingualContent": "عنوان المكون الخاص بي",
//  "projectName": "مشروعي"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// النتيجة:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "مشروعي"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// النتيجة:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "مشروعي"
// }
```

### التوليد التلقائي للترجمة

استخدم [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لملء الترجمات المفقودة بالخدمة التي تختارها.

- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

## الأسئلة الشائعة

<FAQ>

<Question title="ماذا يحدث إذا كانت ترجمة مفقودة من أحد ملفات اللغة في Intlayer؟">

يُقرأ الحقل المفقود من `defaultLocale`. للغة إقليمية مثل `fr-CA`، يجرب Intlayer اللغة `fr` أولًا. ولتوليد القيم المفقودة بدلًا من الرجوع إلى البديل، شغّل `npx intlayer fill`. راجع [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md).

</Question>

<Question title="أي ملف يفوز عندما يصرّح ملفا محتوى بالمفتاح والحقل نفسيهما؟">

يدمج Intlayer كل القواميس التي تتشارك المفتاح، فتُجمع الحقول المختلفة. أما للحقل نفسه، فيفوز القاموس صاحب `priority` الأعلى، وتتغلب القواميس المكتوبة يدويًا على المملوءة تلقائيًا. افتراضيًا، تتغلب الملفات المحلية أيضًا على المحتوى البعيد. راجع [دمج القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

</Question>

</FAQ>
