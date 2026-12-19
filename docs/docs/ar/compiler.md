---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: مترجم Intlayer | استخراج المحتوى الآلي للتدويل
description: "استخرج المحتوى من مكوّناتك تلقائيًا باستخدام مترجم Intlayer البرمجي لتنفيذ i18n أسرع في Vite وNext.js وغيرها."
keywords:
  - Intlayer
  - مترجم
  - التدويل
  - i18n
  - الأتمتة
  - الاستخراج
  - السرعة
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'استخراج قوالب Angular وقوالب Pug في Vue، وتخطي `translate="no"`، وتحليل ملفات Flow، وإضافة `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "تصحيح تلميح إعداد المترجم باستخدام `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "استخراج `description` افتراضيًا، وإضافة `extractAttributes`، `extractComponentProps` و`cache`، وتوثيق النصوص المعرّفة على مستوى الوحدة بعد تغيير اللغة"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "تحديث خيارات المترجم، إضافة دعم FilePathPattern"
  - version: 8.1.7
    date: 2026-02-25
    changes: "تحديث خيارات المترجم"
  - version: 7.3.1
    date: 2025-11-27
    changes: "إصدار المترجم"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# مترجم Intlayer: استخراج المحتوى الآلي للتدويل

<iframe title="كل شيء عن i18n: الدليل الكامل لتدويل الويب" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## ما هو مترجم Intlayer؟

يعد **مترجم Intlayer** أداة قوية مصممة لأتمتة عملية التدويل (i18n) في تطبيقاتك. يقوم بفحص شفرة المصدر الخاصة بك (JSX، TSX، Vue، Svelte) بحثًا عن إعلانات المحتوى، ويستخرجها، ويولد تلقائيًا ملفات القاموس اللازمة. يتيح لك هذا الاحتفاظ بالمحتوى بجانب مكوناتك بينما يتولى Intlayer إدارة ومزامنة قواميسك.

## لماذا تستخدم مترجم Intlayer؟

- **التشغيل الآلي**: يلغي الحاجة إلى نسخ ولصق المحتوى يدويًا في القواميس.

- **السرعة**: استخراج المحتوى المحسّن الذي يضمن بقاء عملية البناء لديك سريعة.

- **تجربة المطور**: احتفظ بإعلانات المحتوى في مكان استخدامها، مما يحسن سهولة الصيانة.

- **الأتمتة**: يلغي النسخ واللصق اليدوي للمحتوى في القواميس.
- **السرعة**: استخراج المحتوى بشكل محسن لضمان بقاء عملية البناء سريعة.
- **تجربة المطور**: احتفظ بإعلانات المحتوى في المكان الذي تُستخدم فيه، مما يحسن من سهولة الصيانة.
- **التحديثات الحية**: يدعم استبدال الوحدات الساخنة (HMR) لتلقي ردود فعل فورية أثناء التطوير.

راجع منشور المدونة [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md) لمقارنة أعمق.

