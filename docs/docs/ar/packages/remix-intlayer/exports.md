---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: توثيق حزمة remix-intlayer
description: تكامل Remix 3 لـ Intlayer، يوفّر برمجية وسيطة، وسياق، وخطافات، ومنسقات للتوجيه المستند إلى اللغة وإدارة المحتوى.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - التدويل
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "إضافة `setVariant` و `serializeLocaleCookies` والمسارين الفرعيين `remix-intlayer/flags` و `remix-intlayer/analytics`، وتوثيق القيمة المُرجعة من `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "إضافة المسارين الفرعيين `remix-intlayer/navigation` و`remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "توثيق موحد لجميع الصادرات"
author: aymericzip
---

# حزمة remix-intlayer

توفر حزمة `remix-intlayer` الأدوات اللازمة لدمج Intlayer في تطبيقات Remix 3. وهي مبنية بالكامل على معايير الويب (`Request` و `Response` و `Headers` و `URL`)، وتقدم برمجية وسيطة للموجّه للتوجيه المستند إلى اللغة وعمليات إعادة الكتابة الداخلية، وتخزين السياق، والخطافات، وأدوات التنسيق لإدارة سلسة للمحتوى متعدد اللغات.

## التثبيت

```bash
npm install remix-intlayer
```

## الصادرات

### البرمجيات الوسيطة (Middleware)

استيراد:

```tsx
import { intlayer } from "remix-intlayer";
```

| الدالة     | الوصف                                                                                                                                                                                | المستند المرتبط                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | برمجية وسيطة لموجّه Remix 3 تتعامل مع التوجيه المستند إلى اللغة (عمليات إعادة التوجيه وإعادة الكتابة الداخلية)، وتحدد لغة الطلب، وتثبتها في الكوكيز/الترويسات، وتنشئ نطاق سياق الطلب. | [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/remix-intlayer/intlayerMiddleware.md) |

### السياق (Context)

استيراد:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| التصدير                     | النوع        | الوصف                                                                                                                            | المستند المرتبط                                                                                               |
| --------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | `ContextKey` | مفتاح RequestContext الذي يحتفظ بـ `IntlayerState` (`locale` و `defaultLocale` و `availableLocales`) للطلب الحالي.               | [Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`     | اسم الخاصية (`'intlayer'`) المثبتة مباشرة على سياق الطلب، مما يسمح بالوصول عبر `context.intlayer` وكذلك `context.get(Intlayer)`. | -                                                                                                             |

### الخطافات (Hooks)

استيراد:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| الخطاف          | الوصف                                                                                                              | المستند المرتبط                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | يختار قاموسًا واحدًا بواسطة مفتاحه ويُرجع محتواه للغة الطلب الجاري التعامل معه. يقرأ تلقائيًا من سياق الطلب / التخزين. | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | يُحوّل كائن قاموس مستورد ويُرجع محتواه للغة الطلب الحالية. يدعم تجاوزات المحدّد (selector overrides).                  | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | يُرجع اللغة المحددة للطلب الحالي، بالإضافة إلى `defaultLocale` و `availableLocales` التي تم تكوينها.                 | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/remix-intlayer/useLocale.md)         |

### الأدوات المساعدة (Utilities)

استيراد:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| الدالة                   | الوصف                                                                                                                                                        | المستند المرتبط |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- |
| `createLocaleRouting`    | دالة نقية تحسب قرارات توجيه اللغة (`redirect` أو `rewrite` أو `pass`) بالنظر إلى الطلب والتكوين والخيارات.                                                   | -               |
| `getIntlayerState`       | تقرأ `IntlayerState` الحالية (`locale` و `defaultLocale` و `availableLocales`) من نطاق طلب `AsyncLocalStorage` خارج مكونات React.                            | -               |
| `setVariant`             | يضبط الـ variant المحيط للطلب الجاري: كل `useIntlayer` / `useDictionary` لاحق في ذلك الطلب يقرأه، مثل الخاصية `variant` في `IntlayerProvider` الخاص بـ React. | -               |
| `serializeLocaleCookies` | يُرجع سلاسل `document.cookie` التي تحفظ الـ locale. مرّرها إلى client entry لمبدّل اللغة، فيكتبها قبل الانتقال.                                                   | -               |
| `getAnalyticsProps`      | خصائص (props) الـ client entry المسمى `IntlayerAnalytics` للطلب الجاري: إعدادات العميل من `intlayer.config.ts` والـ locale والزائر والتجارب.                 | -               |

### أدوات التنسيق (remix-intlayer/format)

استيراد:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| الخطاف            | الوصف                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| `useIntl`         | يُرجع `{ intl, subscribe }`: `intl` هو كائن Intl المخزّن مؤقتًا والمرتبط بـ locale الطلب. انظر الملاحظة أدناه. |
| `useDate`         | يُرجع دالة تنسيق التاريخ مرتبطة مسبقًا بلغة الطلب (`Intl.DateTimeFormat`).                                   |
| `useNumber`       | يُرجع دالة تنسيق الأرقام مرتبطة مسبقًا بلغة الطلب (`Intl.NumberFormat`).                                      |
| `useCurrency`     | يُرجع دالة تنسيق العملة مرتبطة مسبقًا بلغة الطلب.                                                            |
| `usePercentage`   | يُرجع دالة تنسيق النسبة المئوية مرتبطة مسبقًا بلغة الطلب.                                                    |
| `useRelativeTime` | يُرجع دالة تنسيق الوقت النسبي مرتبطة مسبقًا بلغة الطلب (`Intl.RelativeTimeFormat`).                          |
| `useList`         | يُرجع دالة تنسيق القوائم مرتبطة مسبقًا بلغة الطلب (`Intl.ListFormat`).                                       |
| `useUnit`         | يُرجع دالة تنسيق الوحدات مرتبطة مسبقًا بلغة الطلب.                                                           |
| `useCompact`      | يُرجع دالة تنسيق الأرقام المضغوطة مرتبطة مسبقًا بلغة الطلب (مثل `1.5K`).                                      |

