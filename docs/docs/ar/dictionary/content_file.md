---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "ملفات تعريف المحتوى (.content.ts)"
description: "عرّف محتواك متعدد اللغات في ملفات .content بجانب مكوّناتك: الصيغ المدعومة، وامتدادات الملفات، وكيف يعثر عليها Intlayer."
keywords:
  - ملف المحتوى
  - التوثيق
  - Intlayer
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "توثيق صيغة `$` لعقد المحتوى في ملفات JSON وYAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "إضافة رابط إلى دليل التحقق بالمخططات"
  - version: 9.1.0
    date: 2026-07-30
    changes: "تم تقديم محتوى يعتمد على الاختيار"
  - version: 8.10.0
    date: 2026-05-19
    changes: "إضافة دعم لتنسيقات ملفات YAML و Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "إضافة نوع عقدة المحتوى `plural`"
  - version: 8.0.0
    date: 2026-01-28
    changes: "إضافة نوع عقدة المحتوى `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. إضافة خيارات القاموس `location` و `schema`"
  - version: 7.5.13
    date: 2026-01-10
    changes: "إضافة دعم لتنسيقات ملفات JSON5 و JSONC"
  - version: 7.5.0
    date: 2025-12-13
    changes: "إضافة دعم تنسيقات ICU و i18next"
  - version: 6.0.0
    date: 2025-09-20
    changes: "إضافة توثيق الحقول"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء السجل"
author: aymericzip
---

# ملف المحتوى

<iframe title="i18n، ماركداون، JSON… حل واحد لإدارة كل شيء | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## ما هو ملف المحتوى؟

ملف المحتوى في Intlayer هو ملف يحتوي على تعريفات القواميس.
تعلن هذه الملفات عن محتوى نص تطبيقك، والترجمات، والموارد.
يتم معالجة ملفات المحتوى بواسطة Intlayer لإنشاء القواميس.

ستكون القواميس هي النتيجة النهائية التي سيستوردها تطبيقك باستخدام الخطاف `useIntlayer`.

### المفاهيم الأساسية

#### القاموس

القاموس هو مجموعة منظمة من المحتوى مرتبة بواسطة المفاتيح. يحتوي كل قاموس على:

- **المفتاح**: معرف فريد للقاموس
- **المحتوى**: القيم الفعلية للمحتوى (نصوص، أرقام، كائنات، إلخ)
- **البيانات الوصفية**: معلومات إضافية مثل العنوان، الوصف، العلامات، إلخ

#### ملف المحتوى

