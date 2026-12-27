---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "الانتقال من react-i18next إلى Intlayer"
description: "انقل تطبيق React أو Next.js من react-i18next إلى Intlayer خطوة بخطوة، بدءًا بمحوّلات التوافق حتى لا يتعطل شيء."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: بدء السجل
author: aymericzip
---

# الترحيل من react-i18next / i18next إلى Intlayer

## لماذا الترحيل من react-i18next / i18next إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الـ Bundle">

حمّل فقط المحتوى الذي تحتاجه كل صفحة، وليس ملفات JSON كاملة. في بناء TanStack Start (React) ثابت، تزن مكتبة `react-intlayer` **4.8 KiB** بعد gzip، مقابل 20.0 KiB لـ `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)).

![حجم المكتبة على TanStack Start (React) بضغط gzip: ‏4.8 KiB لـ react-intlayer، و3.7 لـ lingui، و13.0 لـ use-intl، و20.0 لـ react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

هناك استراتيجيتان متكاملتان للترحيل من `react-i18next` / `i18next` إلى Intlayer:

1. **محول التوافق (موصى به للتطبيقات الموجودة)**: قم بتثبيت `@intlayer/react-i18next` (لمكونات React) و/أو `@intlayer/i18next` (لمثيل `i18n` الأساسي). تعرض هذه الحزم **نفس API تماماً** كـ `react-i18next` / `i18next` لكنها توكل جميع أعمال الترجمة إلى Intlayer تحت الغطاء. تحتفظ باستدعاءات `useTranslation` و `Trans` و `withTranslation` و `i18next.t()` الموجودة - التغيير الوحيد هو مسار الاستيراد.

2. **الترحيل الكامل**: استبدل تدريجياً APIs من `react-i18next` بـ hooks Intlayer الأصلية (`useIntlayer`, `IntlayerProvider`) و ضع المحتوى في ملفات `.content.ts` بجانب مكوناتك.

يغطي هذا الدليل **الاستراتيجية 1** أولاً (محول التوافق drop-in)، ثم يمر عبر الترحيل الكامل الاختياري.

## جدول المحتويات

<TOC/>

## الترحيل السريع

الخطوات التالية هي الحد الأدنى المطلوب للحصول على تطبيق `react-i18next` الموجود يعمل على Intlayer دون تغييرات الكود.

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

يكتشف الأمر `react-i18next` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّلي `@intlayer/react-i18next` و`@intlayer/i18next`
- ينقل `react-i18next` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يضيف إضافة المحول إلى `vite.config.ts` أو `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> أبقِ `react-i18next` و `i18next` مثبتتين: تعلنهما المحولات كـ peer dependencies وتستخدم أنواعهما (يكفي `devDependencies`).

</Step>
<Step number={3} title="تكوين Intlayer">

ينشئ الأمر `intlayer init` ملف `intlayer.config.ts` أوليًا. حدّثه ليطابق لغاتك الحالية ووجّه قاعدة محتوى إلى ملفات رسائلك:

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
      // يطابق بناء جملة العنصر النائب من react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> يربط **`content`** لغةً بمسار ملف JSON الخاص بها انطلاقًا من جذر المشروع. يراقب Intlayer هذه الملفات أثناء التطوير. يضمن الخيار `format: 'i18next'` تحليل العناصر النائبة مثل `{{name}}` بشكل صحيح.

</Step>
<Step number={4} title="إضافة مكون Intlayer إلى Bundler الخاص بك">

لف إعداد bundler الموجود لديك بمكون التوافق. يقوم بدمج مكون Intlayer الأساسي، ويربط مراقبة المحتوى، و - بشكل حاسم - **يحقن بدائل module** بحيث تتم إعادة توجيه استدعاءات `import … from 'react-i18next'` (و `'i18next'`) الموجودة بشفافية إلى `@intlayer/react-i18next` / `@intlayer/i18next` في وقت البناء. لا توجد حاجة لتغييرات ملفات المصدر.

**لـ Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` يلتف مكون `intlayer()` من `vite-intlayer` ويضيف بدائل `react-i18next` / `i18next`. استخدام مكون `intlayer()` البسيط من `vite-intlayer` يجمّع القواميس لكن **لا** يضيف تلك البدائل - ستقوم بعد ذلك بإعادة تسمية الاستيرادات إلى `@intlayer/*` يدويًا (انظر الخطوة 5).

**لـ Next.js:**

إذا كنت تستخدم `next-i18next` (تكامل Pages Router)، قم بتثبيت `@intlayer/next-i18next` و `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

ثم أضف مكون التوافق إلى `next.config.ts` (يحقن بدائل `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* الخيارات الخاصة بك */};

