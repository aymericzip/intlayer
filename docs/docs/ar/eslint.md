---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: إضافة ESLint | قواعد الفحص (Lint) لـ Intlayer
description: "اكتشف النصوص الثابتة، والاستدعاءات الديناميكية التي لا يستطيع مترجم Intlayer تحسينها، والمحتوى غير المستخدم باستخدام eslint-plugin-intlayer لـ ESLint وoxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - الفحص
  - i18n
  - التدويل
  - no-raw-text
  - نصوص مكتوبة يدويًا
  - ترجمات غير مستخدمة
  - محتوى غير مستخدم
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "تبلّغ no-dynamic-field-access عن الحقول المتداخلة وتقترح select(). إضافة قاعدة no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "إضافة القاعدة no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "السجل الأولي"
author: aymericzip
---

# إضافة ESLint x OXLint

تلتقط `eslint-plugin-intlayer` أنواع أخطاء التدويل (i18n) التي لا يستطيع TypeScript اكتشافها:

1. **النصوص المكتوبة يدويًا (Hardcoded text)** التي لم يتم نقلها إلى القاموس مطلقًا.
2. **الاستدعاءات الديناميكية** التي تجتاز فحص الأنواع وتعمل، لكن مترجم Intlayer لا يمكنه تحسينها.
3. **المحتوى المستخدم كنص** بدون `.value`، ما يكسر الأنواع بمجرد تفعيل المحرر المرئي.
4. **المحتوى غير المستخدم (Dead content)**: القواميس والحقول التي لا يقرأها أي شيء في المشروع (اختياري بالطلب).

المفاتيح غير المعروفة ومسارات الحقول غير المعروفة واللغات المفقودة هي بالفعل أخطاء تجميع، لذا لا تعيد الإضافة تكرارها.

## التثبيت

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

تتطلب الإصدار 9 من ESLint أو أحدث (flat config). ESLint 10 مدعوم. يتطلب `bun lint` الإصدار 1.5 من Bun أو أحدث.

## الاستخدام

