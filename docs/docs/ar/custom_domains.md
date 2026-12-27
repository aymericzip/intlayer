---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "نطاقات مخصّصة: نطاق لكل لغة"
description: تعرف على كيفية تكوين توجيه اللغات القائم على النطاق في Intlayer لخدمة لغات مختلفة من أسماء مضيفين مخصصة.
keywords:
  - نطاقات مخصصة
  - توجيه النطاق
  - التوجيه
  - التدويل
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "تضييق نوع الإرجاع لـ getLocalizedUrl و getLocalizedPath اعتمادًا على routing.domains، وإصدار بدائل خريطة موقع تراعي النطاقات."
  - version: 8.7.0
    date: 2026-04-03
    changes: "إضافة توجيه اللغات القائم على النطاق عبر تكوين routing.domains."
author: aymericzip
---

# نطاقات مخصصة

يدعم Intlayer توجيه اللغات القائم على النطاق، مما يسمح لك بتقديم لغات محددة من أسماء مضيفين مخصصة. على سبيل المثال، يمكن توجيه الزوار الصينيين إلى `intlayer.zh` بدلاً من `intlayer.org/zh`.

## كيف يعمل

تربط خريطة `domains` في `routing` كل لغة باسم مضيف. يستخدم Intlayer هذه الخريطة في مكانين:

1. **توليد الرابط** (`getLocalizedUrl`): عندما تكون اللغة المستهدفة موجودة على نطاق _مختلف_ عن الصفحة الحالية، يتم إرجاع رابط مطلق (مثل `https://intlayer.zh/about`). عندما يتطابق كلا النطاقين، يتم إرجاع رابط نسبي (مثل `/fr/about`).
2. **بروكسي الخادم** (Next.js و Vite): تتم إعادة توجيه الطلبات الواردة أو إعادة كتابتها بناءً على النطاق الذي تصل إليه.

### النطاقات الحصرية مقابل المشتركة

- **نطاق حصري** - لغة واحدة فقط ترتبط باسم المضيف هذا (مثل `zh → intlayer.zh`). النطاق نفسه يحدد اللغة، لذا لا يتم إضافة بادئة لغة إلى المسار. يخدم `https://intlayer.zh/about` المحتوى الصيني.
- **نطاق مشترك** - ترتبط لغات متعددة بنفس اسم المضيف (مثل `en` و `fr` كلاهما يرتبطان بـ `intlayer.org`). يتم تطبيق التوجيه التقليدي القائم على البادئة. يخدم `intlayer.org/fr/about` المحتوى الفرنسي.

## التكوين

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // نطاق مشترك - en و fr يستخدمان توجيه البادئة على intlayer.org
      en: "intlayer.org",
      // نطاق حصري - zh لها اسم مضيف خاص بها، لا حاجة لبادئة /zh/
      zh: "intlayer.zh",
    },
  },
};

export default config;
```

تستمر اللغات غير المدرجة في `domains` في استخدام توجيه البادئة القياسي دون أي تجاوز للنطاق.

## توليد الرابط (URL Generation)

### لغة في نفس النطاق (رابط نسبي)

```ts
// الصفحة الحالية: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// ← "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// ← "/about"  (اللغة الافتراضية، لا توجد بادئة)
```

### لغة في نطاق مختلف (رابط مطلق)

```ts
// الصفحة الحالية: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// ← "https://intlayer.zh/about"  (نطاق حصري، لا توجد بادئة /zh/)
```

### الخدمة من النطاق الخاص باللغة

```ts
// الصفحة الحالية: intlayer.zh/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.zh" });
// ← "/about"  (بالفعل على النطاق الصحيح - رابط نسبي)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.zh" });
// ← "https://intlayer.org/fr/about"  (رابط عبر النطاقات يعود إلى intlayer.org)
```

### الكشف التلقائي عن النطاق الحالي

خيار `currentDomain` اختياري. عند حذفه، يقوم `getLocalizedUrl` بحله بهذا الترتيب:

1. اسم المضيف لرابط إدخال مطلق (مثلاً `https://intlayer.org/about` ← `intlayer.org`).
2. `window.location.hostname` في بيئات المتصفح.
3. إذا لم يتوفر أي منهما (SSR أو التوليد الثابت)، يُرجَع الرابط المطلق على نطاق اللغة، وهو الخيار الاحتياطي الآمن. لا يمكن الوثوق برابط نسبي هنا: بادئة اللغة ذات النطاق الحصري محذوفة مسبقًا، فيؤدي إلى لغة خاطئة على النطاق الذي يقدّم الصفحة.