مثال على ملف المحتوى:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: never;
  htmlContent: never;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "مرحبا بالعالم",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      ar: "محتوى باللغة العربية",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "أقل من ناقص سيارة واحدة",
      "-1": "ناقص سيارة واحدة",
      "0": "لا سيارات",
      "1": "سيارة واحدة",
      ">5": "بعض السيارات",
      ">19": "الكثير من السيارات",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "التحقق مفعل",
      false: "التحقق معطل",
    }),
    selectContent: select({
      draft: "هذا المنشور مسودة",
      published: "هذا المنشور منشور",
      fallback: "حالة غير معروفة",
    }),
    genderContent: gender({
      male: "هو مطور",
      female: "هي مطورة",
      fallback: "هم مطورون",
    }),
    insertionContent: insert("مرحبًا {{name}}!"),
    nestedContent: nest(
      "navbar", // مفتاح القاموس للتضمين
      "login.button" // [اختياري] مسار المحتوى للتضمين
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# مثال على ماركداون"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * متاح فقط باستخدام `react-intlayer` أو `next-intlayer`
     */
    jsxContent: <h1>عنواني</h1>,
  },
} satisfies Dictionary<Content>; // [اختياري] القاموس عام ويسمح لك بتقوية تنسيق قاموسك
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "مرحبًا بالعالم",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "لا سيارات",
        "1": "سيارة واحدة",
        "<-1": "أقل من ناقص سيارة واحدة",
        "-1": "ناقص سيارة واحدة",
        ">5": "بعض السيارات",
        ">19": "العديد من السيارات",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "التحقق مفعّل",
        "false": "التحقق معطّل",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "هذا المنشور مسودة",
        "published": "هذا المنشور منشور",
        "fallback": "حالة غير معروفة",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "هو مطور",
        "female": "هي مطورة",
        "fallback": "هم مطورون",
      },
    },
    "insertionContent": { "$insert": "مرحبًا {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# مثال على ماركداون" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["عنواني"],
      },
    },
  },
}
```

#### عقد المحتوى

عقد المحتوى هي اللبنات الأساسية لمحتوى القاموس. يمكن أن تكون:

- **قيم بدائية**: سلاسل نصية، أرقام، قيم منطقية، null، undefined
- **عقد ذات نوع**: أنواع محتوى خاصة مثل الترجمات، الشروط، الماركداون، إلخ.
- **دوال**: محتوى ديناميكي يمكن تقييمه أثناء وقت التشغيل [انظر جلب الدوال](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/function_fetching.md)
- **محتوى الجمع**: راجع محتوى الجمع [راجع محتوى الجمع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)
- **محتوى متداخل**: مراجع إلى قواميس أخرى

#### أنواع المحتوى

يدعم Intlayer أنواع محتوى مختلفة من خلال العقد ذات النوع:

- **محتوى الترجمة**: نص متعدد اللغات بقيم خاصة بكل لغة [انظر محتوى الترجمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/translation.md)
- **محتوى الشرط**: محتوى شرطي يعتمد على تعبيرات منطقية [انظر محتوى الشرط](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/condition.md)
- **محتوى التعداد**: محتوى يتغير بناءً على قيم معدودة [انظر محتوى التعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md)
- **محتوى الإدراج**: محتوى يمكن إدراجه داخل محتويات أخرى [انظر محتوى الإدراج](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- **محتوى ماركداون**: محتوى نص غني بصيغة ماركداون [انظر محتوى ماركداون](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- **محتوى HTML**: محتوى HTML غني مع مكونات مخصصة اختيارية [انظر محتوى HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/html.md)
- **محتوى متداخل**: مراجع إلى قواميس أخرى [انظر المحتوى المتداخل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/nesting.md)
- **محتوى حسب الجنس**: محتوى يختلف بناءً على الجنس [انظر محتوى الجنس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)
- **محتوى يعتمد على الاختيار**: محتوى يتغير بناءً على قيمة نصية عشوائية [انظر المحتوى المعتمد على الاختيار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md)
- **محتوى ملف**: مراجع إلى ملفات خارجية [انظر محتوى الملف](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/file.md)

## هيكل القاموس

القاموس في Intlayer يُعرّف بواسطة نوع `Dictionary` ويحتوي على عدة خصائص تتحكم في سلوكه:

### الخصائص المطلوبة

#### `key` (سلسلة نصية)

المعرف الخاص بالقاموس. إذا كان هناك عدة قواميس لها نفس المفتاح، يقوم Intlayer بدمجها تلقائيًا.

> استخدم تسمية kebab-case (مثلًا، `"about-page-meta"`).

#### المحتوى (string | number | boolean | object | array | function)

خاصية `content` تحتوي على بيانات القاموس الفعلية وتدعم:

- **القيم الأولية**: سلاسل نصية، أرقام، قيم منطقية، null، undefined
- **العقد المطبقة**: أنواع محتوى خاصة باستخدام دوال مساعدة من Intlayer
- **الكائنات المتداخلة**: هياكل بيانات معقدة
- **المصفوفات**: مجموعات من المحتوى
- **الدوال**: تقييم المحتوى الديناميكي

### الخصائص الاختيارية

#### `title` (string)

عنوان قابل للقراءة من قبل الإنسان للقاموس يساعد في التعرف عليه في المحررين وأنظمة إدارة المحتوى. هذا مفيد بشكل خاص عند إدارة أعداد كبيرة من القواميس أو عند العمل مع واجهات إدارة المحتوى.

**مثال:**

```typescript
{
  key: "about-page-meta",
  title: "بيانات وصفية لصفحة حول",
  content: { /* ... */ }
}
```

#### `description` (string)

وصف تفصيلي يشرح غرض القاموس، إرشادات الاستخدام، وأي اعتبارات خاصة. يُستخدم هذا الوصف أيضًا كسياق لتوليد الترجمة المدعومة بالذكاء الاصطناعي، مما يجعله ذا قيمة للحفاظ على جودة الترجمة واتساقها.

**مثال:**

```typescript
{
  key: "about-page-meta",
  description: [
    "هذا القاموس يدير البيانات الوصفية لصفحة حول",
    "ضع في اعتبارك الممارسات الجيدة لتحسين محركات البحث (SEO):",
    "- يجب أن يكون العنوان بين 50 و 60 حرفًا",
    "- يجب أن يكون الوصف بين 150 و 160 حرفًا",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

مصفوفة من السلاسل النصية لتصنيف وتنظيم القواميس. توفر الوسوم سياقًا إضافيًا ويمكن استخدامها للتصفية أو البحث أو تنظيم القواميس في المحررات وأنظمة إدارة المحتوى.

**مثال:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

يحدد المُنسق الذي سيتم استخدامه لمحتوى القاموس. يسمح هذا باستخدام صيغ تنسيق رسائل مختلفة.

- `'intlayer'`: مُنسق Intlayer الافتراضي.
- `'icu'`: يستخدم تنسيق رسائل ICU.
- `'i18next'`: يستخدم تنسيق رسائل i18next.

**مثال:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

يقوم بتحويل القاموس إلى قاموس لكل لغة حيث يتم تلقائيًا تحويل كل حقل معلن في المحتوى إلى عقدة ترجمة. عند تعيين هذه الخاصية:

- يتم التعامل مع القاموس كقاموس بلغة واحدة فقط
- يصبح كل حقل عقدة ترجمة لتلك اللغة المحددة
- يجب ألا تستخدم عقد الترجمة (`t()`) في المحتوى عند استخدام هذه الخاصية
- إذا لم تكن موجودة، سيتم التعامل مع القاموس كقاموس متعدد اللغات

> راجع [إعلان المحتوى حسب اللغة في Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) لمزيد من المعلومات.

- [إعلان المحتوى حسب اللغة في Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

**مثال:**

```jsonc
// قاموس حسب اللغة
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // تصبح هذه عقدة ترجمة للغة 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

اسم مخطط معرّف في الحقل `schemas` ضمن إعدادات Intlayer. عند تعيينه، يتم التحقق من المحتوى مقابل هذا المخطط لكل لغة أثناء البناء، وتُضاف إليه الأنواع منه في محررك. راجع [التحقق من القواميس باستخدام المخططات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/schema.md).

**مثال:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('local' | 'remote' | 'hybrid' | string)

يشير إلى موقع القاموس ويسيطر على كيفية مزامنته مع CMS:

- `'local'`: يتم إدارة القاموس محليًا فقط. لن يتم إرساله إلى CMS البعيد. استخدم هذا للمحتوى الذي يجب أن يبقى في قاعدة الكود الخاصة بك.
- `'remote'`: يتم إدارة القاموس عن بُعد فقط. بعد الإرسال إلى CMS، سيتم فصله عن الملف المحلي. في وقت تحميل المحتوى، سيتم سحب القاموس البعيد من CMS. سيتم تجاهل ملف `.content` بموقع `remote` بعد الإرسال الأولي.
- `'hybrid'`: يتم إدارة القاموس محليًا وعن بُعد. بعد الإرسال إلى CMS، سيبقى متزامنًا, يتم إرسال التغييرات من الملف المحلي إلى CMS، ويمكن سحب التغييرات البعيدة مرة أخرى إلى الملف المحلي.
- `string` (مثلاً `'plugin'`): يتم إدارة القاموس بواسطة مكون إضافي أو مصدر مخصص. عندما تحاول إرساله، سيسألك النظام ماذا تفعل.

**مثال:**

```typescript
{
  key: "about-page",
  location: "local", // يبقى المحتوى فقط في قاعدة الكود الخاصة بك
  content: {
    title: "About Us"
  }
}
```

#### `autoFill` (AutoFill)

تعليمات لملء محتوى القاموس تلقائيًا من مصادر خارجية. يمكن تكوين هذا عالميًا في `intlayer.config.ts` أو لكل قاموس على حدة. يدعم عدة تنسيقات:

- **`true`**: تمكين الملء التلقائي لجميع اللغات
- **`string`**: مسار لملف واحد أو قالب يحتوي على متغيرات
- **`object`**: مسارات ملفات لكل لغة على حدة

**أمثلة:**

```jsonc
// تمكين لجميع اللغات
{
  "autoFill": true
}
// ملف واحد
{
  "autoFill": "./translations/aboutPage.content.json"
}
// قالب يحتوي على متغيرات
{
  "autoFill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// تكوين دقيق لكل لغة على حدة
{
  "autoFill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**المتغيرات المتاحة:**

- `{{locale}}` – رمز اللغة (مثل `fr`، `es`)
- `{{fileName}}` – اسم الملف (مثل `example`)
- `{{key}}` – مفتاح القاموس (مثل `example`)

> راجع [تكوين التعبئة التلقائية في Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/autoFill.md) لمزيد من المعلومات.

- [تكوين التعبئة التلقائية في Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/autoFill.md)

##### `priority` (عدد)

يشير إلى أولوية القاموس لحل التعارضات. عندما تحتوي عدة قواميس على نفس المفتاح، فإن القاموس ذو الرقم الأعلى في الأولوية سيتجاوز الآخرين. هذا مفيد لإدارة تسلسل المحتوى والتجاوزات.

**مثال:**

```typescript
// القاموس الأساسي
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// قاموس التجاوز
{
  key: "welcome-message",
  priority: 10,
  content: { message: "مرحبًا بك في خدمتنا المميزة!" }
}
// هذا سيتجاوز القاموس الأساسي
```

#### `item` (عدد)

يُستخدم بالاقتران مع المجموعات (Collections)، ويحدد هذا الحقل موضع العنصر في المجموعة. يسمح لك ببناء مجموعات مرتبة من العناصر المترجمة القابلة للاختيار عن طريق الفهرس في وقت التشغيل.

- [المجموعات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/collections.md)

**مثال:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

> انظر [المجموعات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/collections.md) لمزيد من المعلومات.

- [المجموعات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/collections.md)

#### `variant` (سلسلة نصية)

يُستخدم بالاقتران مع المتغيرات (Variants)، ويحدد هذا الحقل بدائل المحتوى المسماة. يتيح لك التبديل بين الأشكال المختلفة لنفس مفتاح القاموس في وقت التشغيل دون تغيير الكود (على سبيل المثال، لاختبارات A/B، واللافتات الموسمية). إذا لم يتم تقديمه، فسيتم اعتباره المتغير الافتراضي.

- [المتغيرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md)

**مثال:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

> انظر [المتغيرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md) لمزيد من المعلومات.

- [المتغيرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md)

### خصائص نظام إدارة المحتوى

#### `version` (سلسلة نصية)

معرف الإصدار للقواميس البعيدة. يساعد في تتبع أي إصدار من القاموس يتم استخدامه حاليًا، وهو مفيد بشكل خاص عند العمل مع أنظمة إدارة المحتوى البعيدة.

#### `importMode` ('static' | 'dynamic' | 'fetch')

يحدد وضع الاستيراد كيفية استيراد قاموسك في تطبيقك.

- `'static'`: يتم استيراد القاموس بشكل ثابت في وقت البناء. هذا هو الوضع الافتراضي.
- `'dynamic'`: يتم استيراد القاموس ديناميكيًا في وقت التشغيل باستخدام واجهة برمجة تطبيقات suspense.
- `'fetch'`: يتم استيراد القاموس ديناميكيًا باستخدام واجهة برمجة تطبيقات Live Content.

إذا تم تعيينه، فإن هذه الخاصية تتجاوز `importMode` العام المحدد في `the `dictionary`property of`intlayer.config.ts``.

### خصائص النظام (تم إنشاؤها تلقائيًا)

يتم إنشاء هذه الخصائص تلقائيًا بواسطة Intlayer ولا ينبغي تعديلها يدويًا:

#### `$schema` (سلسلة نصية)

مخطط JSON المستخدم للتحقق من صحة هيكل القاموس. يضاف تلقائيًا بواسطة Intlayer لضمان سلامة القاموس.

#### `id` (سلسلة نصية)

بالنسبة للقواميس البعيدة، هذا هو المعرف الفريد للقاموس في الخادم البعيد. يُستخدم لجلب وإدارة المحتوى البعيد.

#### `projectIds` (string[])

بالنسبة للقواميس البعيدة، تحتوي هذه المصفوفة على معرّفات المشاريع التي يمكنها استخدام هذا القاموس. يمكن مشاركة القاموس البعيد بين عدة مشاريع.

#### `localId` (LocalDictionaryId)

معرف فريد للقواميس المحلية. يتم إنشاؤه تلقائيًا بواسطة Intlayer للمساعدة في تحديد القاموس وتحديد ما إذا كان محليًا أو بعيدًا، بالإضافة إلى موقعه.

#### `localIds` (LocalDictionaryId[])

بالنسبة للقواميس المدمجة، تحتوي هذه المصفوفة على معرفات جميع القواميس التي تم دمجها معًا. مفيد لتتبع مصدر المحتوى المدمج.

#### `filePath` (string)

مسار ملف القاموس المحلي، يشير إلى ملف `.content` الذي تم إنشاء القاموس منه. يساعد في تصحيح الأخطاء وتتبع المصدر.

#### `versions` (string[])

بالنسبة للقواميس البعيدة، تحتوي هذه المصفوفة على جميع الإصدارات المتاحة من القاموس. يساعد في تتبع الإصدارات المتوفرة للاستخدام.

#### `autoFilled` (true)

يشير إلى ما إذا كان القاموس قد تم تعبئته تلقائيًا من مصادر خارجية. في حالة وجود تعارضات، ستتجاوز القواميس الأساسية القواميس المعبأة تلقائيًا.

## أنواع عقد المحتوى

يوفر Intlayer عدة أنواع متخصصة من عقد المحتوى التي توسع القيم الأولية الأساسية:

### محتوى الترجمة (`t`)

محتوى متعدد اللغات يختلف حسب اللغة:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

> راجع [محتوى الترجمة (`t`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/translation.md) لمزيد من المعلومات.

- [محتوى الترجمة (`t`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/translation.md)

### محتوى الشرط (`cond`)

محتوى يتغير بناءً على شروط منطقية:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

> راجع [محتوى الشرط (`cond`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/condition.md) لمزيد من المعلومات.

- [محتوى الشرط (`cond`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/condition.md)

### محتوى التعداد (`enu`)

المحتوى الذي يختلف بناءً على القيم المعدودة:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "طلبك قيد الانتظار",
  approved: "تمت الموافقة على طلبك",
  rejected: "تم رفض طلبك",
});
```

> راجع [محتوى التعداد (`enu`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md) لمزيد من المعلومات.

- [محتوى التعداد (`enu`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md)

### محتوى الجمع (`plural`)

المحتوى الذي يختلف بناءً على قواعد الجمع:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> راجع [محتوى الجمع توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md) لمزيد من المعلومات.

- [محتوى الجمع توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)

### محتوى الإدراج (`insert`)

محتوى يمكن إدراجه داخل محتويات أخرى:

```typescript
import { insert } from "intlayer";

insertionContent: insert("يمكن إدراج هذا النص في أي مكان");
```

> راجع [محتوى الإدراج (`insert`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md) لمزيد من المعلومات.

- [محتوى الإدراج (`insert`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)

### المحتوى المتداخل (`nest`)

مراجع إلى قواميس أخرى:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> راجع [المحتوى المتداخل (`nest`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/nesting.md) لمزيد من المعلومات.

- [المحتوى المتداخل (`nest`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/nesting.md)

### محتوى ماركداون (`md`)

محتوى نص غني بصيغة ماركداون:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# مرحبًا\n\nهذا نص **عريض** مع [روابط](https://example.com)"
);
```

> راجع [محتوى ماركداون (`md`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md) لمزيد من المعلومات.

- [محتوى ماركداون (`md`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)

### محتوى HTML (`html`)

محتوى HTML غني يمكنه استخدام وسوم قياسية أو مكونات مخصصة:

```typescript
import { html, file, t } from "intlayer";

// HTML مضمن
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML حسب اللغة من ملفات خارجية
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  ar: html(file("./content.ar.html")),
});
```

> راجع [محتوى HTML (`html`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/html.md) لمزيد من المعلومات.

- [محتوى HTML (`html`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/html.md)

### محتوى الجنس (`gender`)

محتوى يتغير بناءً على الجنس:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "هو مطور",
  female: "هي مطورة",
  fallback: "هم مطورون",
});
```

> راجع [محتوى الجنس (`gender`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md) لمزيد من المعلومات.

- [محتوى الجنس (`gender`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)

### المحتوى المعتمد على الاختيار (`select`)

محتوى يتغير بناءً على قيمة نصية عشوائية، ما يعادل `select` في ICU:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

استخدم `select` عندما لا يكون المميّز عبارة عن كمية (`enu`)، ولا قيمة منطقية (`cond`)، ولا جنس (`gender`). تفضيله على فهرسة كائن بسيط باستخدام قيمة وقت التشغيل (runtime value): لا يستطيع مترجم (compiler) Intlayer تقييم الوصول المحسوب ديناميكيًا بشكل ثابت.

> راجع [المحتوى المعتمد على الاختيار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md) لمزيد من المعلومات.

- [المحتوى المعتمد على الاختيار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md)

### محتوى الملف (`file`)

مراجع لملفات خارجية:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> راجع [محتوى الملف (`file`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/file.md) لمزيد من المعلومات.

- [محتوى الملف (`file`) توثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/file.md)

## إنشاء ملفات المحتوى

### الهيكل الأساسي لملف المحتوى

ملف المحتوى يصدر كائنًا افتراضيًا يفي بنوع `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "محتوى صفحة الترحيب",
  description: "محتوى الصفحة الرئيسية الرئيسية بما في ذلك قسم البطل والميزات",
  tags: ["صفحة", "ترحيب", "الصفحة الرئيسية"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### ملف محتوى JSON

يمكنك أيضًا إنشاء ملفات محتوى بصيغة JSON:

```json
{
  "key": "welcome-page",
  "title": "محتوى صفحة الترحيب",
  "description": "محتوى الصفحة الرئيسية للترحيب",
  "tags": ["صفحة", "ترحيب"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "مرحبًا بكم في منصتنا",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "قم ببناء تطبيقات مذهلة بسهولة",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### عقد المحتوى في JSON وYAML

في ملفات `.content.json` و`.content.yaml`، عقدة المحتوى هي كائن يحتوي على مفتاح `$` واحد، يحمل اسم الدالة التي تستدعيها في TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **مفتاح عقدة واحد لكل كائن.** خيارات العقدة هي سمات `$` بجانبها: `$variable` على `$plural` و`$select`، و`$path` على `$nest`.
- **العقد تتداخل.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` هي عقدة إدراج مترجمة.
- **كل مفتاح `$` داخل `content` هو جزء من الصيغة.** مفتاح `$` غير معروف، أو مفتاح عقدة بجانب حقل عادي، أو مفتاحا عقدة في كائن واحد، أو سمة على العقدة الخطأ، كلها أخطاء تذكر الملف ومسار المحتوى (`content.title.$t.en`).
- **قم بتهريب الحقول التي تبدأ بـ `$`.** اكتب `"$$price"` لتعريف الحقل `$price`. لا يعني ذلك `$schema` في جذر الملف.
- **يبقى الإدراج صريحًا.** يبقى الـ string الذي يحتوي على `{{name}}` مجرد string ما لم تغلّفه بـ `$insert` أو تفعّل `contentAutoTransformation`.

> الملفات المكتوبة بصيغة v9، `{ "nodeType": "translation", "translation": { … } }`، يحوّلها الأمر `npx intlayer upgrade`. راجع [ملاحظات الترحيل إلى v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v10.md#عقد-المحتوى-تستخدم-صيغة-الدولار).

### ملف محتوى Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### ملف محتوى YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### ملفات المحتوى حسب اللغة

للقواميس حسب اللغة، حدد خاصية `locale`:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "مرحبًا بكم في منصتنا",
      subtitle: "قم ببناء تطبيقات مذهلة بسهولة",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## امتدادات ملفات المحتوى

تتيح Intlayer تخصيص امتدادات ملفات إعلان المحتوى الخاصة بك. توفر هذه التخصيصات مرونة في إدارة المشاريع واسعة النطاق وتساعد على تجنب التعارضات مع الوحدات الأخرى.

### الامتدادات الافتراضية

بشكل افتراضي، تراقب Intlayer جميع الملفات التي تحمل الامتدادات التالية لإعلانات المحتوى:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

هذه الامتدادات الافتراضية مناسبة لمعظم التطبيقات. ومع ذلك، عندما تكون لديك احتياجات محددة، يمكنك تعريف امتدادات مخصصة لتبسيط عملية البناء وتقليل خطر التعارض مع المكونات الأخرى.

> لتخصيص امتدادات الملفات التي يستخدمها Intlayer لتحديد ملفات إعلان المحتوى، يمكنك تحديدها في ملف تكوين Intlayer. هذه الطريقة مفيدة للمشاريع واسعة النطاق حيث أن تحديد نطاق عملية المراقبة يحسن أداء البناء.

## مفاهيم متقدمة

### دمج القواميس

عندما تحتوي عدة قواميس على نفس المفتاح، يقوم Intlayer بدمجها تلقائيًا. يعتمد سلوك الدمج على عدة عوامل:

- **الأولوية**: القواميس ذات القيم الأعلى في `priority` تتجاوز تلك ذات القيم الأقل
- **الملء التلقائي مقابل القاعدة**: القواميس الأساسية تتجاوز القواميس المملوءة تلقائيًا
- **الموقع**: القواميس المحلية تتجاوز القواميس البعيدة (عندما تكون الأولويات متساوية)

### أمان النوع

يوفر Intlayer دعمًا كاملاً لـ TypeScript لملفات المحتوى:

```typescript
// تعريف نوع المحتوى الخاص بك
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// استخدامه في القاموس الخاص بك
export default {
  key: "welcome-page",
  content: {
    // TypeScript سيوفر الإكمال التلقائي وفحص النوع
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
  },
} satisfies Dictionary<WelcomePageContent>;
```

### تعشيش العقد

يمكنك بدون مشكلة تضمين الدوال داخل دوال أخرى.

مثال:

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` يعيد `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // محتوى مركب يضم شرط، تعداد، ومحتوى متعدد اللغات
    // `getIntlayer('page','en').advancedContent(true)(10)` يعيد 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "لم يتم العثور على أي عنصر",
          es: "لم يتم العثور على عناصر",
        }),
        "1": t({
          en: "تم العثور على عنصر واحد",
          fr: "تم العثور على عنصر واحد",
          es: "تم العثور على عنصر واحد",
        }),
        ">1": t({
          en: "تم العثور على عدة عناصر",
          fr: "تم العثور على عدة عناصر",
          es: "تم العثور على عدة عناصر",
        }),
      }),
      false: t({
        en: "لا توجد بيانات صالحة متاحة",
        fr: "لا توجد بيانات صالحة متاحة",
        es: "لا توجد بيانات صالحة متاحة",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          en: "Hi", // مرحباً
          fr: "Salut",
          es: "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        true: {
          $enu: {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
                "ar": "لم يتم العثور على عناصر",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
                "ar": "تم العثور على عنصر واحد",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
                "ar": "تم العثور على عدة عناصر",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### أفضل الممارسات

1. **تسمية المتغيرات**:
   - استخدم نمط kebab-case لمفاتيح القاموس (`"about-page-meta"`)
   - اجمع المحتوى المرتبط تحت نفس بادئة المفتاح

2. **تنظيم المحتوى**:
   - احتفظ بالمحتوى المرتبط معًا في نفس القاموس
   - استخدم الكائنات المتداخلة لتنظيم هياكل المحتوى المعقدة
   - استغل الوسوم للتصنيف
   - استخدم `autoFill` لملء الترجمات المفقودة تلقائيًا

3. **الأداء**:
   - ضبط تكوين المحتوى لتحديد نطاق الملفات المراقبة
   - استخدم القواميس الحية فقط عندما تكون التحديثات في الوقت الحقيقي ضرورية، (مثل اختبار A/B، إلخ)
   - تأكد من تمكين مكون تحويل البناء (`@intlayer/swc`، أو `@intlayer/babel`) لتحسين القاموس أثناء وقت البناء