- [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

## لماذا لا تستخدم مترجم Intlayer؟

بينما يوفر المترجم تجربة ممتازة "تعمل مباشرة"، فإنه يقدم أيضًا بعض المقايضات التي يجب أن تكون على دراية بها:

- **الغموض الاستدلالي**: يجب على المترجم تخمين ما هو المحتوى الموجه للمستخدم مقابل منطق التطبيق (على سبيل المثال، `className="active"`، رموز الحالة، معرفات المنتجات). في قواعد التعليمات البرمجية المعقدة، يمكن أن يؤدي هذا إلى إيجابيات خاطئة أو سلاسل مفقودة تتطلب تعليقات يدوية واستثناءات.
- **الاستخراج الثابت فقط**: يعتمد الاستخراج القائم على المترجم على التحليل الثابت. لا يمكن اكتشاف السلاسل التي توجد فقط في وقت التشغيل (رموز أخطاء API، حقول CMS، إلخ) أو ترجمتها بواسطة المترجم وحده، لذلك لا يزال لديك حاجة إلى استراتيجية i18n وقت التشغيل التكميلية.

- **استخراج ثابت فقط**: يعتمد الاستخراج القائم على المترجم على التحليل الثابت. لا يمكن اكتشاف أو ترجمة السلاسل النصية التي توجد فقط في وقت التشغيل (رموز خطأ API، حقول CMS، إلخ) بواسطة المترجم وحده، لذا تحتاج إلى استراتيجية i18n تشغيلية إضافية.

لمقارنة معمارية أعمق، راجع منشور المدونة [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md).

- [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

كبديل، لأتمتة عملية i18n الخاصة بك مع الحفاظ على السيطرة الكاملة على المحتوى الخاص بك، يوفر Intlayer أيضًا أمر الاستخراج التلقائي `intlayer extract` (راجع [وثائق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md))، أو أمر `Intlayer: extract content to Dictionary` من امتداد Intlayer VS Code (راجع [وثائق امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)).

- [وثائق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)
- [وثائق امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

## الاستخدام

> أسرع طريقة لربط المترجم هي `npx intlayer init --interactive`: عندما يسألك عن طريقة تعريف المحتوى، اختر تنظيمًا بملفات `.content` (متعدد اللغات أو ملف لكل لغة) وسيضبط `compiler.output` نيابةً عنك. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md). في Next.js وVite، يتفعّل المترجم تلقائيًا بمجرد ضبط `compiler.enabled` وتحديد مسار `compiler.output`.

<Tabs>
 <Tab value='vite'>

### Vite

بالنسبة للتطبيقات المبنية على Vite (React، Vue، Svelte، إلخ)، أسهل طريقة لاستخدام المترجم هي من خلال إضافة `vite-intlayer`.

#### التثبيت

```bash
npm install vite-intlayer
```

#### التهيئة

قم بتحديث ملف `vite.config.ts` ليشمل إضافة `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> إن plugin `intlayerCompiler()` المستقل لا يزال يتم تصديره للإعدادات المتقدمة. تسجيله جنباً إلى جنب مع `intlayer()` آمن، المترجم يزيل التكرار عن نفسه ويعمل مرة واحدة فقط.

See complete tutorial: [ترجمة Vite و React باستخدام Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)

- [ترجمة Vite و React باستخدام Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)

#### دعم الأُطُر

تقوم إضافة Vite بالكشف التلقائي والتعامل مع أنواع الملفات المختلفة:

- **React / JSX / TSX**: يتم التعامل معها بشكل أصلي.

- **Vue**: تتم معالجته بواسطة `vue-intlayer/compiler`، المضمّن في `vue-intlayer`.

- **Svelte**: تتم معالجته بواسطة `svelte-intlayer/compiler`، المضمّن في `svelte-intlayer`.

- **Vue مع Pug** (`<template lang="pug">`): يُقرأ عبر حزمة `pug` التي يثبّتها مشروعك أصلًا لتجميعه.

لا حاجة إلى أي حزمة إضافية: مستخرِجا Vue وSvelte مضمّنان في `vue-intlayer` و`svelte-intlayer`، المثبّتتين بالفعل في مشروعك.

 </Tab>
 <Tab value='nextjs'>

### Next.js

في Next.js، يعمل المترجم كـ bundler loader، وهو `next-intlayer/extractor-loader`. يقوم `withIntlayer` بتسجيله لك على **كل من** Turbopack و webpack، ولا حاجة لكتابة أي ملف `babel.config.js`.

#### التثبيت

```bash
npm install @intlayer/babel
```

#### التهيئة

لا شيء لتكوينه. طالما أن `next.config.ts` الخاص بك يمر عبر `withIntlayer`، فإن تثبيت `@intlayer/babel` كافٍ لتسجيل الـ loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

يعمل الـ loader على ملفات `.tsx` و `.jsx` قبل `next-swc-loader`، لذا فهو يقرأ الـ JSX الأصلي الخاص بك. يتم استخراج المحتوى المعلن في مكوناتك إلى ملفات `.content` وبناؤه في `.intlayer` أثناء تجميع الملف.

</Tab>

 <Tab value="Babel">

### Babel

بالنسبة لتطبيقات Next.js أو التطبيقات الأخرى المبنية على Webpack والتي تستخدم Babel، يمكنك تكوين المترجم باستخدام إضافة `@intlayer/babel`.

#### التثبيت

```bash
npm install @intlayer/babel
```

#### التهيئة

قم بتحديث ملف `babel.config.js` (أو `babel.config.json`) ليشمل إضافة الاستخراج. نحن نوفر مساعدًا `getExtractPluginOptions` لتحميل تكوين Intlayer الخاص بك تلقائيًا.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // استخراج المحتوى من المكونات إلى قواميس
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // تحسين الاستيراد عن طريق استبدال useIntlayer باستيراد قواميس مباشر
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

يضمن هذا التكوين استخراج المحتوى المعلن في مكوناتك تلقائيًا واستخدامه لتوليد القواميس أثناء عملية البناء.

 </Tab>
</Tabs>

### التكوين المخصص

لتخصيص سلوك المترجم، يمكنك تحديث ملف `intlayer.config.ts` في جذر مشروعك.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * يشير إلى ما إذا كان يجب تمكين المجمّع.
     * اضبط على 'build-only' لتخطي المجمّع أثناء التطوير وتسريع أوقات التشغيل.
     */
    enabled: true,

    /**
     * يحدد مسار ملفات الإخراج. يستبدل `outputDir`.
     *
     * - المسارات التي تبدأ بـ `./` يتم حلها بالنسبة لدليل المكون.
     * - المسارات التي تبدأ بـ `/` يتم حلها بالنسبة لجذر المشروع (`baseDir`).
     *
     * - تضمين متغير `{{locale}}` في المسار سيمكن توليد قواميس منفصلة لكل لغة.
     *
     * أمثلة:
     * ```ts
     * {
     *   // إنشاء ملف .content.ts متعدد اللغات بجانب المكون
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // تعبير مكافئ باستخدام قالب السلسلة
     * }
     * ```
     *
     * ```ts
     * {
     *   // إنشاء ملفات JSON مركزية لكل لغة في جذر المشروع
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // تعبير مكافئ باستخدام قالب السلسلة
     * }
     * ```
     *
     * قائمة المتغيرات:
     *   - `fileName`: اسم الملف.
     *   - `key`: مفتاح المحتوى.
     *   - `locale`: لغة المحتوى.
     *   - `extension`: امتداد الملف.
     *   - `componentFileName`: اسم ملف المكون.
     *   - `componentExtension`: امتداد ملف المكون.
     *   - `format`: تنسيق القاموس.
     *   - `componentFormat`: تنسيق قاموس المكون.
     *   - `componentDirPath`: مسار دليل المكون.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * يشير إلى ما إذا كان يجب حفظ المكونات بعد تحويلها.
     * بهذه الطريقة، يمكن تشغيل المجمّع مرة واحدة فقط لتحويل التطبيق، ثم يمكن إزالته.
     */
    saveComponents: false,

    /**
     * أدخل المحتوى فقط في الملف الذي تم إنشاؤه. مفيد لإخراج JSON لـ i18next أو ICU MessageFormat لكل لغة.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * بادئة مفتاح القاموس
     */
    dictionaryKeyPrefix: "", // إضافة بادئة اختيارية لمفاتيح القواميس المستخرجة

    /**
     * السمات المستخرجة من كل عنصر، بالإضافة إلى السمات المدمجة
     * `title` و`description` و`placeholder` و`alt` و`aria-label` و`label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * استخراج خصائص (props) المكونات النصية الشبيهة بالنثر أيضًا
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * إعادة استخدام نتيجة استخراج المكونات غير المعدّلة بين عمليات البناء.
     */
    cache: true,
  },
};

