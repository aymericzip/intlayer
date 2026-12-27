---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "الانتقال من next-i18next إلى Intlayer"
description: "انقل تطبيق Next.js من next-i18next إلى Intlayer خطوة بخطوة، بدءًا بمحوّل @intlayer/next-i18next حتى لا يتعطل شيء."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - ترحيل
  - التدويل
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: بدء السجل
author: aymericzip
---

# الترحيل من next-i18next إلى Intlayer

## لماذا الترحيل من next-i18next إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الـ Bundle">

حمّل فقط المحتوى الذي تحتاجه كل صفحة، وليس ملفات JSON كاملة. في بناء Next.js ثابت، تزن مكتبة `next-intlayer` **5.2 KiB** بعد gzip، مقابل 21.3 KiB لـ `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)).

![حجم المكتبات بعد gzip في بناء Next.js ثابت: next-intlayer ‏5.2 KiB، وlingui ‏12.2، وnext-intl ‏13.2، وnext-i18next ‏21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="سهولة الصيانة">

المحتوى المحدد النطاق **يسهّل الصيانة** في التطبيقات الكبيرة: انسخ مجلد ميزة أو احذفه دون مراجعة قاعدة المحتوى بأكملها. كما أن Intlayer **مكتوب الأنواع بالكامل** للحفاظ على دقة محتواك.

يتمتع Intlayer أيضاً بـ **أنشط تطوير** في منظومة i18n: إصلاحات سريعة، ومحوّلات أطر عمل جديدة بانتظام، وواجهة برمجية أساسية تُحسَّن بناءً على ملاحظات الإنتاج.

</Accordion>
<Accordion header="وكيل AI">

تجاور المحتوى مع المكونات **يقلل السياق** الذي تحتاجه نماذج LLM. كما أن **CLI** لاختبار الترجمات المفقودة، و**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)** و**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)** و**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)** تحسّن تجربة المطور مع وكلاء الذكاء الاصطناعي.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="الأتمتة وتكامل CI/CD">

استخدم الأتمتة للترجمة في خط أنابيب CI/CD الخاص بك باستخدام LLM من اختيارك بتكلفة موفر AI الخاص بك. يوفر Intlayer أيضًا **مترجم** لأتمتة استخراج المحتوى، وكذلك [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) لمساعدتك في **الترجمة في الخلفية**.

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء">

ربط ملفات JSON ضخمة بمكونات قد يؤدي إلى مشاكل الأداء والتفاعل. يحسّن Intlayer تحميل المحتوى الخاص بك في وقت البناء.

</Accordion>
<Accordion header="التوسع مع غير المطورين">

**[المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) ذاتي الاستضافة** و**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)** يتيحان للمترجمين وكتّاب المحتوى وأعضاء الفريق إدارة المحتوى متعدد اللغات في **الوقت الفعلي**. يمكن تخزين المحتوى محلياً أو عن بُعد أو كليهما.

- [محرر بصري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## استراتيجيات الترحيل

نظراً لأن `next-i18next` يلتف حول `react-i18next` و `i18next` تحت الغطاء، هناك استراتيجيتان متكاملتان للترحيل إلى Intlayer:

1. **محول التوافق (موصى به للتطبيقات الموجودة)**: قم بتثبيت `@intlayer/next-i18next` و `@intlayer/react-i18next` و `@intlayer/i18next`. تعرض هذه الحزم **نفس API تماماً** كنظيراتها لكن توكل جميع أعمال الترجمة إلى Intlayer تحت الغطاء. تحتفظ باستدعاءات `useTranslation` و `appWithTranslation` و `serverSideTranslations` الموجودة والتوجيه Pages من Next.js دون تغيير - التغيير الوحيد هو التهيئة.

2. **الترحيل الكامل**: استبدل تدريجياً APIs من `next-i18next` بـ hooks Intlayer الأصلية (`useIntlayer`) وضع المحتوى في ملفات `.content.ts` بجانب مكوناتك.

يغطي هذا الدليل **الاستراتيجية 1** أولاً (محول التوافق drop-in)، ثم يمر عبر الترحيل الكامل الاختياري.

## جدول المحتويات

<TOC/>

## الترحيل السريع

الخطوات التالية هي الحد الأدنى المطلوب للحصول على تطبيق Next.js Pages Router الموجود يعمل على Intlayer دون تغييرات الكود في الصفحات والمكونات.

<Steps>
<Step number={1} title="إعداد سريع باستخدام `intlayer init`">

شغّل الأمر `init` في جذر مشروعك:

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

يكتشف الأمر `next-i18next` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّلات `@intlayer/next-i18next` و`@intlayer/react-i18next` و`@intlayer/i18next`
- ينقل `next-i18next` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يغلّف `next.config.ts` بإضافة المحول
- لا يغيّر مساراتك ولا الـ providers ولا الـ layouts

مع `--interactive`، يمكنك أيضًا إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة لإنهاء الترحيل السريع.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

قم بتثبيت حزم Intlayer الأساسية ومحولات التوافق:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> أبقِ `next-i18next` و `react-i18next` و `i18next` مثبتة: تعلنها المحولات كـ peer dependencies وتستخدم أنواعها (يكفي `devDependencies`).

</Step>
<Step number={3} title="تكوين Intlayer">

ينشئ الأمر `intlayer init` ملف `intlayer.config.ts` أوليًا. حدّثه ليطابق لغاتك الحالية ووجّه قاعدة محتوى إلى ملفات رسائل `next-i18next` (عادةً في `public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // أضف جميع المناطق الموجودة لديك هنا
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // يطابق بناء جملة العنصر النائب من i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> يربط **`content`** لغةً وnamespace (`key`) بمسار ملف JSON الخاص بهما انطلاقًا من جذر المشروع. يراقب Intlayer هذه الملفات أثناء التطوير. يضمن الخيار `format: 'i18next'` تحليل العناصر النائبة لـ `next-i18next` بشكل صحيح.

