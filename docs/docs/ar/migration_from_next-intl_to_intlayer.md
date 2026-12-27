---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "الانتقال من next-intl إلى Intlayer"
description: "انقل تطبيق Next.js من next-intl إلى Intlayer خطوة بخطوة، بدءًا بمحوّل @intlayer/next-intl حتى لا يتعطل شيء."
keywords:
  - next-intl
  - intlayer
  - ترحيل
  - التدويل
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: بدء السجل
author: aymericzip
---

# الترحيل من next-intl إلى Intlayer

## لماذا الترحيل من next-intl إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الـ Bundle">

حمّل فقط المحتوى الذي تحتاجه كل صفحة، وليس ملفات JSON كاملة. في بناء Next.js ثابت، تزن مكتبة `next-intlayer` **5.2 KiB** بعد gzip، مقابل 13.2 KiB لـ `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)).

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

## استراتيجية الترحيل

للتطبيقات القائمة، استخدم **محوّل التوافق**. يوفر `@intlayer/next-intl` **نفس واجهة API تماماً** التي يوفرها `next-intl`، ويتولى Intlayer عمل الترجمة في الخلفية.

احتفظ بـ `useTranslations` و `getTranslations` و `NextIntlClientProvider` والباقي: **يتغير مسار الاستيراد فقط**، لا توقيعات الاستدعاء ولا props ولا بنية المكونات.

لاحقاً، يمكنك نقل الملفات واحداً تلو الآخر إلى تنسيق `.content.ts` الأغنى للحصول على المحرر المرئي وIntlayer Studio ومحتوى لكل مكون. هذه خطوة اختيارية.

## جدول المحتويات

<TOC/>

## الترحيل السريع

الخطوات التالية هي الحد الأدنى المطلوب للحصول على تطبيق `next-intl` الموجود يعمل على Intlayer دون تغييرات الكود.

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

يكتشف الأمر `next-intl` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّل `@intlayer/next-intl`
- ينقل `next-intl` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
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

قم بتثبيت حزم Intlayer الأساسية ومحول التوافق `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> أبقِ `next-intl` مثبتاً: يعلنه المحوّل كـ peer dependency ويستخدم أنواعه (تكفي `devDependencies`). يتولى المحوّل أيضاً **توجيه URL** (`createNavigation` و `createMiddleware` و `Link` و `redirect` و `usePathname` و `useRouter`).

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
      // يطابق بناء جملة العنصر النائب من next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> يربط **`content`** كل لغة بملف JSON الخاص بها انطلاقاً من جذر المشروع. يراقب Intlayer هذه الملفات أثناء التطوير. يحلل `format: 'next-intl'` عناصر ICU النائبة مثل `{name}` و `{count, plural, one {# item} other {# items}}`.

> للحصول على قائمة كاملة بخيارات التكوين، راجع [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Step>
<Step number={4} title="إضافة مكون Intlayer إلى Next.js">

لف إعداد Next.js الموجود لديك مع `createNextIntlPlugin` من `@intlayer/next-intl/plugin`. يقوم هذا الغلاف بدمج `withIntlayer` **و** تسجيل بدائل `next-intl` → `@intlayer/next-intl` لك:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* خيارات التكوين الموجودة */};

export default withIntlayer(nextConfig);
```

> يغلّف `createNextIntlPlugin()` الدالة `withIntlayer`: يكتشف **Webpack** أو **Turbopack**، ويراقب المحتوى، ويجمّع القواميس، و**يحقن أسماء مستعارة** توجّه أثناء البناء استدعاءات `import … from 'next-intl'`، بما فيها `/server` و `/routing` و `/navigation` و `/middleware`، إلى `@intlayer/next-intl`. لا حاجة لتغيير الشيفرة المصدرية.
>
> مع `withIntlayer` العادي من `next-intlayer/server` تُجمَّع القواميس لكن الأسماء المستعارة لـ `next-intl` **لا** تُضاف: أعد تسمية الاستيرادات بنفسك (الخطوة 5).

> **لم تعد بحاجة إلى `getRequestConfig` أو `loadMessages`.** يجمّع Intlayer كل القواميس في **وقت البناء**، لذا يمكنك حذف `src/i18n.ts` الذي كان يحمّل حزم JSON مع كل طلب (أبقِ أجزاء التوجيه فقط إذا كنت لا تزال تستخدم `createNavigation`).

</Step>

</Steps>

هذا كل ما هو مطلوب للترحيل السريع. تطبيقك يعمل الآن على Intlayer مع الحفاظ على كل استيراد واجهة برمجية من `next-intl`.

> **مفاتيح ترجمة مكتوبة الأنواع.** بعد تجميع قواميسك، استورد `useTranslations` من `@intlayer/next-intl` و`getTranslations` من `@intlayer/next-intl/server` (انظر الخطوة 5) لتُستمد أنواعها من محتواك: تكمل بيئة التطوير المفاتيح تلقائياً، وتظهر المسارات غير الصالحة كأخطاء TypeScript وقت البناء. أما عمليات الاستيراد من `next-intl` التي لم تُغيَّر فتحتفظ بأنواع المكتبة الأصلية. لا حاجة إلى أي إعداد آخر.
>
> ```tsx
> // مكون العميل - 'about' هو مفتاح قاموس مسجل
> const t = useTranslations("about");
> t("counter.label"); // ✓ مكتمل
> t("does.not.exist"); // ✗ خطأ TypeScript
>
> // مكون الخادم
> const t = await getTranslations("about");
> t("counter.label"); // ✓ مكتوب
> ```

## الترحيل الكامل

الخطوات أدناه اختيارية ويمكن القيام بها بشكل تدريجي. تفتح مجموعة ميزات Intlayer الكاملة: محرر بصري، CMS، ملفات محتوى مكتوبة، ترجمة مدعومة بـ AI، والمزيد.

<Steps>
<Step number={5} title="إعادة تسمية الاستيراد الصريح (اختياري)" isOptional={true}>

ينشئ `createNextIntlPlugin()` بالفعل الاسم المستعار `next-intl` → `@intlayer/next-intl` في أداة التحزيم. لجعل الاعتماد صريحاً في ملفاتك المصدرية (واستخدام إضافة `withIntlayer` العادية)، أعد تسمية الاستيرادات:

| قبل                                                   | بعد                                                             |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> لاستيرادات التوجيه نسخ في المحوّل أيضاً، فأعد تسميتها بالطريقة نفسها. يقرأ `createMiddleware` اللغات من `intlayer.config.ts` ويتجاهل وسيطه:
>
> ```ts
> // نسخ المحوّل من استيرادات التوجيه في next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> يدمج `defineRouting` من `@intlayer/next-intl/routing` إعدادات اللغات من ملف `intlayer.config.ts` تلقائياً.

