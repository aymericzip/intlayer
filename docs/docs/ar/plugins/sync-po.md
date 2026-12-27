---
createdAt: 2026-05-10
updatedAt: 2026-12-26
priority: 6
title: "إضافة Sync PO: ملفات Gettext مع Intlayer"
description: قم بمزامنة قواميس Intlayer مع ملفات Gettext PO. حافظ على نظام i18n الحالي الخاص بك مع استخدام Intlayer لإدارة رسائلك وترجمتها واختبارها.
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - ترجمات
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "إهمال الإضافة لصالح قواعد المحتوى"
  - version: 8.9.4
    date: 2026-05-10
    changes: "التوثيق الأولي لإضافة Sync PO"
author: aymericzip
---

# Sync PO (جسور i18n) - مزامنة ملفات Gettext PO مع Intlayer

> **مهملة في v10، وستُزال في إصدار لاحق.** تظل المكونات الإضافية هي الطريقة لربط Intlayer بنظام خارجي، لكن ملفات الرسائل لم تعد تحتاج إلى مكون إضافي. صرّح بملفات PO عبر [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) بدلًا من ذلك: بدون حزمة إضافية، وبالملفات نفسها. يحوّل `npx intlayer config migrate` إضافاتك.
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // format: "lingui" لمشروع Lingui
> ```
>
> يصبح `loadPO` قاعدة مع `readOnly: true`، ويصبح الخيار `location` هو `name`.
>
> تستمر الإضافة في العمل في v10 كما هو موضح أدناه، مع تحذير. احتفظ بها في الوقت الحالي إذا كان تطبيقك يقرأ ملفات PO بنفسه ويحتاج إلى مفاتيح معلنة فقط في ملفات `.content`: قاعدة المحتوى لا تنسخها.

استخدم Intlayer كإضافة لمجموعة أدوات i18n الحالية لديك. تحافظ هذه الإضافة على رسائل Gettext PO الخاصة بك متزامنة مع قواميس Intlayer حتى تتمكن من:

- الحفاظ على سير عمل الترجمة الحالي المعتمد على PO.
- إدارة وترجمة رسائلك باستخدام Intlayer (CLI، CI، مزودو الذكاء الاصطناعي، Intlayer Studio)، دون الحاجة لإعادة هيكلة تطبيقك.

## متى تستخدم هذه الإضافة

فقط عندما يقرأ تطبيقك ملفات PO بنفسه ويحتاج إلى نسخ المفاتيح المعلنة في ملفات `.content` إليها. وإلا فإن [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) يقرأ الملفات نفسها ويكتبها دون مكون إضافي.

## التثبيت

```bash
pnpm add -D @intlayer/sync-po-plugin
# أو
npm i -D @intlayer/sync-po-plugin
```

## الإضافات

توفر هذه الحزمة إضافتين:

- `loadPO`: تحميل ملفات PO في قواميس Intlayer.
  - تُستخدم هذه الإضافة لتحميل ملفات PO من مصدر وسيتم تحميلها في قواميس Intlayer. يمكنها مسح كامل قاعدة الأكواد والبحث عن ملفات PO محددة.
    يمكن استخدام هذه الإضافة:
    - إذا كنت تستخدم مكتبة i18n تفرض موقعًا معينًا لتحميل ملفات PO الخاصة بك، ولكنك تريد وضع إعلان المحتوى الخاص بك في أي مكان تريده في قاعدة الأكواد الخاصة بك.
    - يمكن استخدامها أيضًا إذا كنت تريد جلب رسائلك من مصدر بعيد (مثل: Intlayer Studio، API، إلخ) وتخزين رسائلك في ملفات PO.

  > تحت الغطاء، ستقوم هذه الإضافة بمسح كامل قاعدة الأكواد والبحث عن ملفات PO محددة وتحميلها في قواميس Intlayer.
  > لاحظ أن هذه الإضافة لن تكتب المخرجات والترجمات مرة أخرى في ملفات PO.

- `syncPO`: مزامنة ملفات PO مع قواميس Intlayer.
  - تُستخدم هذه الإضافة لمزامنة ملفات PO مع قواميس Intlayer. يمكنها مسح الموقع المحدد وتحميل ملفات PO التي تطابق النمط لملفات PO محددة. هذه الإضافة مفيدة إذا كنت تريد الحصول على فوائد Intlayer أثناء استخدام مكتبة i18n أخرى.

## استخدام كلتا الإضافتين

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // حافظ على ملفات PO الحالية متزامنة مع قواميس Intlayer
  plugins: [
    /**
     * سيقوم بتحميل جميع ملفات PO في src التي تطابق النمط {key}.i18n.po
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // يضمن أن ملفات PO هذه لها الأولوية على الملفات في `./locales/en/${key}.po`
    }),
    /**
     * سيقوم بتحميل وكتابة المخرجات والترجمات مرة أخرى في ملفات PO في دليل locales
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## إضافة `syncPO`

### بداية سريعة

أضف الإضافة إلى `intlayer.config.ts` الخاص بك ووجهها إلى هيكل PO الحالي لديك.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // حافظ على ملفات PO الحالية متزامنة مع قواميس Intlayer
  plugins: [
    syncPO({
      // تخطيط لكل لغة ولكل مساحة اسم
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

بديل: ملف واحد لكل لغة:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### كيف تعمل

- القراءة: تكتشف الإضافة ملفات PO من منشئ `source` الخاص بك وتحملها كقواميس Intlayer.
- الكتابة: بعد عمليات البناء والتعبئة، تقوم بكتابة ملفات PO المترجمة مرة أخرى إلى نفس المسارات (مع رؤوس Gettext المناسبة).
- التعبئة التلقائية: تشغيل `intlayer fill` يقوم بتحديث الترجمات المفقودة فقط في ملفات PO الخاصة بك بشكل افتراضي.

واجهة برمجة التطبيقات (API):

```ts
syncPO({
  source: ({ key, locale }) => string, // مطلوب
  location?: string, // 'local' | 'hybrid' | 'remote' (الافتراضي: `dictionary.location` في الإعدادات)، أو اسم حر للمصدر
  priority?: number, // أولوية اختيارية لحل النزاعات، الافتراضي: 0
});
```

### مصادر PO متعددة والأولوية

يمكنك إضافة إضافات `syncPO` متعددة لمزامنة مصادر PO مختلفة. هذا مفيد عندما يكون لديك مصادر ترجمة متعددة أو هياكل PO مختلفة في مشروعك.

#### نظام الأولوية

عندما تستهدف إضافات متعددة نفس مفتاح القاموس، تحدد معلمة `priority` أي إضافة لها الأسبقية:

- أرقام الأولوية الأعلى تفوز على الأرقام الأقل
- الأولوية الافتراضية لملفات `.content` هي `0`
- الأولوية الافتراضية للإضافات هي `0`
- تتم معالجة الإضافات التي لها نفس الأولوية بالترتيب الذي تظهر به في التكوين

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // مصدر PO الأساسي (أعلى أولوية)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // مصدر PO احتياطي (أولوية أقل)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // مصدر PO قديم (أقل أولوية)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## إضافة Load PO

### بداية سريعة

أضف الإضافة إلى `intlayer.config.ts` لاستيعاب ملفات PO الحالية كقواميس Intlayer. هذه الإضافة للقراءة فقط (لا توجد كتابة على القرص):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // استيعاب رسائل PO الموجودة في أي مكان في شجرة المصدر الخاصة بك
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // تحميل لغة واحدة لكل نسخة إضافة (يتم تعيينها افتراضيًا على defaultLocale للتكوين)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

بديل: تخطيط لكل لغة، لا يزال للقراءة فقط (يتم تحميل اللغة المحددة فقط):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // سيتم تحميل الملفات لـ Locales.FRENCH فقط من هذا النمط
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### كيف تعمل

- الاكتشاف: يبني glob من منشئ `source` الخاص بك ويجمع ملفات PO المطابقة.
- الاستيعاب: يحمل كل ملف PO كقاموس Intlayer مع `locale` المقدم.
- للقراءة فقط: لا يكتب أو ينسق ملفات المخرجات؛ استخدم `syncPO` إذا كنت بحاجة إلى مزامنة ذهاب وإياب.
- التعبئة التلقائية: غير متاح. الملفات للقراءة فقط، لذا يُبلغ `intlayer fill` عن خطأ بشأنها. استخدم `syncPO` لملئها.

### واجهة برمجة التطبيقات (API)

```ts
loadPO({
  // بناء المسارات إلى ملفات PO الخاصة بك. `locale` اختياري إذا كان هيكلك لا يحتوي على جزء للغة
  source: ({ key, locale }) => string,

  // اللغة المستهدفة للقواميس التي يتم تحميلها بواسطة نسخة الإضافة هذه
  // يتم تعيينها افتراضيًا على configuration.internationalization.defaultLocale
  locale?: Locale,

  // تسمية اختيارية لتحديد المصدر
  location?: string, // 'local' | 'hybrid' | 'remote' (الافتراضي: `dictionary.location` في الإعدادات)، أو اسم حر للمصدر

  // الأولوية المستخدمة لحل النزاعات ضد المصادر الأخرى
  priority?: number, // الافتراضي: 0
});
```

### السلوك والاتفاقيات

- إذا كان قناع `source` الخاص بك يتضمن نائب لغة، فسيتم استيعاب الملفات الخاصة بـ `locale` المحدد فقط.
- إذا لم يكن هناك جزء `{key}` في قناعك، فسيكون مفتاح القاموس "index".
- يتم اشتقاق المفاتيح من مسارات الملفات عن طريق استبدال النائب `{key}` في منشئ `source` الخاص بك.
- تستخدم الإضافة الملفات المكتشفة فقط ولا تصطنع لغات أو مفاتيح مفقودة.
- لا يحدد المكون أي مسار `fill`: لا يكتب `intlayer fill` في هذه الملفات.

## حل النزاعات

عندما يوجد نفس مفتاح الترجمة في مصادر PO متعددة:

1. تحدد الإضافة ذات الأولوية القصوى القيمة النهائية
2. تُستخدم المصادر ذات الأولوية الأقل كبدائل للمفاتيح المفقودة
3. يتيح لك هذا الحفاظ على الترجمات القديمة مع الانتقال تدريجيًا إلى الهياكل الجديدة

## واجهة سطر الأوامر (CLI)

سيتم اعتبار ملفات PO المتزامنة كملفات `.content` أخرى. وهذا يعني أن جميع أوامر intlayer ستكون متاحة لملفات PO المتزامنة. بما في ذلك:

- `intlayer content test` لاختبار ما إذا كانت هناك ترجمات مفقودة
- `intlayer content list` لسرد ملفات PO المتزامنة
- `intlayer fill` لتعبئة الترجمات المفقودة
- `intlayer push` لدفع ملفات PO المتزامنة
- `intlayer pull` لسحب ملفات PO المتزامنة

راجع [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لمزيد من التفاصيل.

- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

## القيود (الحالية)

- لا يوجد دعم للإدراجات أو الجموع/ICU عند استهداف مكتبات جهات خارجية.
- المحرر المرئي غير متاح لأوقات التشغيل غير التابعة لـ Intlayer بعد.
- مزامنة PO فقط؛ تنسيقات الفهرس غير التابعة لـ PO غير مدعومة.

## لماذا هذا مهم

- يحتفظ تطبيقك بمكتبة i18n الحالية: لا حاجة لإعادة كتابة أي مكوّن.
- تُترجم الرسائل الناقصة في ملفات PO عبر Intlayer CLI، أو في CI، أو باستخدام مزود الذكاء الاصطناعي الخاص بك.
- يمكنك التصريح عن المحتوى الجديد في ملفات `.content` بجانب ملفات PO، والانتقال إلى Intlayer خطوة بخطوة.

## الأسئلة الشائعة

<FAQ>

<Question title="هل يدعم Intlayer صيغ الجمع وmsgctxt في ملفات PO؟">

الرسائل التي تحمل `msgctxt` مدعومة: السياق جزء من مفتاح القاموس، لذا يمكن أن يكون للـ `msgid` نفسه ترجمات مختلفة. أما رسائل الجمع (`msgid_plural`) فلا تُربط بالقواميس بعد. تبقى في ملف PO بصيغ `msgstr[n]` الخاصة بها عندما يعيد Intlayer كتابته، فاستمر في ترجمتها بأدوات Gettext.

</Question>

<Question title="ماذا يحدث لإدخالات fuzzy في ملف PO مُزامَن مع Intlayer؟">

يعامل Intlayer قيمة `msgstr` الموسومة بـ fuzzy أو الفارغة على أنها غير مترجمة، كما يفعل Gettext. في اللغة الافتراضية، يُقرأ الإدخال على أنه `msgid` الخاص به. وفي اللغات الأخرى، يُستبعد من القاموس، ليتمكن `intlayer fill` من ترجمته عند مزامنة الملف عبر `syncPO`. تحل الترجمة الجديدة محل `msgstr` وتزيل علامة `fuzzy`.

</Question>

</FAQ>