export default config;
````

### مرجع تكوين المجمّع

يمكن تكوين الخصائص التالية في كتلة `compiler` في ملف `intlayer.config.ts` الخاص بك:

- **enabled**:
  - _النوع_: `boolean | 'build-only'`
  - _الافتراضي_: `true`
  - _الوصف_: يشير إلى ما إذا كان يجب تمكين المجمّع.

- **dictionaryKeyPrefix**:
  - _النوع_: `string`
  - _الافتراضي_: `''`
  - _الوصف_: بادئة لمفاتيح القواميس المستخرجة.

- **transformPattern**:
  - _النوع_: `string | string[]`
  - _الافتراضي_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _الوصف_: (مهجور: استخدم `build.traversePattern` بدلاً من ذلك) أنماط لاجتياز الكود لتحسينه.

- **excludePattern**:
  - _النوع_: `string | string[]`
  - _الافتراضي_: `['**/node_modules/**']`
  - _الوصف_: (مهجور: استخدم `build.traversePattern` بدلاً من ذلك) أنماط لاستبعادها من التحسين.

- **output**:
  - _النوع_: `FilePathPattern`
  - _الافتراضي_: `({ key }) => 'compiler/${key}.content.json'`
  - _الوصف_: يحدد مسار ملفات الإخراج. يستبدل `outputDir`. يتعامل مع المتغيرات الديناميكية مثل `{{locale}}` و `{{key}}` و `{{fileName}}` و `{{extension}}` و `{{format}}` و `{{dirPath}}` و `{{componentFileName}}` و `{{componentExtension}}` و `{{componentFormat}}`. يمكن تعيينه كسلسلة باستخدام تنسيق `'my/{{var}}/path'`، أو كدالة.
  - _ملاحظة_: يتم حل مسار `./**/*` بالنسبة للمكون. يتم حل مسار `/**/*` بالنسبة لـ `baseDir` الخاص بـ Intlayer.
  - _ملاحظة_: إذا تم تعريف اللغة في المسار، سيتم توليد القواميس لكل لغة.
  - _مثال_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _النوع_: `boolean`
  - _الافتراضي_: `false`
  - _الوصف_: يشير إلى ما إذا كان سيتم حفظ البيانات الوصفية في الملف. إذا كان صحيحا، فلن يحفظ المجمّع البيانات الوصفية للقواميس (المفتاح، غلاف المحتوى). مفيد لمخرجات JSON i18next أو ICU MessageFormat لكل لغة.
  - _ملاحظة_: مفيد إذا تم استخدامه مع إضافة `loadJSON`.
  - _مثال_:
    إذا كان `true`:
    ```json
    {
      "key": "value"
    }
    ```
    إذا كان `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _النوع_: `boolean`
  - _الافتراضي_: `false`
  - _الوصف_: يشير إلى ما إذا كان يجب حفظ المكونات بعد تحويلها.

- **extractAttributes**:
  - _النوع_: `string[]`
  - _الافتراضي_: `undefined`
  - _الوصف_: السمات المستخرجة من كل عنصر، بالإضافة إلى السمات المدمجة `title` و`description` و`placeholder` و`alt` و`aria-label` و`label`. ينطبق على مكونات React وVue وSvelte.
  - _مثال_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _النوع_: `boolean`
  - _الافتراضي_: `false`
  - _الوصف_: يستخرج أيضًا خصائص (props) المكونات النصية الشبيهة بالنثر، مثل `<SettingsRow hint="Shown in the sidebar" />`.
  - _ملاحظة_: ينطبق فقط على العناصر التي تبدأ بحرف كبير (`SettingsRow`، `Menu.Item`) وعلى القيم المكوّنة من كلمتين أو أكثر. لا تُستخرج أبدًا خصائص المعرّفات والأنماط: `className`، `variant`، `href`، `type`، `size`، `*Id`، `data-*`، `on*`…

- **cache**:
  - _النوع_: `boolean`
  - _الافتراضي_: `true`
  - _الوصف_: يعيد استخدام نتيجة استخراج المكوّن عندما لا يتغيّر مصدره ولا إعدادات المُصرّف ولا تصريح المحتوى الخاص به منذ آخر عملية بناء، فلا تعيد عملية البناء الثانية استخراج المكونات نفسها. تُخزَّن النتائج في `.intlayer/cache/compiler`.
  - _ملاحظة_: تعديل مكوّن، أو ملف المحتوى الذي استُخرج إليه، يعيد استخراج ذلك المكوّن فقط. اضبطه على `false` لاستخراج جميع المكونات في كل عملية بناء.

### السمات المستخرجة

في قوالب JSX وVue وSvelte، يستخرج المُصرِّف القيمة النصية لهذه السمات في كل عنصر: `title` و`description` و`placeholder` و`alt` و`aria-label` و`label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

