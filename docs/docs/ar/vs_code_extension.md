---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: ملحق VS Code الرسمي
description: تعلّم كيفية استخدام ملحق Intlayer في VS Code لتعزيز سير عمل التطوير الخاص بك. تنقل بسرعة بين المحتوى المحلي وأدر قواميسك بكفاءة.
keywords:
  - ملحق VS Code
  - Intlayer
  - التوطين
  - أدوات التطوير
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "إضافة مكتبات i18n المتوافقة وأمر إعادة التسمية"
  - version: 10.0.0
    date: 2026-12-25
    changes: "عرض الترجمات المفقودة في علامة تبويب Intlayer والبحث حسب النص"
  - version: 10.0.0
    date: 2026-12-23
    changes: "تحذير عندما لا يكون إصدار Intlayer المثبت متوافقًا مع الملحق"
  - version: 7.3.0
    date: 2025-11-25
    changes: "إضافة أمر استخراج المحتوى"
  - version: 6.1.5
    date: 2025-09-30
    changes: "إضافة صورة متحركة توضيحية"
  - version: 6.1.0
    date: 2025-09-24
    changes: "إضافة قسم اختيار البيئة"
  - version: 6.0.0
    date: 2025-09-22
    changes: "تبويب Intlayer / أوامر التعبئة والاختبار"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء السجل"
author: aymericzip
---

# ملحق VS Code الرسمي

## نظرة عامة

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) هو الملحق الرسمي لـ Visual Studio Code الخاص بـ **Intlayer**، مصمم لتحسين تجربة المطور عند العمل مع المحتوى المحلي في مشاريعك.