```ts
// المتصفح - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// ← "https://intlayer.zh/about"  (تم اكتشافه تلقائيًا من النافذة)

// من رابط مطلق - تم اكتشاف النطاق تلقائيًا
getLocalizedUrl("https://intlayer.org/about", "zh");
// ← "https://intlayer.zh/about"
```

### `getMultilingualUrls` مع النطاقات

يستدعي `getMultilingualUrls` الدالة `getLocalizedUrl` لكل لغة، لذا فهو ينتج مزيجًا من الروابط النسبية والمطلقة اعتمادًا على نطاق المستدعي:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.zh/about",
// }
```

هذه الروابط المطلقة جاهزة للاستخدام في وسوم `<link rel="alternate" hreflang="...">` لـ SEO.

## استدلال النوع

يتم تسلسل `routing.domains` في زيادة الوحدة المُنشأة، لذا
تُضيّق `getLocalizedUrl` و `getLocalizedPath` نوع الإرجاع الخاص بهما إلى عنوان URL الدقيق
الذي يحل إليه locale موجَّه بالنطاق، مع إدراج قمع البادئة.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.zh' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.zh/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (لا يوجد origin، وبدون بادئة /zh/)
```

نوع عنوان URL هو **اتحاد** القيمتَين اللتين يمكن للدالة أن ترجعهما: عنوان URL المطلق
على نطاق locale، والعنوان النسبي الذي ترجعه عندما تكون الصفحة المعروضة موجودة بالفعل على ذلك النطاق.
`getLocalizedPath` لا يحتوي على هذا الغموض، فهو لا يصدر origin أبدًا، لذا يبقى حرفيًا واحدًا.

ال locales التي تشارك نطاقًا تحتفظ بالبادئة العادية الخاصة بها في النوع أيضًا:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> أعِد إنشاء الأنواع (`npx intlayer build`، أو أي تشغيل خادم تطوير) بعد
> تغيير `routing.domains`، التضييق يأتي من
> `__RoutingRegistry` المُنشأ، وليس من ملف الإعدادات نفسه.

## سلوك البروكسي (Proxy Behaviour)

### Next.js

يتعامل وسيط `intlayerProxy` مع توجيه النطاق تلقائيًا. أضفه إلى ملف `middleware.ts`:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**إعادة التوجيه (Redirect)** - يصل الطلب إلى النطاق الخطأ لبادئة لغة معينة:

```
GET intlayer.org/zh/about
← 307 https://intlayer.zh/about
```

**إعادة الكتابة (Rewrite)** - يصل الطلب إلى النطاق الحصري للغة بدون بادئة:

```
GET intlayer.zh/about
← إعادة الكتابة إلى /zh/about  (توجيه Next.js الداخلي فقط، يظل الرابط نظيفًا)
```

### Vite

يطبق ملحق `intlayerProxy` الخاص بـ Vite نفس المنطق أثناء التطوير:

> منذ Intlayer v9، يتم تجميع `intlayerProxy()` مباشرة في plugin `intlayer()` وتفعيله افتراضياً من خلال خيار `routing.enableProxy` (`true` بشكل افتراضي). تسجيله بشكل منفصل كما هو موضح أدناه أصبح اختياري الآن، يتم الاحتفاظ به للتوافقية العكسية والإعدادات التي تحتاج إلى التحكم في ترتيب plugin. عيّن `routing.enableProxy: false` للانسحاب.

