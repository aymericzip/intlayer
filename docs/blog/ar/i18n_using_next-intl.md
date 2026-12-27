---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl في Next.js 16: دليل إعداد App Router"
description: "إعداد next-intl في Next.js 16 باستخدام next/root-params وproxy.ts، مع الفروق في Next.js 14 و15، ثم أتمتة الترجمات باستخدام Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n في Next.js
  - التدويل
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# كيفية إعداد next-intl في Next.js 16 (App Router)

منذ Next.js 16.3، يقرأ next-intl اللغة من `next/root-params`. تبقى صفحاتك ثابتة (static) دون `setRequestLocale`. يشرح الجزء الأول هذا الإعداد، وفي الجزء الثاني يستخرج Intlayer محتوى التطبيق نفسه ويترجمه.

## جدول المحتويات

<TOC/>

## ما الذي يتغير حسب إصدار Next.js

| Next.js          | ملف التوجيه     | كيف يقرأ next-intl اللغة              | لإبقاء الصفحات ثابتة                                               |
| :--------------- | :-------------- | :------------------------------------ | :---------------------------------------------------------------- |
| 16.3+            | `proxy.ts`      | `next/root-params`                    | `generateStaticParams` في الـ layout الجذري                       |
| من 16.0 إلى 16.2 | `proxy.ts`      | `next/root-params`، خلف flag          | `generateStaticParams` في الـ layout الجذري                       |
| 15.5             | `middleware.ts` | `next/root-params`، خلف flag          | `generateStaticParams` في الـ layout الجذري                       |
| حتى 15.4         | `middleware.ts` | `requestLocale`، يرسله الـ middleware | `generateStaticParams`، و`setRequestLocale` في كل layout وكل صفحة |

الـ flag هو `experimental: { rootParams: true }` في `next.config.ts`. ما زال `requestLocale` و`setRequestLocale` يعملان في الإصدارات الحديثة، لكن next-intl يصفهما الآن بأنهما legacy.

## الجزء 1: إعداد next-intl

إذا كان وكيل برمجة هو من يكتب الإعداد، فأعطه هذا الـ prompt واستخدم الخطوات أدناه لمراجعة النتيجة:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="تثبيت next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

ثم سجّل الـ plugin الخاص به. يعثر على `src/i18n/request.ts` بنفسه.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="التصريح باللغات وproxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

يأخذ الـ proxy اللغة من الـ URL، ثم من الـ cookie المسماة `NEXT_LOCALE`، ثم من لغة المتصفح.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="تحميل الرسائل باستخدام getRequestConfig">

أنشئ ملف JSON واحدًا لكل لغة. المستوى الأول من المفاتيح هو الـ namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

يتولى الـ request config تحميلها. وهو الملف الذي يعتمد على إصدار Next.js لديك.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 والأحدث'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

يأخذ `rootParams.locale` اسمه من المجلد `[locale]`. قبل 16.3، فعّل الـ flag المسمى `rootParams`، وإلا فسيفشل الـ build عند هذا الـ import.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 والأقدم'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

استدعِ `setRequestLocale(locale)` في كل layout وكل صفحة، قبل أي دالة أخرى من next-intl. الصفحة التي تنسى ذلك تُعرض من جديد مع كل طلب.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="نقل المسارات إلى app/[locale]">

يجب أن يكون `[locale]/layout.tsx` هو الـ layout الجذري، أي الذي يعرض `<html>`. وإلا فلن يكون `locale` من الـ root params.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

يرسل `NextIntlClientProvider` كل الرسائل إلى المتصفح، بما فيها رسائل الصفحات الأخرى. في تطبيق كبير، مرّر له prop باسم `messages` لا يحتوي إلا على الـ namespaces التي تحتاجها الصفحة.

</Step>
<Step number={5} title="قراءة الرسائل: useTranslations مقابل getTranslations">