تعمل الإضافة في ESLint و[oxlint](https://oxc.rs) و[`bun lint`](https://bun.com/docs/lint)، بنفس القواعد ونفس الخيارات.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

أو انشر أحد الإعدادات وحدّد مستويات الخطورة بنفسك:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

تنبيهان: لا يزال دعم إضافات JS في oxlint تجريبيًا (alpha)، كما أن oxlint لا يدعم المحللات المخصصة (custom parsers)، وبالتالي لا يتم فحص ملفات `.vue` و `.svelte` و `.astro` وقوالب Angular هناك. قم بتشغيل oxlint على ملفات JS/TS/JSX واحتفظ بـ ESLint للباقي.

تم استبعاد `no-unused-content` أعلاه عمدًا: فهي تحتاج إلى دليل العمل ومسار الملف المفحوص من سياق القاعدة، وهو ما لا يضمنه جسر إضافات JS التجريبي. قم بتشغيلها تحت ESLint أو `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

يقرأ `bun lint` ملف `.oxlintrc.json` نفسه الذي يقرأه oxlint. تعمل جميع القواعد هناك، بما فيها `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

إذا كان مشروعك يحتوي بالفعل على `eslint.config.mjs`، فإن `bun lint` يشغّله كما هو، بما في ذلك الـ parsers، لذا تُفحص أيضًا الملفات التي يقرأها parser مخصص (`.vue` مع `vue-eslint-parser`، …). راجع [أطر العمل (Frameworks)](<#أطر-العمل-(frameworks)>). عند وجود الملفين معًا، اختر أحدهما باستخدام `--flavor=eslint` أو `--flavor=oxlint`.

إذا كان `package.json` يحتوي على سكربت `lint`، فإن `bun lint` يشغّل هذا السكربت بدلًا من ذلك. اجعل السكربت `bun lint`، أو مرّر `--no-script`.

  </Tab>
</Tabs>

### الإعدادات المسبقة (Configs)

| الإعداد          | `no-raw-text`           | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ----------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                    | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ نصوص خارج JSX) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                     | error                   | error                     | error                       | off                 | off                      | off                 |

يحتفظ `recommended` بـ `no-raw-text` عند مستوى `warn` عمدًا: توجيهه إلى قاعدة تعليمات برمجية حالية يُظهر جميع النصوص غير المترجمة دفعة واحدة، وهو ما لا ينبغي أن يعطل عملية البناء من اليوم الأول.

`enforce-adapter-import` معطلة افتراضيًا، قم بتمكينها بشكل صريح إذا أردت ذلك.

`no-unused-content` معطلة في كل الإعدادات، بما في ذلك `strict`. إنها القاعدة الوحيدة التي تقرأ إعدادات Intlayer وتفحص ملفات المصدر من القرص، لذا يجب أن يكون تفعيلها خيارًا مقصودًا بدلاً من شيء يتم تفعيله تلقائيًا.

## القواعد

### `no-raw-text`

تبلغ عن النصوص الموجهة للمستخدم غير المصرح بها في القاموس. تستخدم نفس آلية الكشف مثل `intlayer extract`، لذلك يتم تجاهل أسماء العلامات التجارية وفئات CSS والمعرفات التقنية.

```jsx
// ✗ تم الإبلاغ عنه
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ سليم
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

يتم تخطي ملفات الإعلان عن المحتوى (`*.content.ts`, …).

لإصلاح ملف بالكامل مرة واحدة، قم بتشغيل `npx intlayer extract` ودع المترجم ينقل النصوص إلى قاموس نيابة عنك.

**الخيارات**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // السمات التي قيمتها نص موجه للمستخدم.
      // الافتراضي: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // العناصر التي لا يكون محتواها نصًا موجهًا للمستخدم أبدًا.
      // الافتراضي: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // تعبيرات نمطية للنصوص التي لا يجب الإبلاغ عنها أبدًا.
      ignorePatterns: ["^Powered by"],

      // الإبلاغ أيضًا عن السلاسل النصية الصريحة خارج وسوم العرض. الافتراضي: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

تتطلب أن يكون مفتاح القاموس سلسلة نصية صريحة (string literal).

لا يمكن للمترجم تحميل القاموس مسبقًا إلا عندما يتمكن من قراءة المفتاح مباشرة في موقع الاستدعاء. عند استخدام مفتاح محسوب، يتخطى التحسين بصمت ويقوم بحزم جميع القواميس بدلاً من ذلك.

```typescript
// ✗ تم الإبلاغ عنه
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ المتغير لا يزال ليس قيمة صريحة
const key = "home";
useIntlayer(key);

// ✓ سليم
useIntlayer("home");
getTranslations({ namespace: "home" });
```

ينطبق هذا على `useIntlayer` و `getIntlayer` وجميع محولات التوافق (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

تتطلب أن يكون الحقل الذي تقرأه من القاموس معروفًا بشكل ثابت.

لا يستطيع المترجم معرفة المفتاح الذي يقرؤه الوصول الديناميكي، لذلك يُبقي الفرع بأكمله في الـ bundle ويترك مفاتيحه دون تصغير. يتم الإبلاغ عن هذا الوصول مهما كان عمقه.

```typescript
// ✗ تم الإبلاغ عنه
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ سليم
content.title;
content["title"];
content.items[0];
actions(transition).value; // تم التصريح عن `actions` باستخدام select()
t("hero.title");
```

لقراءة المحتوى انطلاقًا من قيمة معروفة أثناء التشغيل فقط، صرّح عن الحقل باستخدام [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md) ثم استدعِه:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

تشترط `.value` عند استخدام المحتوى كنص. قابلة للإصلاح التلقائي.

مع `editor.enabled: true`، يكون كل حقل يُرجعه `useIntlayer` / `getIntlayer` عقدة قابلة للعرض (`ReactNode`، `JSX.Element`، `VNode`…) وليس نصًا، لذا لا تجتاز الصيغ أدناه فحص الأنواع. تحتوي `.value` على النص في الوضعين.

```tsx
const content = useIntlayer("home");

// ✗ تم الإبلاغ عنه
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ سليم
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // تُعرض كعقدة
<Card title={content.title} />; // يمكن لخصائص المكوّن قبول عقدة
html`<h1>${content.title}</h1>`; // القوالب الموسومة (Lit) تستقبل العقدة
```

كما تزيل `.value` من عنصر JSX ابن: يصبح `<h1>{content.title.value}</h1>` هو `<h1>{content.title}</h1>`، ليتمكن المحرر المرئي من تحديد النص. ينطبق ذلك على React وNext.js وPreact وSolid وReact Native.

تغطي React وNext.js وPreact وSolid وReact Native وVue (السكربت وروابط `:attr`) وSvelte (السكربت وقراءات `$content` في الترميز) وAngular (`content().title`) وLit وvanilla وAstro. تُرجع `getIntlayer` من `intlayer` ومحوّلات الخادم نصوصًا عادية، فلا يتم فحصها.

### `no-direct-database-import`

تبلّغ عن استيراد query أو mutation من ملف `.db` الخاص بها. في حزمة العميل يفشل هذا الاستيراد بالخطأ `SERVER_ONLY` وقد ينقل كود الخادم. استدعِ الدالة عبر `key` الخاص بها والمستورد من `@intlayer/db` بدلًا من ذلك، على الخادم أيضًا. استيراد الأنواع مسموح.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

تفضل استخدام محول التوافق `@intlayer/*` على الحزمة الأصلية. لا يتم حل الحزمة الأصلية إلى Intlayer إلا عند تكوين الاسم المستعار في أداة التجميع؛ بينما يعمل المحول دائمًا. قابلة للإصلاح التلقائي باستخدام `--fix`.

```typescript
// ✗ تم الإبلاغ عنه
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ سليم
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**معطلة افتراضيًا.** تبلغ عن المحتوى الذي لا يقرأه أي شيء في مشروعك، بالإضافة إلى مفاتيح القاموس المصرح بها في أكثر من مكان.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ يتم الإبلاغ عنه إذا لم يطلب أي مستدعي "home" في المشروع
  content: {
    title: t({ ar: "العنوان", en: "Title" }),

    // ✗ يتم الإبلاغ عنه عندما لا يقرأ أي شيء `hero`
    hero: {
      subtitle: t({ ar: "العنوان الفرعي", en: "Subtitle" }),
    },
  },
};
```

على عكس القواعد الأخرى، لا يمكن لهذه القاعدة الحكم من الملف الذي أمامها فقط: لا يكون الحقل غير مستخدم إلا بالنسبة للمشروع بأكمله. عند أول إعلان محتوى في تشغيل lint، تحمّل إعداد Intlayer، وتجمع بالـ glob ملفات المصدر التي يعلنها ذلك الإعداد (`build.traversePattern`، وglob الخاص بـ `code` في قواعد المحتوى)، وتشغّل محلّل الاستخدام نفسه الذي يشغّل `@intlayer/lsp` وخط الشطب "unused" في إضافة VS Code. تُخزَّن النتيجة مؤقتًا لمدة `cacheTtl` ميلي ثانية، لذا يحدث الفحص مرة واحدة لكل تشغيل، لا لكل ملف.

**الخيارات**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // الإبلاغ عن مفاتيح القواميس التي لا يشير إليها أي شيء. الافتراضي: true
      reportUnusedDictionaries: true,

      // الإبلاغ عن حقول المحتوى التي لا يقرأها أي شيء. الافتراضي: true
      reportUnusedFields: true,

      // الإبلاغ عن المفاتيح المصرح بها في أكثر من مكان. الافتراضي: true
      reportDuplicateKeys: true,

      // تعبيرات نمطية لمسارات الحقول التي لا يجب الإبلاغ عنها أبدًا.
      ignoreFields: ["^meta"],

      // جذر المشروع الذي يبدأ منه الفحص. الافتراضي: دليل عمل ESLint
      baseDir: process.cwd(),

      // مدة إعادة استخدام فحص المشروع، بالمللي ثانية. الافتراضي: 30000
      cacheTtl: 30000,
    },
  ],
}
```

قم بتقليل `cacheTtl` عند الفحص من خادم محرر طويل الأمد وتريد أن تظهر تعديلاتك بشكل أسرع؛ قم بتعيين `baseDir` عندما يمتد فحص واحد عبر عدة مشاريع Intlayer في مستودع موحد (monorepo).

> **تميل إلى التزام الصمت.** الإيجابية الخاطئة هنا تحذف ترجمة، لذا لا يتم الإبلاغ عن أي شيء عند استهلاك القاموس بطريقة لا يمكن للتحليل تتبعها: تمرير كائن المحتوى ككل، دالة ترجمة مرتبطة به (`const t = useTranslations("home")`)، إعلان تم الوصول إليه من خلال استيراد مباشر (`useDictionary(myDictionary)`)، استخدام `nest()` من قاموس آخر، أو قائمة حقول غير شاملة بسبب استخدام عامل النشر (spread). يتم احتساب مكونات الملف الواحد (`.vue`, `.svelte`, `.astro`) على أنها تستخدم كل حقل من القواميس المذكورة لأن كتل البرمجة النصية الخاصة بها لا يتم تحليلها هنا.

تقرأ `reportDuplicateKeys` القواميس غير المدمجة التي يكتبها البناء تحت `.intlayer/`، لذا تظل هادئة حتى يتم بناء المشروع مرة واحدة على الأقل. يتم دمج إعلانين يشتركان في نفس المفتاح وهو نمط مشروع، يوجد التقرير لأن حقلاً محددًا على كلا الجانبين يحتفظ بصمت بقيمة واحدة فقط من القيمتين.

يتم تحميل المحلل من `@intlayer/lsp`، والذي يتم توزيعه كـ ESM. وبالتالي تتطلب القاعدة إصدار Node قادرًا على تنفيذ `require()` لوحدة ES، مثل Node 20.19+ أو 22.12+. في أي إصدار أقدم، لا تبلغ عن شيء بدلاً من التسبب في فشل الفحص.

## أطر العمل (Frameworks)

تعمل كل قاعدة عبر جميع تكاملات Intlayer، بما في ذلك داخل قوالب Vue و Svelte و Angular. ما عليك سوى إخبار ESLint بالمحلل الذي يقرأ كل نوع ملف.

| إطار العمل                | الملفات           | المحلل (Parser)                   |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| قوالب Angular             | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

قم بتثبيت المحللات التي يحتاجها مشروعك فقط.

> **قيد معروف.** في قوالب Vue و Angular، التعبير مثل `{{ content[key] }}` لا يتم فحصه بواسطة `no-dynamic-field-access`. يتم التقاط القراءات الديناميكية المكتوبة داخل كتلة البرمجة النصية كالمعتاد.

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أكتشف النصوص المكتوبة مباشرة في React أو Vue باستخدام ESLint؟">

ثبّت `eslint-plugin-intlayer` وانشر إعداده المسطح الموصى به. تُبلّغ عندها قاعدة `intlayer/no-raw-text` عن النصوص المكتوبة مباشرة في الترميز وفي سمات مثل `placeholder` أو `alt`:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

بالنسبة لملفات `.vue`، اضبط أيضًا `vue-eslint-parser` كما هو موضح في [أطر العمل](<#أطر-العمل-(frameworks)>).

</Question>

<Question title="كيف أعثر على مفاتيح الترجمة غير المستخدمة باستخدام ESLint؟">

فعّل `intlayer/no-unused-content`، التي لا يفعّلها أي إعداد مسبق:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

تُبلّغ عن القواميس والحقول التي لا يقرؤها أي ملف في مشروعك. تحقق من كل بلاغ قبل حذف أي شيء، خصوصًا إذا كان كودك يبني المفاتيح أو يقرأ المحتوى بطرق لا يستطيع الفحص الساكن تتبعها.

</Question>

<Question title="لماذا لا تُبلّغ `intlayer/no-unused-content` عن أي شيء؟">

تحقق من إصدار Node.js أولًا: تحتاج القاعدة إلى 20.19+ أو 22.12+ وتبقى صامتة على الإصدارات الأقدم. كما تتجاوز القاموس الذي لا تستطيع تتبع استخدامه، مثلًا عندما تمرر كائن المحتوى كاملًا إلى دالة أخرى. ولا تظهر المفاتيح المكررة إلا بعد بناء المشروع مرة واحدة.

</Question>

</FAQ>