</Step>
<Step number={4} title="تحديث إعداد Next.js">

لف إعداد `next.config.ts` (أو `.js`) الموجود مع `createNextI18nPlugin` من `@intlayer/next-i18next/plugin`. يقوم هذا الغلاف بدمج `withIntlayer` **و** حقن بدائل `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`، بحيث تتم إعادة توجيه استدعاءات `import { useTranslation } from 'next-i18next'` الموجودة بشفافية في وقت البناء. لا توجد حاجة لتغييرات ملفات المصدر.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: أبقِ كتلة i18n المدمجة التي توجّه اللغات
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **أبقِ `next-i18next.config.js` ما دام `next.config.ts` يستورد كتلة `i18n` منه**: يوجّه Pages Router اللغات بها، ويقرأ الـ plugin من الملف `defaultNS` و `fallbackNS` و `keySeparator` و `nsSeparator` و `interpolation.escapeValue`. تحميل القواميس لا يحتاج إلى إعداد: يجمّع Intlayer جميع القواميس في **وقت البناء**.
>
> تفضل `withIntlayer` البسيط من `next-intlayer/server`؟ يجمّع قواامسك لكن **لا** يضيف بدائل `next-i18next` / `react-i18next` / `i18next` - ستضطر بعد ذلك إلى إعادة تسمية الاستيرادات إلى `@intlayer/*` يدويًا (انظر الخطوة 5).

</Step>

</Steps>

هذا كل ما هو مطلوب للترحيل السريع. تطبيق Next.js الخاص بك يعمل الآن على Intlayer مع الحفاظ على كل استدعاء `useTranslation` و `serverSideTranslations` و `appWithTranslation` سليم.

> **مفاتيح ترجمة مكتوبة الأنواع.** بعد تجميع قواميسك، استورد `useTranslation` من `@intlayer/next-i18next` ونسخة i18next الخاصة بك (من أجل `getFixedT`) من `@intlayer/i18next` (انظر الخطوة 5) لتُستمد أنواعها من محتواك: تكمل بيئة التطوير المفاتيح تلقائياً، وتظهر المسارات غير الصالحة كأخطاء TypeScript وقت البناء. أما عمليات الاستيراد من `next-i18next` / `react-i18next` / `i18next` التي لم تُغيَّر فتحتفظ بأنواع المكتبة الأصلية. لا حاجة إلى أي إعداد آخر.
>
> ```tsx
> // Pages Router - 'about' هو مفتاح قاموس مسجل
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ مكتمل
> t("does.not.exist"); // ✗ خطأ TypeScript
>
> // getStaticProps / getServerSideProps (مثيل i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ مكتوب
> ```

## الترحيل الكامل

الخطوات أدناه اختيارية ويمكن القيام بها بشكل تدريجي. تفتح مجموعة ميزات Intlayer الكاملة: محرر بصري، CMS، ملفات محتوى مكتوبة، ترجمة مدعومة بـ AI، والمزيد.

<Steps>
<Step number={5} title="إعادة تسمية الاستيراد الصريح (اختياري)" isOptional={true}>

يتعامل مكون Intlayer بالفعل مع البدائل على مستوى bundler. إذا كنت تفضل جعل التبعية صريحة في ملفات المصدر، يمكنك إعادة تسمية الاستيرادات يدويًا:

| قبل                                                                            | بعد                                                               |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