أضف سمات أخرى باستخدام `compiler.extractAttributes`، أو دع المُصرِّف يختار خصائص مكوناتك الشبيهة بالنثر باستخدام `compiler.extractComponentProps`. لإبقاء قيمة واحدة خارج القاموس، ضع عليها `intlayer-ignore-next-line` (انظر أدناه).

### النصوص المعرّفة على مستوى الوحدة

النصوص المعرّفة خارج المكوّن (ثابت، مصفوفة إعدادات) تُقرأ عند تحميل الوحدة. بدلًا من ذلك، يقرأ المُصرِّف قاموسها عند كل وصول، فتتبع تغيير اللغة:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// بعد التصريف:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

تصبح خصائص الكائنات دوال getter، وتقرأ الدوال القاموس عند استدعائها. أما القيمة المحسوبة مرة واحدة على مستوى الوحدة، مثل `const LABEL = "Theme"` أو نص داخل مصفوفة، فتحتفظ بلغة تلك اللحظة. يسرد البناء هذه النصوص في تحذير. انقلها إلى مكوّن أو دالة أو خاصية كائن لتتبع اللغة.

### استبعاد النصوص من الاستخراج

يستخرج المُصرِّف كل نص يبدو كنص موجّه للمستخدم، بما في ذلك الكلمات المفردة مثل `Save` أو `Settings` أو `Counter`. لا يمكنه التمييز بين التسمية واسم العلم أو اسم العلامة التجارية، لذا ضع عليها توجيهًا في تعليق:

- `intlayer-ignore-next-line`: يتخطى نصوص السطر التالي. عند وضعه فوق عنصر JSX أو Vue أو Svelte، يتخطى أيضًا نص العنصر وخصائصه.
- `intlayer-ignore-line`: يتخطى نصوص السطر الذي يوجد فيه.
- `intlayer-ignore-file`: يتخطى الملف بالكامل. ضعه في أعلى الملف.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

في قوالب Vue وSvelte وAngular، استخدم تعليق HTML: `<!-- intlayer-ignore-next-line -->`. وفي قالب Pug، استخدم `//- intlayer-ignore-next-line`.

تكتب [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) هذه التعليقات نيابةً عنك: ينتهي كل سطر يحتوي على نص مكتوب مباشرة بـ `Extract · Ignore`، في ملفات React وVue وSvelte وAngular.

- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

يحتفظ العنصر الموسوم بـ `translate="no"` بنصه وسماته كما هي، في قوالب JSX وVue وSvelte وAngular:

```html
<span translate="no">Intlayer</span>
```

تقرأ قاعدة ESLint `intlayer/no-raw-text` التوجيهات نفسها، لذلك لا يتم الإبلاغ عن النصوص المتخطاة أيضًا.

### ملء الترجمات المفقودة

يوفر Intlayer أداة CLI لمساعدتك في ملء الترجمات المفقودة. يمكنك استخدام أمر `intlayer` لاختبار وملء الترجمات المفقودة من الكود الخاص بك.

```bash packageManager="npm"
npx intlayer test         # اختبار ما إذا كانت هناك ترجمات مفقودة
```

```bash packageManager="yarn"
yarn intlayer test         # اختبار ما إذا كانت هناك ترجمات مفقودة
```

```bash packageManager="pnpm"
pnpm intlayer test         # اختبار ما إذا كانت هناك ترجمات مفقودة
```

```bash packageManager="bun"
bun x intlayer test         # اختبار ما إذا كانت هناك ترجمات مفقودة
```

```bash packageManager="npm"
npx intlayer fill         # ملء الترجمات المفقودة
```

```bash packageManager="yarn"
yarn intlayer fill         # ملء الترجمات المفقودة
```

```bash packageManager="pnpm"
pnpm intlayer fill         # ملء الترجمات المفقودة
```

```bash packageManager="bun"
bun x intlayer fill         # ملء الترجمات المفقودة
```

### الاستخراج

يوفر Intlayer أداة CLI لاستخراج المحتوى من الكود الخاص بك. يمكنك استخدام أمر `intlayer extract` لاستخراج المحتوى من الكود الخاص بك.

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

في مشروع Angular، يعيد `intlayer extract` كتابة كل مكوّن مع قالبه، سواء كان مضمّنًا (`template`) أو في ملف `templateUrl`. تقرأ الفئة محتواها عبر حقل signal، `content = useIntlayer('key')`: في القالب بـ `content().title`، وفي الدوال بـ `this.content().title.value`. يصبح حقل النص getter ليتبع اللغة؛ أما الحقل الذي يعيد الكود إسناده فيحتفظ بنص اللغة التي أُنشئ بها.

### التحقق في CI

يستخرج `intlayer extract --check` جميع المكوّنات في الذاكرة ولا يكتب شيئًا. ينتهي برمز الخروج 1 عندما ينقص نص من قاموسه (الاستخراج وقت البناء)، أو عندما يحتوي مكوّن ما على نص لم يُستخرج بعد (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> لمزيد من التفاصيل، راجع [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

- [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