export default withIntlayer(nextConfig);
```

> **لا تحتاج أكثر إلى `i18next.init()` أو bootstrap موفر يدوي.** يجمّع Intlayer جميع القواامس في **وقت البناء**، لذا لا توجد خطوة تحميل وقت التشغيل. يتعامل موفر المستعار مع التهيئة لك.

</Step>

</Steps>

هذا كل ما هو مطلوب للترحيل السريع. تطبيقك يعمل الآن على Intlayer مع الحفاظ على كل استيراد واجهة برمجية من `react-i18next`.

> **مفاتيح ترجمة مكتوبة الأنواع.** بعد تجميع قواميسك، استورد `useTranslation` من `@intlayer/react-i18next` ونسخة i18next الخاصة بك (من أجل `getFixedT`) من `@intlayer/i18next` (انظر الخطوة 5) لتُستمد أنواعها من محتواك: تكمل بيئة التطوير المفاتيح تلقائياً، وتظهر المسارات غير الصالحة كأخطاء TypeScript وقت البناء. أما عمليات الاستيراد من `react-i18next` / `i18next` التي لم تُغيَّر فتحتفظ بأنواع المكتبة الأصلية. لا حاجة إلى أي إعداد آخر.
>
> ```tsx
> // 'about' هو مفتاح قاموس مسجل → t() يقبل فقط نقاط منقوطة صحيحة
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ مكتمل
> t("does.not.exist"); // ✗ خطأ TypeScript
>
> // من جانب الخادم (مثيل i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ مكتوب
> ```

## الترحيل الكامل

الخطوات أدناه اختيارية ويمكن القيام بها بشكل تدريجي. تفتح مجموعة ميزات Intlayer الكاملة: محرر بصري، CMS، ملفات محتوى مكتوبة، ترجمة مدعومة بـ AI، والمزيد.

<Steps>
<Step number={5} title="إعادة تسمية الاستيراد الصريح (اختياري)" isOptional={true}>

تتعامل مكونات Intlayer بالفعل مع البدائل على مستوى bundler. إذا كنت تفضل جعل التبعية صريحة في ملفات المصدر، يمكنك إعادة تسمية الاستيرادات يدويًا:

| قبل                                                | بعد                                                          |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

لـ Next.js (`next-i18next`):

| قبل                                                                            | بعد                                                               |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

بمجرد وضع محولات التوافق، يمكن إزالة الكود النموذجي التالي من `react-i18next` / `i18next`:

| الملف / النمط                          | لماذا لا يكون مطلوباً بعد الآن                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| استدعاءات `i18next.init()`             | يقوم موفر Intlayer بتهيئة كل شيء تلقائياً؛ لا توجد خطوة تحميل وقت التشغيل.                                       |
| `I18nextProvider` / `initReactI18next` | يتعامل مكون Intlayer مع الحقن والـ bootstrap تحت الغطاء.                                                       |
| حزم اللغة JSON (`locales/*.json`)      | تحتاج إلى حزم JSON فقط ما دامت قاعدة المحتوى تقرأها. بعد الترحيل إلى ملفات `.content.ts`، يمكنك حذف مجلد JSON. |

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

<Question title="كيف أحمّل الترجمات بشكل كسول بعد الترحيل من react-i18next؟">

لم تعد بحاجة إلى `i18next-http-backend`، و`loadNamespaces()` لا تفعل شيئًا في المحوّل. يقسّم Intlayer المحتوى حسب القاموس في وقت البناء. لتحميل كل لغة عند الطلب، اضبط `dictionary.importMode` على `'dynamic'` في `intlayer.config.ts`. يعتمد الوضع الديناميكي على Suspense، فأبقِ حدًا من `<Suspense>` حول المكونات المترجمة.

</Question>

<Question title="هل يمكنني استخدام useIntlayer وuseTranslation الخاص بـ react-i18next في التطبيق نفسه؟">

نعم. بعد تركيب المحوّل، يقرأ كلا الـ hookين من قواميس Intlayer، لذا يمكنك الترحيل مكوّنًا تلو الآخر. تحتفظ المكونات الحالية بـ `useTranslation`، بينما تصرّح المكونات الجديدة بملف `.content.ts` وتستدعي `useIntlayer` من `react-intlayer`. عندما تنقل فضاء أسماء، احذف إدخالاته من JSON حتى يصرّح بكل مفتاح مصدر واحد.

</Question>

<Question title="هل ستستبدل الترجمة بالذكاء الاصطناعي ملفات JSON الحالية الخاصة بـ react-i18next؟">

يعمل `intlayer fill` في وضع `complete` افتراضيًا: يضيف ما ينقص ويترك الترجمات الموجودة كما هي. يكتب في ملفات JSON لديك ويحافظ على ترتيب المفاتيح والتداخل والمسافات البادئة. أما `--mode review` فيعيد مراجعة المفاتيح الموجودة أيضًا. راجع [أمر `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md).

</Question>

</FAQ>

## اذهب إلى ما هو أبعد

- [محرر Intlayer البصري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [ملحق Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [Intlayer مع React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)
- [Intlayer مع Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
