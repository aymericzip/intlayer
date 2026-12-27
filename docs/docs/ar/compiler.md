---
createdAt: 2025-09-09
updatedAt: 2026-12-26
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
    changes: 'اختيار مكان المحتوى المستخرج عبر قواعد المحتوى. تم استبدال `compiler.output` و`compiler.noMetadata` و`compiler.dictionaryKeyPrefix`. يعمل الاستخراج دون مسار إخراج، وأيضًا نحو ملفات رسائل next-intl أو i18next أو vue-i18n أو react-intl أو Lingui. استخراج قوالب Angular وقوالب Pug في Vue، وتخطي `translate="no"`، وتحليل ملفات Flow، وإضافة `intlayer extract --check`'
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

يعمل **مترجم Intlayer** على أتمتة التدويل (i18n). يفحص الكود المصدري (JSX وTSX وJS وTS وVue وSvelte وAstro، إضافةً إلى قوالب Angular عبر `intlayer extract`)، ويستخرج المحتوى ويولّد ملفات القواميس. يبقى المحتوى بجوار مكوناتك، ويحافظ Intlayer على تزامن القواميس.

![يحوّل مترجم Intlayer نص Home.tsx إلى ملف home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## لماذا تستخدم مترجم Intlayer؟

- **الأتمتة**: يلغي النسخ واللصق اليدوي للمحتوى في القواميس.
- **السرعة**: استخراج المحتوى بشكل محسن لضمان بقاء عملية البناء سريعة.
- **تجربة المطور**: احتفظ بإعلانات المحتوى في المكان الذي تُستخدم فيه، مما يحسن من سهولة الصيانة.
- **التحديثات الحية**: يرتبط بـ Hot Module Replacement (HMR)، لذا يُعاد استخراج المكوّن المعدَّل أثناء التطوير.

راجع منشور المدونة [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md) لمقارنة أعمق.

- [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

## لماذا لا تستخدم مترجم Intlayer؟

يعمل المترجم مباشرةً دون إعداد معقد، لكن له مقابل:

- **الغموض الاستدلالي**: على المترجم أن يخمّن ما هو محتوى يراه المستخدم وما هو منطق التطبيق (`className="active"`، رموز الحالة، معرّفات المنتجات). في codebase معقدة، توقّع نتائج إيجابية خاطئة أو strings مفقودة، تُصلَح بالتعليقات التوضيحية والاستثناءات.
- **الاستخراج الثابت فقط**: يعتمد الاستخراج على التحليل الثابت. لا يمكن اكتشاف أو ترجمة الـ strings التي لا توجد إلا وقت التشغيل (رموز أخطاء API، حقول CMS، إلخ)، لذا تظل بحاجة إلى استراتيجية i18n وقت التشغيل لها.

لمقارنة معمارية أعمق، راجع منشور المدونة [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md).

- [المترجم مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

لأتمتة i18n مع الاحتفاظ بالتحكم الكامل في المحتوى، يمكنك بدلاً من ذلك تشغيل الأمر `intlayer extract` (انظر [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md))، أو الأمر `Intlayer: extract content to Dictionary` من إضافة Intlayer لـ VS Code (انظر [توثيق إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)).

- [وثائق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)
- [وثائق امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

## الاستخدام

> أسرع طريقة لإعداد المترجم هي `npx intlayer init --interactive`: عندما يسألك كيف تعلن محتواك، اختر تخطيطًا وسيكتب قاعدة المحتوى المطابقة. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md). في Next.js وVite، يصبح المترجم نشطًا بمجرد تعيين `compiler.enabled`. بدون أي قاعدة، يذهب المحتوى المستخرج إلى `./{{fileName}}.content.ts` بجانب كل مكوّن.

<Tabs>
 <Tab value='vite'>

### Vite

في تطبيقات Vite (React وVue وSvelte وغيرها)، المترجم جزء من plugin `intlayer()` في `vite-intlayer`. لا يوجد plugin منفصل لتسجيله.

#### التثبيت

```bash
npm install vite-intlayer
```

#### التهيئة

تتضمن الإضافة `intlayer()` المترجم بالفعل. يصبح نشطًا بمجرد تعيين `compiler.enabled` في `intlayer.config.ts` (راجع [إعداد مخصص](#التكوين-المخصص) أدناه):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> إن plugin `intlayerCompiler()` المستقل لا يزال يتم تصديره للإعدادات المتقدمة. تسجيله جنباً إلى جنب مع `intlayer()` آمن، المترجم يزيل التكرار عن نفسه ويعمل مرة واحدة فقط.

اطّلع على الدليل الكامل: [ترجمة Vite و React باستخدام Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)

- [ترجمة Vite و React باستخدام Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)

#### دعم الأُطُر

تقوم إضافة Vite بالكشف التلقائي والتعامل مع أنواع الملفات المختلفة:

- **React / JSX / TSX**: يتم التعامل معها بشكل أصلي.

- **Vue**: تتم معالجته بواسطة `@intlayer/vue-compiler`، المضمّن في `vue-intlayer`.

- **Svelte**: تتم معالجته بواسطة `@intlayer/svelte-compiler`، المضمّن في `svelte-intlayer`.

- **Vue مع Pug** (`<template lang="pug">`): يُقرأ عبر حزمة `pug` التي يثبّتها مشروعك أصلًا لتجميعه.

لا حاجة إلى أي package إضافي: يأتي المستخرِجان مع package إطار العمل الذي ثبّته بالفعل.

 </Tab>
 <Tab value='nextjs'>

### Next.js

في Next.js يعمل المترجم كـ loader للـ bundler، وهو `next-intlayer/extractor-loader`. يسجّله `withIntlayer` على Turbopack **و** webpack معًا، لذا لا يوجد `babel.config.js` لكتابته.

#### التثبيت

```bash
npm install @intlayer/babel
```

#### التهيئة

ثبّت `@intlayer/babel` وغلّف `next.config.ts` بـ `withIntlayer`، الذي يسجّل الـ loader عندئذ:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

يعمل الـ loader على ملفات `.tsx` و`.jsx` و`.js` (فقط `.tsx` و`.jsx` مع Turbopack قبل Next.js 16)، وليس على `.ts`. يعمل قبل `next-swc-loader`، لذا يقرأ JSX الأصلي. ومع تجميع كل ملف، يُستخرج محتواه إلى ملفات `.content` ويُبنى في `.intlayer`.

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

بعدها يُستخرج محتوى مكوناتك إلى قواميس أثناء البناء.

 </Tab>
</Tabs>

### التكوين المخصص

لتخصيص سلوك المترجم، عدّل ملف `intlayer.config.ts` في جذر المشروع. تحدد [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مكان محتوى كل مكوّن ومفتاح قاموسه والصيغة المستهدفة. شغّل `npx intlayer config explain <component>` لرؤية القاعدة المطبّقة على مكوّن.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * مكان كتابة المحتوى المستخرج: يفوز glob الخاص بـ `code` الأكثر دقة.
   * بدون قاعدة: `./{{fileName}}.content.ts` بجانب كل مكوّن.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // تذهب الصفحات إلى ملفات رسائل next-intl، بمفتاح واحد لكل مكوّن
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * يشير إلى ما إذا كان يجب تمكين المجمّع.
     * اضبط على 'build-only' لتخطي المجمّع أثناء التطوير وتسريع أوقات التشغيل.
     */
    enabled: true,

    /**
     * يشير إلى ما إذا كان يجب حفظ المكونات بعد تحويلها.
     * بهذه الطريقة، يمكن تشغيل المجمّع مرة واحدة فقط لتحويل التطبيق، ثم يمكن إزالته.
     */
    saveComponents: false,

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
```

### مرجع تكوين المجمّع

اضبط هذه الخيارات في كتلة `compiler` داخل `intlayer.config.ts`:

- **enabled**:
  - _النوع_: `boolean | 'build-only'`
  - _الافتراضي_: `false`
  - _الوصف_: يشير إلى ما إذا كان يجب تمكين المجمّع.

- **saveComponents**:
  - _النوع_: `boolean`
  - _الافتراضي_: `false`
  - _الوصف_: يشير إلى ما إذا كان يجب حفظ المكونات بعد تحويلها.
    - إذا كانت `true`، يعيد المترجم كتابة ملف المكوّن على القرص. التغيير دائم، لذا يمكنك إزالة المترجم بعدها.
    - إذا كانت `false`، يحقن استدعاء `useIntlayer()` في مخرجات البناء فقط، في الذاكرة. تبقى ملفاتك المصدرية كما هي.

- **extractAttributes**:
  - _النوع_: `string[]`
  - _الافتراضي_: `undefined`
  - _الوصف_: السمات المستخرجة من كل عنصر، بالإضافة إلى السمات المدمجة `title` و`description` و`placeholder` و`alt` و`aria-label` و`label`. تنطبق على مكونات React وVue وSvelte وAngular.
  - _مثال_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _النوع_: `boolean`
  - _الافتراضي_: `false`
  - _الوصف_: يستخرج أيضًا خصائص (props) المكونات النصية الشبيهة بالنثر، مثل `<SettingsRow hint="Shown in the sidebar" />`.
  - _ملاحظة_: ينطبق فقط على العناصر التي تبدأ بحرف كبير (`SettingsRow`، `Menu.Item`) وعلى القيم المكوّنة من كلمتين أو أكثر. لا تُستخرج أبدًا خصائص المعرّفات والأنماط: `className`، `variant`، `href`، `type`، `size`، `*Id`، `data-*`، `on*`…

- **cache**:
  - _النوع_: `boolean`
  - _الافتراضي_: `true`
  - _الوصف_: يعيد استخدام استخراج المكوّن إذا لم يتغير مصدره ولا إعدادات المترجم ولا تصريح محتواه منذ آخر بناء. تُخزَّن النتائج في `.intlayer/cache/compiler`.
  - _ملاحظة_: تعديل مكوّن، أو ملف المحتوى الذي استُخرج إليه، يعيد استخراج ذلك المكوّن فقط. اضبطه على `false` لاستخراج جميع المكونات في كل عملية بناء.

### السمات المستخرجة

في قوالب JSX وVue وSvelte وAngular، يستخرج المترجم القيمة النصية لهذه السمات من كل عنصر: `title` و`description` و`placeholder` و`alt` و`aria-label` و`label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

أضف سمات أخرى باستخدام `compiler.extractAttributes`، أو دع المُصرِّف يختار خصائص مكوناتك الشبيهة بالنثر باستخدام `compiler.extractComponentProps`. لإبقاء قيمة واحدة خارج القاموس، ضع عليها `intlayer-ignore-next-line` (انظر أدناه).

### النصوص المعرّفة على مستوى الوحدة

الـ strings المعرَّفة خارج المكوّن (ثابت، مصفوفة إعدادات) تُقرأ مرة واحدة عند تحميل الوحدة. لذلك يقرأ المترجم قاموسها عند كل وصول، فتتبع تغيير اللغة:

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

تتحول خصائص الكائنات إلى getters، وتقرأ الدوال القاموس عند استدعائها. القيمة المحسوبة مرة واحدة على مستوى الوحدة (`const LABEL = "Theme"` أو string داخل مصفوفة) تحتفظ بلغة تلك اللحظة، ويدرجها البناء في تحذير. انقلها إلى مكوّن أو دالة أو خاصية كائن لتتبع اللغة.

### استبعاد النصوص من الاستخراج

يستخرج المترجم كل string يبدو نصًا موجّهًا للمستخدم، حتى الكلمات المفردة (`Save` و`Settings` و`Counter`). لا يمكنه التمييز بين التسمية واسم العلم أو العلامة التجارية، لذا ميّزها بتوجيه في تعليق:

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

تكتب [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) هذه التعليقات عنك: في ملفات React وVue وSvelte وAngular، ينتهي كل سطر يحوي نصًا مكتوبًا في الكود بـ `Extract · Ignore` (يظهر `Ignore` عندما يكون المترجم مفعّلاً).

- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

يحتفظ العنصر الموسوم بـ `translate="no"` بنصه وسماته كما هي، في قوالب JSX وVue وSvelte وAngular:

```html
<span translate="no">Intlayer</span>
```

تقرأ قاعدة ESLint `intlayer/no-raw-text` التوجيهات نفسها، لذلك لا يتم الإبلاغ عن النصوص المتخطاة أيضًا.

### ملء الترجمات المفقودة

استخدم CLI للعثور على الترجمات الناقصة، ثم أكملها:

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

لاستخراج المحتوى من الكود، شغّل:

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

في مشروع Angular، يعيد `intlayer extract` كتابة كل مكوّن مع قالبه، سواء كان مضمّنًا (`template`) أو في ملف `templateUrl`. تقرأ الفئة محتواها عبر حقل signal، `content = useIntlayer('key')`: ‏`content().title` في القالب و`this.content().title.value` في الدوال. يصبح الحقل النصي getter ليتبع اللغة؛ أما الحقل الذي يُسند إليه الكود قيمة فيحتفظ باللغة التي أُنشئ بها.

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

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أستخرج النصوص المكتوبة مباشرة في الكود إلى ملفات ترجمة تلقائيًا؟">

شغّل `npx intlayer extract` لنقل نصوص مكوناتك إلى ملفات المحتوى مرة واحدة. ولتنفيذ ذلك مع كل build، اضبط `compiler.enabled: true` في `intlayer.config.ts`: على Vite يتولى plugin `intlayer()` الاستخراج، وعلى Next.js يتولاه `withIntlayer` بعد تثبيت `@intlayer/babel`. افتراضيًا، يحصل كل مكوّن على ملف `.content.ts` بجواره.

</Question>

<Question title="لماذا لا يستخرج Intlayer Compiler بعض النصوص المكتوبة في الكود؟">

يعتمد الاستخراج على التحليل الساكن، لذا لا يمكن العثور على النص الذي لا يوجد إلا أثناء التشغيل، مثل رسالة خطأ من API. تحتاج السمة المخصصة إلى `compiler.extractAttributes`، وقد يحتاج النص الممرَّر كخاصية لمكوّن إلى `compiler.extractComponentProps`. تحقق أيضًا من وجود `translate="no"` أو تعليق `intlayer-ignore`. على Next.js، لا يعالج الـ loader ملفات `.ts`.

</Question>

<Question title="هل يترجم Intlayer Compiler محتواي؟">

الاستخراج والترجمة خطوتان منفصلتان. ينقل المترجم نصك إلى القواميس باللغة التي كتبته بها. لإضافة اللغات الأخرى، شغّل `npx intlayer test` لعرض الترجمات الناقصة، ثم [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md) لترجمتها بالذكاء الاصطناعي. راجع الترجمات المُولَّدة كأي تغيير آخر في الكود.

</Question>

<Question title="هل يستطيع Intlayer Compiler الكتابة في ملفات JSON الخاصة بـ next-intl أو i18next؟">

نعم. ترسل قاعدة المحتوى التي تحمل `format` النص المستخرج إلى ملفات رسائل next-intl أو i18next أو vue-i18n أو react-intl أو Lingui بدلًا من ملفات `.content.ts`. تطابق المكونات عبر نمط glob في `code`، لذا يمكنك الاحتفاظ بتخطيط ملفاتك الحالي لجزء من التطبيق. راجع [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).

</Question>

</FAQ>