يُرجع `useIntl()` القيمة `{ intl, subscribe }`، بينما يُرجع `react-intlayer` كائن Intl نفسه. فكّك القيمة: `const { intl } = useIntl();`. يستدعي `subscribe` الدالة بـ `intl` جديد عند تغيّر الـ locale في المتصفح. يُصيَّر مكوّن الخادم مرة واحدة لكل طلب: اقرأ `intl` مباشرة.

### أدوات HTML (remix-intlayer/html)

استيراد:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| التصدير           | النوع      | الوصف                                                 |
| ----------------- | ---------- | ----------------------------------------------------- |
| `renderHTML`      | `Function` | دالة مساعدة مستقلة لعرض عقد HTML خارج واجهة المستخدم. |
| `useHTML`         | `Hook`     | خطاف للحصول على سياق وتكوين موفر HTML.                |
| `useHTMLRenderer` | `Hook`     | خطاف للحصول على دالة عارض HTML مهيأة مسبقًا.           |

### أدوات Markdown (remix-intlayer/markdown)

استيراد:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| التصدير               | النوع      | الوصف                                                         |
| --------------------- | ---------- | ------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | تُصرّف سلاسل Markdown إلى تمثيل مهيكل.                           |
| `renderMarkdown`      | `Function` | تعرض محتوى Markdown في عقد إخراج.                             |
| `parseMarkdown`       | `Function` | تُحلل محتوى Markdown الخام إلى شجرة بناء الجملة المجردة (AST). |
| `useMarkdown`         | `Hook`     | خطاف للحصول على سياق موفر Markdown.                           |
| `useMarkdownRenderer` | `Hook`     | خطاف للحصول على دالة عارض Markdown مهيأة مسبقًا.               |

### التنقل الموطّن

يوطّن الروابط وعمليات إعادة التوجيه وفق لغة الطلب: ينتقل `/about` إلى `/fr/about`. راجع [الروابط الدولية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_remix_3.md).

| الصادر (`remix-intlayer/navigation`) | الوصف                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| `localize`                           | يغلّف دالة، مثل `redirect` (`remix/response/redirect`)، لتتبع وجهاتها لغة الطلب. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

اضبط `"jsxImportSource": "remix-intlayer"` في `tsconfig.json` (`remix-intlayer/jsx-runtime`) لتوطين `href` عناصر `<a>` عند عرضها.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| التصدير                 | الوصف                                                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | قيمة flag من `intlayer.config.ts` لزائر الطلب: ملف تعريف الارتباط `INTLAYER_VISITOR` والـ locale والمسار والبلد والجهاز والقيم المفروضة عبر `?intlayer_force=`. |
| `useFlags` / `getFlags` | قيم جميع الـ flags، حسب المفتاح، لزائر الطلب.                                                                                                                  |

يضبط الـ middleware المسمى `intlayer()` زائر كل طلب. لا يُكتب ملف تعريف الارتباط `INTLAYER_VISITOR` إلا عندما يقرأ flag أو تجربة معرّف الزائر.

### Analytics (remix-intlayer/analytics)

ثبّت `@intlayer/analytics`، ثم صيّر الـ client entry في المستند مع الخصائص المقروءة على الخادم:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| التصدير             | الوصف                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | client entry يشغّل عميل التحليلات في المتصفح: مشاهدات الصفحات وتغييرات الـ locale وظهور المحتوى.                               |
| `useTracker`        | يُرجع `{ track }` لتسجيل هدف من client entry: `track('signup', { value: 49 })`. لا يفعل شيئًا على الخادم أو عند إيقاف التحليلات. |

تصل الإعدادات من الخادم كخصائص، لذا لا يقرأ المتصفح ملف الإعدادات أبدًا. قدّم `remix-intlayer` عبر asset server (`allowPackages`).

### المحرر المرئي (remix-intlayer/editor)

ثبّت `@intlayer/editor`، ثم صيّر الـ client entry في المستند مع الخصائص المقروءة على الخادم:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| التصدير          | الوصف                                                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | مدخل عميل (client entry) يربط الصفحة بالمحرر المرئي وبـ Intlayer Studio. لا يحمّل أي شيء عندما لا تكون الصفحة داخل إطار (frame). |

تأتي `getEditorProps` من `remix-intlayer`. قدّم `remix-intlayer` عبر asset server (`allowPackages`).

### الأنواع (Types)

استيراد:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| النوع                       | الوصف                                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | كائن الحالة الذي يحتفظ بـ `locale` و `defaultLocale` و `availableLocales` والمخزن في سياق طلب Remix. |
| `IntlayerMiddlewareOptions` | خيارات التكوين الممررة إلى البرمجية الوسيطة `intlayer()`.                                            |
| `LocaleRoutingOptions`      | خيارات لتخصيص بادئة اللغة والاكتشاف وإعادة التوجيه.                                                   |
| `LocaleRoutingAction`       | اتحاد مميز يمثل قرار التوجيه: `redirect` أو `rewrite` أو `pass`.                                     |
| `LocaleRoutingRequest`      | تمثيل أدنى للطلب مطلوب بواسطة `createLocaleRouting`.                                                 |
| `UseLocaleResult`           | نوع الإرجاع لـ `useLocale()`، يحتوي على `locale` و `defaultLocale` و `availableLocales`.              |