</Step>
<Step number={6} title="تفعيل أتمتة الترجمة المدعومة بـ AI" isOptional={true}>

بمجرد توصيل Intlayer، يمكنك استخدام CLI الخاص به لملء الترجمات المفقودة تلقائياً باستخدام LLM من اختيارك:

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

أضف `OPENAI_API_KEY` (أو مفتاح موفر مفضل) إلى ملف `.env` الخاص بك، ثم قم بتوسيع `intlayer.config.ts`:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

بمجرد وضع `@intlayer/next-intl`، يمكن إزالة الكود النموذجي التالي من `next-intl`:

| الملف / النمط                                         | لماذا لا يكون مطلوباً بعد الآن                                                                                                              |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` → تصدير `getRequestConfig`              | يجمّع Intlayer القواامس في وقت البناء؛ لا توجد رسالة تحميل لكل طلب. احتفظ بالملف فقط إذا كنت تصدّر أيضاً مساعدات التوجيه `createNavigation`. |
| استدعاء `loadMessages()` / `getMessages()` في التخطيط | يقرأ `NextIntlClientProvider` من `@intlayer/next-intl` من الإخراج المجمع؛ لا يلزم `messages` prop.                                         |
| استيرادات `locales/{locale}/*.json` في التخطيط        | تحتاج إلى حزم JSON فقط ما دامت قاعدة المحتوى تقرأها. بعد الترحيل إلى ملفات `.content.ts`، يمكنك حذف مجلد JSON.                           |

وأبعد من ذلك، **يكتشف Intlayer كل ملفات `.content.ts` و `.content.json`** في قاعدة شيفرتك (في أي مكان في المشروع، باستثناء `node_modules` ومخرجات البناء). ضع `about.content.ts` بجوار `about/page.tsx` وسيُلتقط وقت البناء: دون إعداد أو استيراد أو تسجيل أو فهرس مركزي.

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

<Question title="هل ستتغير عناوين URL عند الترحيل من next-intl إلى Intlayer؟">

قد تتغير. تتبع middleware وواجهات التنقل الخاصة بالمحوّل قيمة `routing.mode` في `intlayer.config.ts`. قيمتها الافتراضية `'prefix-no-default'` تطابق `localePrefix: 'as-needed'`. أما الافتراضي في next-intl فهو `'always'`، فاضبط `mode: 'prefix-all'` للإبقاء على `/en/about`. واستخدم `'no-prefix'` مقابل `'never'`.

</Question>

<Question title="لماذا توقفت عمليات إعادة توجيه اللغة في next-intl بعد تشغيل intlayer init؟">

في إعدادات جديدة لتطبيق يملك مكتبة i18n بالفعل، يكتب `intlayer init` القيمة `routing.enableProxy: false`. تستخدم `createMiddleware` في المحوّل proxy الخاص بـ Intlayer، الذي يمرر عندها كل الطلبات. احذف السطر، أو اضبطه على `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="كيف أرحّل المسارات المترجمة (pathnames) من next-intl؟">

انقلها إلى `routing.rewrite`. يقبل المحوّل `pathnames` للتوافق مع الواجهة لكنه لا يطبقها. صرّح بكل مسار مترجم باستخدام `nextjsRewrite` من `intlayer/routing`، مع استخدام الجزء `[locale]` في أنماطك. راجع [إعادة كتابة URL المخصصة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_url_rewrites.md).

</Question>

<Question title="هل يحتفظ الزوار بلغتهم المحفوظة بعد الترحيل من next-intl؟">

ليس افتراضيًا. يخزّن next-intl الاختيار في ملف تعريف الارتباط `NEXT_LOCALE`، بينما يقرأ Intlayer `INTLAYER_LOCALE`. ما زالت middleware المحوّل تكتب `NEXT_LOCALE`، لكن لقراءة ملفات تعريف الارتباط الموجودة، سمّه في إعدادات التخزين: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## اذهب إلى ما هو أبعد

- [محرر Intlayer البصري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [ملحق Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [Intlayer مع Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