| أين                                                 | API                                                     |
| :-------------------------------------------------- | :------------------------------------------------------ |
| Server Components من نوع async، و`generateMetadata` | `await getTranslations("about")`                        |
| Client Components، وServer Components غير async     | `useTranslations("about")`                              |
| Server Actions, Route Handlers                      | `await getTranslations({ locale, namespace: "about" })` |

لا توجد root params في Server Actions وRoute Handlers، لذلك مرّر اللغة بنفسك هناك.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

شغّل `next build` للتحقق من النتيجة. يجب أن تظهر كل صفحة مرة واحدة لكل لغة مع الرمز `●`. أما الرمز `ƒ` فيعني أنها تُعرض من جديد مع كل طلب.

بخصوص `hreflang` وخريطة الموقع و`robots.txt`، راجع [التدويل وSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/internationalization_and_SEO.md).

- [التدويل وSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/internationalization_and_SEO.md)

## الجزء 2: أتمتة المحتوى باستخدام Intlayer

يعرض next-intl رسائلك. ويبقى عليك كتابة المفاتيح ونقل النصوص إلى JSON وترجمة كل ملف. يستطيع Intlayer تولي هذا العمل دون استبدال استدعاءات `useTranslations` لديك.

<Steps>
<Step number={1} title="تشغيل intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

يكتشف الأمر next-intl ويغيّر أربعة أشياء:

| العنصر               | التغيير                                                                                          |
| :------------------- | :----------------------------------------------------------------------------------------------- |
| الحزم                | يضيف `intlayer` و`next-intlayer` و`@intlayer/next-intl`، وينقل `next-intl` إلى `devDependencies` |
| `next.config.ts`     | يستورد الـ plugin من `@intlayer/next-intl/plugin`                                                |
| `intlayer.config.ts` | ملف جديد يحتوي على لغاتك ومسار رسائل JSON                                                        |
| الأنواع، `.gitignore` | يضيف المجلد المُولَّد `.intlayer`                                                                   |

تبقى مكوناتك ومساراتك وملفات JSON كما هي.

</Step>
<Step number={2} title="التحقق من التوجيه">

يستجيب [محوّل `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md) لعمليات استيراد `next-intl` في الكود لديك. هناك نقطتان للتحقق منهما بعد `init`:

- في `intlayer.config.ts`، اضبط `routing.enableProxy` على `true`. يمر ملف `proxy.ts` الآن عبر Intlayer، ولا يفعل شيئًا ما دامت القيمة `false`.
- لا يقرأ المحوّل `next/root-params` بعد. استدعِ `setRequestLocale` في الـ layouts والصفحات لإبقائها ثابتة، كما في Next.js 15.4.

- [محوّل `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md)

</Step>
<Step number={3} title="استخراج النصوص المكتوبة مباشرة في الكود">

اكتب المكوّن بنص عادي، ثم شغّل:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

ينتقل النص إلى ملف محتوى، ويقرؤه المكوّن من هناك:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

افتراضيًا، ينتقل النص إلى ملف `.content.ts` بجانب المكوّن. لإبقاء كل شيء في ملفات JSON الخاصة بـ next-intl، أضف [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)

</Step>
<Step number={4} title="أو دع الـ compiler يتولى ذلك">

يستخرج [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) النص أثناء الـ build في Next.js، ولا يمس مكوناتك. ثبّت `@intlayer/babel`، ثم فعّله:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| تريد                                  | استخدم             |
| :------------------------------------ | :----------------- |
| مراجعة كل تغيير، أو تنظيف تطبيق موجود | `intlayer extract` |
| كتابة نص عادي دون إدارة أي مفاتيح     | الـ compiler       |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Step>
<Step number={5} title="ترجمة ما ينقص">

```bash
npx intlayer fill
```

يترجم `fill` اللغات الناقصة باستخدام مزوّد الذكاء الاصطناعي والمفتاح المحددين في `intlayer.config.ts`، ويحتفظ بترجماتك الحالية. شغّله قبل الـ build الخاص بالإنتاج: يحتوي ملف المحتوى الجديد على لغتك الافتراضية فقط، ويرفضه TypeScript إلى أن تتوفر بقية اللغات. يعرض `npx intlayer test` ما ينقص، في الـ CI مثلًا.