هذه **بدائل drop-in** - لا تغييرات على توقيعات الاستدعاء أو الحجج أو أنواع الإرجاع مطلوب.

</Step>
<Step number={6} title="تفعيل أتمتة الترجمة المدعومة بـ AI" isOptional={true}>

بمجرد توصيل Intlayer، استخدم CLI الخاص به لملء الترجمات المفقودة تلقائياً:

```bash packageManager="npm"
# اختبر الترجمات المفقودة (أضف إلى CI)
npx intlayer test

# ملء الترجمات المفقودة بـ AI
npx intlayer fill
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

أضف التكوين AI إلى `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> راجع [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لجميع الخيارات المتاحة.

- [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

</Step>

</Steps>

## ما يمكنك حذفه بعد الترحيل

بمجرد وضع محول التوافق، يمكن إزالة الكود النموذجي التالي من `next-i18next`:

| الملف / النمط                            | لماذا لا يكون مطلوباً بعد الآن                                                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                 | ينتقل تحميل القواميس إلى `intlayer.config.ts`. أبقِ الملف من أجل كتلة التوجيه `i18n` أو خيارات وقت التشغيل مثل `fallbackNS`. |
| `next-i18next` من `package.json`         | انقلها إلى `devDependencies`: يحل `@intlayer/next-i18next` محلها في الحزمة، لكنه ما زال يعلنها كـ peer dependency.          |
| حزم اللغة JSON (`public/locales/*.json`) | تحتاج إلى حزم JSON فقط ما دامت قاعدة المحتوى تقرأها. بعد الترحيل إلى ملفات `.content.ts`، يمكنك حذف مجلد JSON.              |

وأبعد من ذلك، **يكتشف Intlayer كل ملفات `.content.ts` و `.content.json`** في قاعدة شيفرتك (في أي مكان في المشروع، باستثناء `node_modules` ومخرجات البناء). ضع `my-component.content.ts` بجوار `MyComponent.tsx` وسيُلتقط وقت البناء: دون إعداد أو استيراد أو تسجيل أو فهرس مركزي.

## تكوين TypeScript

يستخدم Intlayer تعديل module لتوفير intellisense TypeScript الكامل لمفاتيح الترجمة. تأكد من أن `tsconfig.json` يتضمن الأنواع التي يتم إنشاؤها تلقائياً:

```json5 fileName="tsconfig.json"
{
  // ... تكويناتك TypeScript الموجودة
  "include": [
    // ... تكويناتك TypeScript الموجودة
    ".intlayer/**/*.ts", // قم بتضمين الأنواع التي تم إنشاؤها تلقائياً
  ],
}
```

## تكوين Git

أضف مجلد Intlayer المُنتج إلى `.gitignore`:

```plaintext fileName=".gitignore"
# تجاهل الملفات التي يتم إنشاؤها بواسطة Intlayer
.intlayer
```

## الأسئلة الشائعة

<FAQ>

<Question title="هل يمكنني الترحيل من next-i18next دون الانتقال إلى App Router؟">

نعم. أبقِ Pages Router و`getStaticProps` و`appWithTranslation`، وغلّف `next.config.ts` بـ `createNextI18nPlugin()`. تبقى عناوين لغاتك كما هي لأن كتلة `i18n` المدمجة في Next.js ما زالت توجهها. أما الترحيل إلى App Router فمشروع منفصل يمكنك التخطيط له لاحقًا.

</Question>

<Question title="هل ما زلت بحاجة إلى serverSideTranslations بعد الترحيل من next-i18next؟">

يمكنك ترك الاستدعاءات في مكانها. لم تعد نسخة المحوّل تحمّل ملفات JSON: فهي تعيد شكل الخصائص الذي يتوقعه `appWithTranslation`، وتطبق تجاوز الإعدادات إذا مررته. وفي التطوير تسجّل أن الاستدعاء لا فائدة منه مع Intlayer. ولا تحتاج الصفحات الجديدة إليه للحصول على قواميسها.

</Question>

<Question title="هل ما زال next-i18next.config.js يعمل بعد الترحيل إلى Intlayer؟">

جزئيًا. يقرأ الـ plugin منه `defaultNS` و`fallbackNS` و`keySeparator` و`nsSeparator` و`interpolation.escapeValue`، وما زال Pages Router يستخدم كتلة `i18n` فيه. ينتقل تحميل الرسائل إلى `intlayer.config.ts`، فصرّح هناك باللغات نفسها ووجّه قاعدة محتوى إلى `public/locales`.

</Question>

</FAQ>

## اذهب إلى ما هو أبعد

- [محرر Intlayer البصري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [ملحق Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [Intlayer مع Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_page_router.md)
