---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "استحوذت GT على Paraglide: هل يجب أن تهاجر في 2027؟"
description: "أصبحت Paraglide JS الآن جزءًا من General Translation. إذا اخترتها من أجل الحزم الصغيرة، فإليك كيفية الانتقال إلى Intlayer: أعد رسائلك إلى داخل المكونات، ودع المترجم يستخرجها، ولا ترسل سوى اللغة الحالية."
keywords:
  - Paraglide
  - Paraglide JS
  - الترحيل
  - General Translation
  - Intlayer
  - المترجم
  - TanStack Start
  - التدويل
  - i18n
  - حجم الحزمة
  - مدونة
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# لماذا ينبغي أن تفكر في الهجرة من Paraglide JS في 2027؟

كانت Paraglide JS إحدى مكتبات i18n التي كان TanStack يوجّه المستخدمين إليها. فالدليل الرسمي للتدويل في TanStack Router والمثال `start-i18n-paraglide` مبنيان عليها.

في 16 نوفمبر 2026، انضمت Paraglide JS إلى General Translation (GT). ولا تزال مرخّصة بموجب MIT، والتطبيقات الحالية مستمرة في العمل. لكن الاتجاه تغيّر: فملف [README الخاص بـ Paraglide](https://github.com/opral/paraglide-js) يوصي الآن بـ General Translation لترجمة ملفات الرسائل، وتقترح GT حزم SDK الخاصة بها، [`gt-react` أو `gt-next`](https://github.com/generaltranslation/gt)، إذا أردت إعادة النصوص إلى داخل المكونات.

الخطر هو أن تتراجع صيانة Paraglide خلال الأشهر القادمة. يقول الإعلان إن فريق GT يتولى صيانة المشروع الآن، لكنه لا يذكر أن مبتكره سينضم إلى GT، ولم ينضم أحد من Inlang (الشركة التي تقف خلف Paraglide.js) إلى GT، لأن جميع مطوري Paraglide الأساسيين السابقين تقريبًا انتقلوا بالفعل إلى شركات أخرى.
علاوة على ذلك، لدى GT حزمة SDK خاصة بها تريد الترويج لها، وهي لا تزال بعيدة عن النضج في ديسمبر 2026 (انظر أدناه). لقد وُعد بإصلاح الأخطاء والثغرات الأمنية، لكن خارطة الطريق تشير إلى CLI الترجمة ولوحة التحكم وخدمة الاستدلال لدى GT. وأرقام التنزيل تُظهر ذلك بالفعل: انخفضت التنزيلات الأسبوعية لحزمة [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) على npm من 1.51 مليون (من 7 إلى 13 نوفمبر) إلى 1.32 مليون (من 27 نوفمبر إلى 3 ديسمبر)، أي بنحو 13%. تقع عطلة عيد الشكر في الولايات المتحدة ضمن الفترة الثانية، لذا فإن جزءًا من الانخفاض موسمي.

هذا الدليل لك إذا كنت تفضّل ألا تعتمد على شركة نشاطها التجاري بيع الترجمات. تُنشئ Intlayer ترجماتك مجانًا، على جهازك، باستخدام مفاتيح API الخاصة بك (OpenAI وAnthropic وMistral...) أو نموذج محلي يعمل في Ollama أو LM Studio.

<TOC/>

## ما أجادته Paraglide

تقوم Paraglide بترجمة كل رسالة إلى دالة JavaScript خاصة بها (`m.hero_title()`). ولا تستورد الصفحة سوى الدوال التي تستدعيها، لذا يستطيع المجمّع (bundler) حذف رسائل الصفحات الأخرى. في [اختبار الأداء لـ TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)، لا تسرّب Paraglide أي محتوى من الصفحات الأخرى (0%)، في حين ترسل معظم المكتبات ملف JSON ضخمًا واحدًا لكل لغة.

- [اختبار الأداء لـ TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)

## ما الثمن

كل دالة رسالة تستورد نص جميع اللغات:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

يقوم الزائر الفرنسي بتنزيل النسخ الإنجليزية والإسبانية والألمانية... من كل نص (string) في الصفحة. مع لغتين، نصف ترجماتك حمل ميت. ومع 10 لغات، لا يُعرض أبدًا 90% من المحتوى المترجم المرسل إلى الصفحة. لا تملك Paraglide وضعًا ديناميكيًا لإصلاح ذلك، والتحميل الكسول لدالة واحدة لكل رسالة يعني آلاف الطلبات.

الثمن الثاني هو `getLocale()`. فبدون مزوّد (provider)، يعيد كل استدعاء `m.key()` تحديد اللغة (cookie أو التخزين أو URL). صفحة تحتوي على 200 نص تحدد اللغة 200 مرة في كل عملية رسم.

مزيد من التفاصيل في [هل Intlayer أخف من Paraglide؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/is_intlayer_lighter_than_paraglide.md).

- [هل Intlayer أخف من Paraglide؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/is_intlayer_lighter_than_paraglide.md)

## مصممة لـ Svelte، وأقل ملاءمة لـ React

Paraglide أداة بسيطة: فهي تولّد JavaScript عاديًا داخل قاعدة الشيفرة لديك، لذا تعمل المخرجات نفسها في Svelte أو Vue أو JavaScript الخالص أو React. في قالب Svelte، تُعدّ الصيغة `{m.hero_title()}` أصيلة، وفي اختبار Svelte + Vite يعمل tree shaking لديها بأفضل صورة.

- في React، يمكن اعتبار استدعاء دالة لكل نص (`<>{m.hero_title()}</>`) نمطًا مضادًا (anti-pattern)
- لا يعلم React أن النتيجة تعتمد على اللغة، لذا لا يُعاد رسم أي شيء عند تغييرها. وبشكل افتراضي تعيد `setLocale()` في Paraglide تحميل الصفحة بأكملها.
- يُنفَّذ الاستدعاء من جديد في كل رسم لكل مكوّن، بما في ذلك تحديد اللغة.
- المحتوى الغني (رابط أو `<strong>` داخل جملة) لا يتناسب مع دالة تُرجع نصًا.

تعمل Intlayer أيضًا عبر أطر العمل المختلفة، لكن بتكامل مخصص لكل إطار عمل وإطار عمل فوقي (meta-framework)، مبني وفق طريقة الرسم الخاصة به: React context وServer Components، وrefs في Vue، وstores في Svelte، وsignals في Solid وAngular، إضافة إلى Next.js وNuxt وSvelteKit وTanStack Start وReact Router وAstro وأطر الخوادم مثل Express أو Hono.

## ماذا عن General Translation؟

GT إطار عمل حديث العهد، ونشاطه التجاري هو الترجمة بالذكاء الاصطناعي المقدَّمة من شبكة CDN الخاصة به. لقد فككنا تطبيقًا في بيئة الإنتاج مبنيًا على `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/t3code_i18n_reverse_engineered.md)) ووجدنا:

- بيئة تشغيل بحجم **38 كيلوبايت** بعد ضغط gzip، أي نحو ضعف `react-i18next`؛
- فهرسًا واحدًا لكل لغة للتطبيق بأكمله، بحيث إن **63%** مما يحمّله المستخدم الفرنسي يخص شاشات لم يفتحها؛
- كل نص يُرسل **مرتين**: الأصل الإنجليزي في الشيفرة، والترجمة في الفهرس؛
- تُفهرس النصوص بقيمة hash للنص الإنجليزي، لذا يؤدي إصلاح خطأ مطبعي إلى كسر المفتاح.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/t3code_i18n_reverse_engineered.md)

إذا كنت قد اخترت Paraglide بسبب حجم الحزمة، فإن GT تسير في الاتجاه المعاكس.

## لماذا Intlayer

تستورد Intlayer أيضًا القواميس حيث تُستخدم، فلا يتسرب محتوى الصفحات الأخرى كذلك. ومع `importMode: "dynamic"` فإنها تحمّل أيضًا اللغة الحالية فقط، وهو ما لا تستطيعه Paraglide. يقرأ المزوّد اللغة مرة واحدة في كل رسم بدلًا من مرة لكل نص، ويتيح لك المترجم (compiler) كتابة نص عادي في JSX ثم يستخرجه وقت البناء.

TanStack Start، 10 صفحات، بعد ضغط gzip:

| الإعداد                             | متوسط JS للصفحة | فوق الأساس   | تسرّب اللغات | تسرّب الصفحات الأخرى |
| ---------------------------------- | --------------- | ----------- | ----------- | ------------------ |
| الأساس (بدون i18n)                  | 111.0 KB        | -           | 0.0%        | 0.0%               |
| `paraglide` (أي استراتيجية)        | 125.1 KB        | +14.1 KB    | 49.7%       | 0.0%               |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**    | **+7.6 KB** | **0.0%**    | **0.0%**           |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> البيانات الكاملة: [اختبار الأداء لـ TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)، [اختبار الأداء لـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md).

- [اختبار الأداء لـ TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)
- [اختبار الأداء لـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)

## مقارنة الميزات

| الميزة                             | Intlayer                                                                 | Paraglide JS                                     | General Translation (`gt-react`, `gt-next`)             |
| ---------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------- |
| **الجهة المسؤولة عن الصيانة**      | فريق Intlayer (Apache-2.0)                                               | فريق GT منذ نوفمبر 2026 (MIT)                    | GT، شركة تبيع الترجمة بالذكاء الاصطناعي (SDK بترخيص MIT) |
| **الترجمات قرب المكونات**          | ✅ ملفات محتوى بجوار المكوّن، أو نص عادي مع المترجم                       | ❌ ملف JSON واحد لكل لغة                         | ⚠️ النص المصدر في الشيفرة، والترجمات في فهرس مركزي      |
| **التكامل مع TypeScript**          | ✅ أنواع تُولَّد تلقائيًا                                                    | ✅ دوال رسائل مكتوبة الأنواع                      | ⚠️ لا مفاتيح لتحديد أنواعها (نص مصدر مجزّأ بـ hash)       |
| **اكتشاف الترجمات الناقصة**        | ✅ أخطاء أنواع، وتحذيرات عند البناء، و`npx intlayer test` في CI          | ⚠️ الرجوع إلى اللغة الأساسية                      | ⚠️ الرجوع إلى النص المصدر                               |
| **المحتوى الغني (JSX, Markdown)**  | ✅ دعم مباشر                                                             | ⚠️ نصوص فقط                                      | ✅ JSX داخل `<T>`                                       |
| **صيغ الجمع**                      | ✅ `plural()`, `enu()`                                                   | ✅ المتغيرات (Variants)                          | ✅ `<Plural>`, `<Branch>`                               |
| **التوجيه المترجَم**                | ✅ مدمج، مع مسارات مترجمة (Next.js, Vite)                                | ✅ `urlPatterns` + إعادة كتابة في الموجّه         | ✅ عبر middleware في `gt-next`                          |
| **تقسيم المحتوى حسب الصفحة**       | ✅ لكل قاموس                                                             | ✅ لكل رسالة (يعتمد على المجمّع)                  | ❌ فهرس واحد لكل لغة للتطبيق بأكمله                     |
| **تحميل اللغة الحالية فقط**        | ✅ `importMode: "dynamic"` أو `"fetch"`                                  | ❌ كل اللغات داخل كل رسالة                       | ⚠️ فهرس واحد، إضافة إلى الأصل الإنجليزي في الشيفرة        |
| **تحديد اللغة**                    | ✅ مرة واحدة، من المزوّد                                                  | ⚠️ مع كل استدعاء رسالة                           | ✅ مرة واحدة، من المزوّد                                 |
| **حجم بيئة التشغيل (gzip)**        | ~5 KB                                                                    | 1.8 KB، إضافة إلى بيئة التشغيل المولَّدة في تطبيقك | ~38 KB                                                  |
| **الترجمة بالذكاء الاصطناعي**       | ✅ مجانية، بمفتاح API الخاص بك أو بنموذج محلي (Ollama, LM Studio)        | ⚠️ غير مدمجة، والتوثيق يشير إلى خدمة GT          | ⚠️ خدمة GT المستضافة، مدفوعة                            |
| **المحرر المرئي / CMS**            | ✅ محرر محلي + CMS اختياري                                               | ⚠️ تطبيقات inlang                                | ✅ لوحة تحكم GT (مستضافة)                               |
| **إضافة VS Code**                  | ✅ الانتقال إلى التعريف، والاستخراج، وinlay hints، وإعادة تسمية المفاتيح   | ⚠️ Sherlock (inlang)، عبر إضافة                  | ❌ لم يُعثر على شيء                                      |
| **LSP (Zed, Neovim, محررات أخرى)** | ✅ `@intlayer/lsp`                                                       | ❌ لا                                             | ❌ لا                                                    |
| **أطر العمل**                      | React وNext.js وVue وSvelte وAngular وSolid وAstro وLit والخوادم والمزيد | أي إطار عمل JS                                   | React وNext.js وReact Native وTanStack Start وVue       |

> أحجام بيئة التشغيل مأخوذة من [اختبار الأداء لـ TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md) و[تحليل T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/t3code_i18n_reverse_engineered.md). انظر أيضًا [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) و[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md) و[إعداد مزوّد الذكاء الاصطناعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [اختبار الأداء لـ TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)
- [تحليل T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/t3code_i18n_reverse_engineered.md)
- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [إعداد مزوّد الذكاء الاصطناعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

## مقابلة واجهات API

| Paraglide JS                          | Intlayer                                               |
| ------------------------------------- | ------------------------------------------------------ |
| `project.inlang/settings.json`        | `intlayer.config.ts`                                   |
| `messages/{locale}.json`              | نص عادي في مكوناتك (المترجم) أو `.content.ts`          |
| `m.hero_title()`                      | `Ship faster` في JSX، أو `content.title`               |
| `m.greeting({ name })`                | `Hello {name}` في JSX، أو `content.greeting({ name })` |
| `getLocale()` / `setLocale()`         | `useLocale()` من `react-intlayer`                      |
| `localizeHref()`                      | `getLocalizedUrl()` من `intlayer`                      |
| `paraglideMiddleware` في `server.ts`  | مدمج في إضافة Vite `intlayer()`                        |
| `rewrite` في الموجّه (`deLocalizeUrl`) | مقطع المسار `{-$locale}`                               |
| `urlPatterns` (مسارات مترجمة)         | `routing.rewrite` في `intlayer.config.ts`              |
| `paraglideVitePlugin`                 | `intlayer()` من `vite-intlayer`                        |

## الهجرة خطوة بخطوة

تستخدم الأمثلة أدناه TanStack Start مع React. وتنطبق الخطوات نفسها على Next.js أو Svelte أو Vue أو Astro مع حزمة Intlayer المناسبة.

<Steps>
<Step number={1} title="ثبّت Intlayer">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

يكتشف الأمر إطار العمل لديك، ويثبّت `intlayer` و`react-intlayer` و`vite-intlayer`، وينشئ `intlayer.config.ts`. اختر **Compiler** عند سؤالك.

</Step>
<Step number={2} title="انقل لغاتك وفعّل المترجم">

انسخ اللغات من `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="استبدل إضافة Vite وأزل middleware الخاص بـ Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

تتضمن إضافة `intlayer()` اكتشاف اللغة وإعادة التوجيه اللذين كان يقوم بهما `paraglideMiddleware`، لذا يمكنك حذف `src/server.ts` (أو استدعاء middleware فيه) وكتلة `rewrite` في `src/router.tsx`.

</Step>
<Step number={4} title="انقل مساراتك تحت {-$locale}">

تزيل Paraglide بادئة اللغة عبر إعادة كتابة في الموجّه. أما Intlayer فتستخدم مقطع مسار اختياريًا، بحيث يظل TanStack Router على علم باللغة وتستمر الروابط المكتوبة الأنواع في العمل:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

يحتوي [دليل TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack.md) على ملف `route.tsx` الكامل، والتخطيط الجذري، والرابط المترجم، ومبدّل اللغة.

- [دليل TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="أعد النصوص إلى داخل مكوناتك">

استبدل كل استدعاء `m.key()` بالنص الإنجليزي الذي يُرجعه:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

لم يعد المكوّن يستورد الرسائل أو يشير إلى المفاتيح. وفي قاعدة شيفرة كبيرة، أعطِ هذا الأمر (prompt) لوكيل البرمجة لديك:

```text
أزل Paraglide JS من هذا المشروع. استبدل كل استدعاء لدالة رسالة من
"paraglide/messages" (m.key() أو m.key({ ... })) بالنص الإنجليزي من
messages/en.json. اكتبه مباشرة في JSX، أو كنص حرفي (string literal) في
السمات. حوّل العناصر النائبة {param} إلى تعبيرات JSX ({param}) أو
template literals. أزل عمليات الاستيراد التي لم تعد مستخدمة.
لا تلمس ملفات messages/*.json بعد.
```

</Step>
<Step number={6} title="دع المترجم يستخرج المحتوى">

شغّل خادم التطوير أو عملية البناء. يكتشف المترجم النصوص الموجهة للمستخدم في مكوناتك (نص JSX و`title` و`placeholder` و`alt` و`aria-label`...)، ويكتب ملف محتوى بجوار كل مكوّن، ويستبدل النص باستدعاء `useIntlayer()` في ناتج البناء. وتبقى ملفاتك المصدرية كما كتبتها.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

لاستثناء نص من الاستخراج (أسماء العلامات التجارية أو المعرّفات) استخدم التعليق `intlayer-ignore-next-line`. انظر [توثيق المترجم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md).

- [توثيق المترجم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Step>
<Step number={7} title="استعد ترجماتك الحالية">

لا تحتوي الملفات المستخرجة في هذه المرحلة إلا على الإنجليزية. فترجماتك الفرنسية والإسبانية... لا تزال في `messages/*.json`. انسخها قبل حذف أي شيء:

```text
لكل ملف *.content.json أنشأه مترجم Intlayer، ابحث عن القيمة الإنجليزية
في messages/en.json، وخذ المفتاح المطابق من messages/{locale}.json،
وأضفه تحت "translation" لكل لغة.
حوّل العناصر النائبة {param} إلى {{param}}.
```

ثم تحقق من عدم وجود نقص، وترجم الباقي بمفتاح API الخاص بك أو بنموذج محلي:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="أزل Paraglide">

احذف `project.inlang/` و`messages/` و`src/paraglide/` والتبعية `@inlang/paraglide-js`. ثم افتح أداة عرض الحزمة: يجب أن تحمل كل صفحة الآن محتواها الخاص فقط، وبلغة واحدة.

</Step>
</Steps>

## هل تفضّل ملفات محتوى صريحة؟

المترجم اختياري. إذا كنت تفضّل إبقاء المحتوى في ملفات تكتبها بنفسك، فصرّح عنه بجوار المكوّن:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      ar: "انشر تطبيقك بكل اللغات",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        ar: "مرحبًا {{name}}، أهلًا بعودتك",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

لتحويل المكونات الحالية إلى ملفات محتوى دفعة واحدة، شغّل `npx intlayer extract`. اقرأ [المترجم مقابل التدوين التصريحي للتدويل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md) للاختيار بين الأسلوبين.

- [المترجم مقابل التدوين التصريحي للتدويل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل ما زالت Paraglide JS تحت الصيانة؟">

نعم. تقول General Translation إن Paraglide ستبقى مجانية ومرخّصة بموجب MIT، وإنها ستواصل إصلاح الأخطاء والثغرات الأمنية. أما العمل الجديد فيتجه نحو CLI الترجمة ولوحة التحكم وخدمة الاستدلال لدى GT.

</Question>

<Question title="هل يمكنني الإبقاء على ملفات messages/*.json بدلًا من ترحيلها؟">

جزئيًا. تقرأ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "icu"` ملفات `messages/{locale}.json` كقواميس Intlayer، وتعمل رسائل `{param}` البسيطة كما هي. متغيرات الجمع في Paraglide لها شكل مختلف ويجب إعادة كتابتها باستخدام [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md). كما ستحتفظ بقاموس واحد كبير، فتفقد التقسيم حسب الصفحة.

- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)

</Question>

<Question title="هل ستتغير عناوين URL المترجمة لديّ؟">

لا، طالما أبقيت على وضع التوجيه نفسه. يعطي `prefix-no-default` المسارين `/about` و`/fr/about`، مثل الأنماط الافتراضية لاستراتيجية `url` في Paraglide. وتُعرَّف المسارات المترجمة (`/fr/a-propos`) في `routing.rewrite`، انظر [إعادة كتابة URL المخصصة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_url_rewrites.md).

- [إعادة كتابة URL المخصصة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_url_rewrites.md)

</Question>

<Question title="هل يمكنني الهجرة صفحة بصفحة؟">

نعم. لا تتشارك Paraglide وIntlayer أي شيء أثناء التشغيل، لذا يمكن أن تعملا جنبًا إلى جنب أثناء نقل المكونات. أزل Paraglide بمجرد اختفاء آخر استيراد لـ `m.`.

</Question>

</FAQ>

## قراءات إضافية

- [هل Intlayer أخف من Paraglide؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/is_intlayer_lighter_than_paraglide.md)
- [التدويل في TanStack Start مع Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_tanstack-start_paraglide.md)
- [الهندسة العكسية لنظام i18n في T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/t3code_i18n_reverse_engineered.md)
- [مترجم Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [تحسين الحزمة و`importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