- [رابط الملحق](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![ملحق Intlayer لـ VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## الميزات

### استخراج المحتوى

استخرج المحتوى من مكونات React / Vue / Svelte / Angular الخاصة بك، دفعة واحدة أو نصًّا نصًّا عبر تلميحات `Extract · Ignore` في نهاية كل سطر.

![استخراج المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### ملء القواميس

ترجم اللغات المفقودة في ملف المحتوى باستخدام الذكاء الاصطناعي.

![ملء القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### التنقل الفوري

مرّر المؤشر فوق مفتاح لقراءة ترجماته، وانقر عليه للانتقال إلى ملف المحتوى الخاص به.

![التنقل بين المكوّن وملف المحتوى الخاص به](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### إعادة تسمية المفاتيح

اضغط `F2` على مفتاح قاموس لإعادة تسميته في ملفات المحتوى الخاصة به وفي كل المكونات التي تستخدمه.

![إعادة تسمية مفتاح القاموس](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### مولد إعلان المحتوى

إنشاء ملفات محتوى القاموس بصيغ مختلفة (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![إنشاء ملف محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### اختبار القواميس

اختبار القواميس للترجمات المفقودة.

![اختبار القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### حافظ على تحديث قواميسك

حافظ على تحديث قواميسك بأحدث المحتويات من مشروعك.

![إعادة بناء القاموس](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### فحص المشروع

اعرض المكونات التي لا تزال نصوصها مكتوبة مباشرة في الكود (hard-coded)، والقواميس التي لا يستخدمها الكود أبدًا.

![المكونات غير المستخرجة والمحتوى غير المستخدم](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## مكتبات i18n المتوافقة

لا تحتاج إلى إعادة كتابة الكود لاستخدام الملحق. يوفر Intlayer محوّلًا لكل مكتبة أدناه: تبقى عبارات الاستيراد واستدعاءات الترجمة كما هي، ويتولى Intlayer توفير المحتوى.

![التمرير والانتقال إلى التعريف على مفتاح react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

في هذه الاستدعاءات، تحصل على النصوص في نهاية السطر، والمعاينة عند التمرير، والانتقال إلى التعريف، وقائمة **Active File**، واكتشاف المحتوى غير المستخدم.

| المكتبة                                                                                                     | المحوّل                    | الاستدعاءات التي يفهمها الملحق                                                                         |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, وكذلك في القوالب                                                |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

عندما تفتح مشروعًا يستخدم إحدى هذه المكتبات بدون Intlayer، يقترح الملحق إعداد المحوّل. اختر **Set up Intlayer** لتشغيل `intlayer init`.

## الاستخدام

### التنقل السريع

1. افتح مشروعًا يستخدم Intlayer أو [مكتبة i18n متوافقة](#مكتبات-i18n-المتوافقة).
2. حدد موقع استدعاء `useIntlayer()`، مثل:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **انقر مع الضغط على الأمر** (`⌘+Click` على macOS) أو **Ctrl+Click** (على Windows/Linux) على المفتاح (مثل `"app"`).
4. سيقوم VS Code بفتح ملف القاموس المقابل تلقائيًا، مثل `src/app.content.ts`.

### علامة تبويب Intlayer (شريط النشاط)

اعرف القواميس التي تنقصها ترجمات، واملأها، وابحث في المحتوى حسب المفتاح أو النص من علامة تبويب جانبية مخصصة.

![علامة تبويب Intlayer (شريط النشاط)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

استخدم علامة التبويب الجانبية لتصفح وإدارة القواميس:

- افتح أيقونة Intlayer في شريط النشاط. تعرض شارتها عدد القواميس التي تنقصها ترجمات.
- يبدأ قسم **Actions** بحسابك في Studio: انقر عليه لتسجيل الدخول أو فتح Studio أو تسجيل الخروج. وتحته تجد كل أوامر Intlayer: المحتوى (Fill وReview وTest وBuild وExtract)، وStudio (Pull وPush)، والأدوات، والإعداد (مزود الذكاء الاصطناعي، خادم MCP، agent skills، خادم اللغة، قواعد lint، CI…).
- يعرض **Active File** القواميس التي يستخدمها الملف المفتوح أو يعلن عنها، مع نص كل حقل. انقر على حقل لفتح تصريحه. وإذا كان الملف يحتوي على نصوص مكتوبة مباشرة في الكود، فاستخرجها من هناك.
- يعرض **Missing Translations** القواميس غير المكتملة واللغات التي تنقصها. تظهر اللغة المفقودة كتحذير، أو كخطأ إذا كانت ضمن `requiredLocales`.
- يعرض **All Dictionaries** كل القواميس مع حالتها. مرّر المؤشر فوق صف لمعاينة ترجماته، وانقر عليه لفتح ملف المحتوى. ويكون ملف المحتوى المفتوح في المحرر محددًا.
- يعرض **Not Extracted** المكونات التي لا تزال نصوصها مكتوبة مباشرة في الكود. وسّع القسم لفحص المشروع، ثم استخرج المكوّن من صفه.
- يعرض **Unused Content** القواميس التي لا يستخدمها الكود أبدًا. وسّع القسم لفحص المشروع.
- استخدم العدسة المكبرة في **All Dictionaries** (**Intlayer: Search Dictionaries**) للعثور على قاموس حسب مفتاحه، أو على حقل حسب النص الذي يعرضه تطبيقك.
- استخدم العصا السحرية في الصف لملء ترجماته المفقودة. وانقر بزر الفأرة الأيمن على الصف لسحبه (pull) أو دفعه (push).

### الوصول إلى الأوامر

بناء، دفع، سحب، ملء، اختبار قواميس المحتوى بسهولة.

![قائمة الأوامر](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

يمكنك الوصول إلى الأوامر من **لوحة الأوامر**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **بناء القواميس**
- **دفع القواميس**
- **سحب القواميس**
- **ملء القواميس**
- **اختبار القواميس**
- **إنشاء ملف قاموس**

### توافق الإصدارات

يتبع الملحق الإصدار الرئيسي من Intlayer. عندما يستخدم مشروعك إصدارًا رئيسيًا أقدم (مثل Intlayer v9 مع ملحق v10)، يختلف تنسيق ملفات المحتوى والإعدادات وخادم اللغة، لذلك يعرض الملحق تحذيرًا مع إجراءين:

- **Run intlayer upgrade**: يشغّل [أمر `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/upgrade.md) من الإصدار الجديد في الطرفية. يقوم بترقية الحزم، ثم ينقل الإعدادات وملفات المحتوى.
- **Migration guide**: يفتح ملاحظات الإصدار لكل إصدار رئيسي يجب المرور به.

ينقل الأمر ملفات الإصدار الرئيسي السابق فقط. من إصدار أقدم، مثل v6، اتبع أدلة الترحيل بالترتيب. كما يشير الملحق إليها عندما لا تكتمل الترقية.

### تحميل متغيرات البيئة

خزّن مفاتيح API للذكاء الاصطناعي ومعرّف العميل والسر الخاصين بـ Intlayer في متغيرات البيئة.

عندما يقرأ `intlayer.config` المتغير `process.env`، يحمّل الملحق أول ملف env يجده في مشروعك لتشغيل أوامر Intlayer.

- **ترتيب التحميل (حسب الأولوية)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **غير مدمر**: لا يتم تجاوز قيم `process.env` الموجودة.
- **النطاق**: تُقرأ الملفات من مجلد مشروع Intlayer. في monorepo، يستخدم كل مشروع ملفاته الخاصة.

#### اختيار البيئة النشطة

افتح لوحة الأوامر وشغّل `Intlayer: Select Environment`، ثم اختر البيئة (مثل `development` أو `staging` أو `production`). القيمة الافتراضية هي `development`.

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أعثر على الترجمات المفقودة في VS Code؟">

افتح أيقونة Intlayer في Activity Bar. تعدّ الشارة القواميس غير المكتملة، ويسرد **Missing Translations** كلًا منها مع اللغات التي تنقصها. تظهر اللغات المدرجة في `requiredLocales` كأخطاء، والأخرى كتحذيرات. ويملأ رمز العصا في أي سطر النواقص بالذكاء الاصطناعي.

</Question>

<Question title="كيف أستخرج النصوص المكتوبة مباشرة إلى ملفات ترجمة في VS Code؟">

افتح مكوّن React أو Vue أو Svelte أو Angular واستخدم تلميح `Extract · Ignore` في نهاية السطر للتعامل مع نص واحد، أو شغّل إجراء الاستخراج لنقلها كلها إلى ملف محتوى دفعة واحدة. للعثور على المكونات المتبقية، وسّع **Not Extracted** في علامة تبويب Intlayer.

</Question>

<Question title="هل أحتاج إلى تثبيت Intlayer LSP بشكل منفصل عن إضافة VS Code؟">

لا. [خادم اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md) مضمَّن مع الإضافة ويبدأ من تلقاء نفسه، لذا يعمل الانتقال إلى التعريف والمعاينة عند التمرير وإكمال المفاتيح دون أي إعداد إضافي. ثبّت `@intlayer/lsp` بنفسك فقط للمحررات أو الوكلاء الآخرين، مثل Neovim أو Helix أو Claude Code.

</Question>

</FAQ>
