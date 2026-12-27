---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: توثيق حزمة angular-intlayer
description: تكامل مخصص لـ Angular مع Intlayer، يوفر providers و services لتطبيقات Angular.
keywords:
  - angular-intlayer
  - angular
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. إضافة الأداة المساعدة usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "توحيد التوثيق لجميع الصادرات"
author: aymericzip
---

# حزمة angular-intlayer

توفر حزمة `angular-intlayer` الأدوات اللازمة لدمج Intlayer في تطبيقات Angular. تتضمن providers و services للتعامل مع المحتوى متعدد اللغات.

## التثبيت

```bash
npm install angular-intlayer
```

## التصديرات

استيراد:

```tsx
import "angular-intlayer";
```

### الإعداد

| الدالة            | الوصف                                           |
| ----------------- | ----------------------------------------------- |
| `provideIntlayer` | دالة لتوفير Intlayer في تطبيق Angular الخاص بك. |

### الـ Hooks

| الـ Hook               | الوصف                                                                                                 | المستند ذو الصلة                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | مبنية على `useDictionary`، لكنها تحقن نسخة مُحسّنة من القاموس مأخوذة من التصريح المُولد.                 | -                                                                                                                     |
| `useDictionary`        | يعالج الكائنات التي تشبه القواميس (مفتاح، محتوى). يعالج ترجمات `t()`، والتعدادات (enumerations)، إلخ. | -                                                                                                                     |
| `useDictionaryAsync`   | نفس عمل `useDictionary`، لكنه يتعامل مع القواميس غير المتزامنة (asynchronous).                        | -                                                                                                                     |
| `useDictionaryDynamic` | نفس عمل `useDictionary`، لكنه يتعامل مع القواميس الديناميكية (dynamic).                               | -                                                                                                                     |
| `useLocale`            | إرجاع اللغة الحالية ووظيفة لتعيينها.                                                                  | -                                                                                                                     |
| `usePathname`          | يُرجع المسار الحالي كـ `Signal<string>` مع إزالة جزء اللغة. يتفاعل مع `popstate` عبر `DestroyRef`.     | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | إرجاع كائن Intl للغة الحالية (`angular-intlayer/format`).                                             | -                                                                                                                     |
| `useLoadDynamic`       | Hook لتحميل القواميس الديناميكية.                                                                     | -                                                                                                                     |

### HTML وMarkdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| الدالة                              | الوصف                                                                                     | المستند ذو الصلة                                                                                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | تعيد دالة تعرض عقدة `html()` أو `md()` من أجل `[innerHTML]`. أي قيمة أخرى تعود كـ string. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | تسجّل مكونات الوسوم المخصصة لعقد `html()`.                                                 | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | تسجّل مكونات الوسوم المخصصة لعقد `md()`.                                                   | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/useTrustedHTML.md) |

### المكوّنات

| المكوّن                                      | الوصف                                                    |
| ------------------------------------------- | -------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | يعرض عقدة محتوى؛ تُعرض عقد `html()` و`md()` على شكل HTML. |