- [ملاحظات إصدار v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **ملاحظة**: في التطوير المحلي، تكون عادةً على `localhost` ن لذا ستشير عمليات إعادة التوجيه عبر النطاقات إلى النطاقات المباشرة بدلاً من منفذ محلي آخر. استخدم تجاوز ملف hosts (مثلاً `127.0.0.1 intlayer.zh`) أو بروكسي عكسي إذا كنت بحاجة إلى اختبار توجيه النطاقات المتعددة محليًا.

## مبدل اللغة (Locale Switcher)

يتعامل خطاف `useLocale` من `next-intlayer` مع التنقل المدرك للنطاق تلقائيًا. عندما ينتقل المستخدم إلى لغة على نطاق مختلف، يقوم الخطاف بتنقل كامل للصفحة (`window.location.href`) بدلاً من دفع موجه جانب العميل، لأن موجه Next.js لا يمكنه تجاوز الأصول (origins).

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

لا يلزم تكوين إضافي - يكتشف `useLocale` داخليًا `window.location.hostname` ويقرر بين `router.replace` (نفس النطاق) و `window.location.href` (عبر النطاقات).

## SEO: روابط `hreflang` البديلة

يشيع استخدام التوجيه القائم على النطاق مع `hreflang` لإخبار محركات البحث بالرابط الذي يجب أرشفته لكل لغة. استخدم `getMultilingualUrls` لإنشاء المجموعة الكاملة من الروابط البديلة:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // مثلًا "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

ينتج عن هذا:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.zh/" />
```

## الأدوات الأساسية (Core Utilities)

| الأداة                                             | الوصف                                                                               |
| ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | يرجع رابطًا نسبيًا أو مطلقًا اعتمادًا على ما إذا كانت اللغة المستهدفة في النطاق الحالي. |
| `getMultilingualUrls(url, { currentDomain })`     | يرجع خريطة روابط محلية مفهرسة باللغة، تجمع بين الروابط النسبية والمطلقة حسب الحاجة. |
| `getPrefix(locale, { domains })`                  | يرجع بادئة فارغة للغات ذات النطاق الحصري، وبادئة عادية في حالات أخرى.                |
| `getLocalizedPath(path, locale, { domains })`     | يُرجع المسار المقدَّم على نطاق اللغة دون بادئتها، ولا يتضمن origin أبدًا.                |
| `generateSitemap(entries, { domains })`           | يُصدر بدائل `hreflang` تشير إلى نطاق كل لغة.                                         |

## الأسئلة الشائعة

<FAQ>

<Question title="هل يمكنني استخدام نطاقات فرعية مثل fr.example.com لكل لغة في Intlayer؟">

نعم. كل قيمة في `routing.domains` هي اسم مضيف، لذا يعمل النطاق الفرعي كنطاق مستقل. مع `{ en: "example.com", fr: "fr.example.com" }`، تُقدَّم الصفحات الفرنسية من `fr.example.com` دون بادئة `/fr`، لأن اسم المضيف هذا يخص لغة واحدة. وجّه كل نطاق فرعي إلى التطبيق نفسه، ويقرأ Intlayer proxy اللغة من اسم مضيف الطلب.

</Question>

<Question title="هل أستخدم نطاقات منفصلة أم نطاقات فرعية أم مجلدات فرعية لموقع متعدد اللغات؟">

يدعم Intlayer الخيارات الثلاثة. المجلدات الفرعية (`/fr/about`) هي الافتراضية وتحتاج إلى اسم مضيف واحد. أما النطاقات الفرعية (`fr.example.com`) ونطاقات الدول (`example.fr`) فتمر عبر `routing.domains`، وتحتاج إلى إعداد DNS والاستضافة لكل اسم مضيف. تقبل محركات البحث كل التخطيطات عندما تصرّح الصفحات ببدائل `hreflang`. ويمكنك أيضًا المزج بينها: امنح لغة واحدة نطاقها الخاص وأبقِ الباقي على البادئات. راجع [إعدادات التوجيه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

</Question>

<Question title="هل تنتقل اللغة التي اختارها المستخدم بين نطاقات اللغات؟">

مع التوجيه بالبادئة، يقرر النطاق المرتبط بلغة واحدة بنفسه: يقدّم `intlayer.zh/about` الصينية مهما كانت اللغة المخزنة سابقًا. كما تحصر المتصفحات ملفات تعريف الارتباط و`localStorage` في مضيفها، لذا لا يمكن قراءة اختيار محفوظ على `intlayer.org` من `intlayer.zh`. استخدم مبدّل لغة يربط بالنطاق الهدف، وهو ما يقوم به `useLocale` من `next-intlayer` نيابةً عنك.

</Question>

</FAQ>