- [الأمر `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [الأمر `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/test.md)

</Step>
<Step number={6} title="إعداد المحرر والوكيل">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

تفهم [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) كلًا من `useTranslations` و`getTranslations`. مرّر المؤشر فوق مفتاح لقراءة ترجماته، وانقر عليه لفتح الرسالة، واستخرج نصًا من التلميح الظاهر في نهاية السطر.

تمنح [الـ skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md) و[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) وكيل البرمجة لديك توثيق Intlayer وأوامره، فيمكنك أن تطلب منه: "استخرج صفحة الأسعار وترجمها".

- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [الـ skills للوكلاء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)
- [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)

</Step>
</Steps>

[قالب next-intl](https://github.com/aymericzip/next-intl-template) تطبيق كامل يعمل على المحوّل.

## حجم الـ bundle: مقارنة next-intl بالمحوّل

يبني [benchmark الـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md) التطبيق نفسه المكوّن من 10 صفحات و10 لغات بكل إعداد (`next-intl` 4.14.2)، ويقيس ما يُرسَل إلى المتصفح.

- [benchmark الـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

الأرقام الرئيسية (gzip):

| الإعداد                           | حجم المكتبة | متوسط JS للصفحة | تسرّب اللغات الأخرى | تسرّب الصفحات الأخرى |
| :------------------------------- | ----------: | --------------: | ----------------: | -----------------: |
| الأساس (بدون i18n)                |           - |        141.0 KB |              0.0% |               0.0% |
| `next-intl`                      |     14.7 KB |        153.6 KB |              4.2% |              89.8% |
| `@intlayer/next-intl` (compat)   |      8.0 KB |        148.7 KB |              0.0% |               0.0% |
| `next-intlayer` (Intlayer الأصلي) |      5.5 KB |        141.3 KB |              0.0% |               0.0% |

في إعداد `next-intl`، تُحمَّل كل الرسائل في layout مشترك. لهذا ينتمي 89.8% من النص المُرسل إلى الصفحة إلى صفحات أخرى.

## الأسئلة الشائعة

<FAQ>

<Question title="هل ما زلت أحتاج إلى setRequestLocale مع next-intl؟">

لا، بدءًا من Next.js 16.3، إذا كان `src/i18n/request.ts` يقرأ اللغة من `next/root-params`. من 15.5 إلى 16.2، فعّل `experimental.rootParams` أولًا. في الإصدارات الأقدم، استدعه في كل layout وكل صفحة تريدها ثابتة.

</Question>

<Question title="هل يعمل next-intl مع Next.js 16 وproxy.ts؟">

نعم. يغيّر Next.js 16 اسم `middleware.ts` إلى `proxy.ts`. ولا يتغير محتوى الملف.

</Question>

<Question title="هل أحتاج إلى NextIntlClientProvider؟">

فقط للـ Client Components التي تستدعي hooks من next-intl. أما الـ Server Components فتقرأ الـ request config مباشرة.

</Question>

<Question title="هل يجب أن أعيد كتابة كود next-intl لاستخدام Intlayer؟">

لا. يوفر `@intlayer/next-intl` الـ API نفسه، لذلك تبقى استدعاءات `useTranslations` و`getTranslations`. يمكنك الانتقال إلى `useIntlayer` مكوّنًا تلو الآخر، أو عدم الانتقال أبدًا.

</Question>

<Question title="next-intl أم next-i18next؟">

كلاهما يعمل مع App Router. يستخدم next-intl رسائل ICU، بينما يستخدم next-i18next صيغة i18next وإضافاته. راجع [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## لمعرفة المزيد

- [الانتقال من next-intl إلى Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer مع Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
- [مرجع `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)
- [مجموعة benchmark الخاصة بـ i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)
