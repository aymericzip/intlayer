---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "جعل مكوّن React أو Next.js متعدد اللغات"
description: تعلم كيفية إعلان واسترجاع المحتوى المحلي لبناء مكون React أو Next.js متعدد اللغات باستخدام Intlayer.
keywords:
  - i18n
  - component
  - react
  - multilingual
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# كيفية جعل المكون متعدد اللغات (i18n) باستخدام Intlayer

يوضح هذا الدليل الخطوات الأساسية لجعل مكون واجهة المستخدم متعدد اللغات في إعدادين شائعين:

- React (Vite/SPA)
- Next.js (App Router)

## 1) إعلان المحتوى الخاص بك (مشترك بين React و Next.js)

قم بإنشاء ملف إعلان المحتوى بالقرب من مكونك. هذا يحافظ على الترجمات قريبة من مكان استخدامها ويمكّن من الأمان النوعي.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

يدعم JSON أيضًا إذا كنت تفضل ملفات التكوين.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) استرجع محتواك

### الحالة أ, تطبيق React (Vite/SPA)

الطريقة الافتراضية: استخدم `useIntlayer` للاسترجاع بواسطة المفتاح.

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

التصيير على جانب الخادم أو خارج المزود: استخدم `react-intlayer/server` ومرر `locale` صريحًا عند الحاجة.

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

بديل: يمكن لـ `useDictionary` قراءة كائن معلن بالكامل إذا كنت تفضل تجميع البنية في موقع الاستدعاء.

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### الحالة ب. Next.js (موجه التطبيق)

يفضل استخدام مكونات الخادم لأمان البيانات والأداء. استخدم `useIntlayer` من `next-intlayer/server` في ملفات الخادم، و`useIntlayer` من `next-intlayer` في مكونات العميل.

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

نصيحة: للحصول على بيانات وصفية للصفحة وتحسين محركات البحث، يمكنك أيضًا جلب المحتوى باستخدام `getIntlayer` وإنشاء روابط متعددة اللغات عبر `getMultilingualUrls`.

## لماذا نهج مكونات Intlayer هو الأفضل

- **التجميع**: تعيش إعلانات المحتوى بالقرب من المكونات، مما يقلل الانحراف ويحسن إعادة الاستخدام عبر أنظمة التصميم.
- **سلامة النوع**: المفاتيح والهياكل ذات أنواع قوية؛ تظهر الترجمات المفقودة أثناء وقت البناء بدلاً من وقت التشغيل.
- **الخادم أولاً**: يعمل بشكل أصلي في مكونات الخادم لأمان وأداء أفضل.
- **إزالة الشجرة (Tree-shaking)**: يتم تجميع المحتوى المستخدم فقط بواسطة المكون، مما يحافظ على صغر حجم الحمولة في التطبيقات الكبيرة.
- **تجربة المطور والأدوات**: تتضمن طبقة وسيطة مدمجة، ومساعدات تحسين محركات البحث، وترجمات اختيارية عبر المحرر المرئي/الذكاء الاصطناعي لتبسيط العمل اليومي.

راجع المقارنات والأنماط في الملخص الموجه لـ Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أترجم سمات alt أو placeholder أو aria-label في React؟">

اقرأ `.value` من حقل المحتوى، وهي السلسلة النصية العادية التي تتوقعها سمات HTML:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

استخدم الحقل دون `.value` عندما تصيّره كعنصر ابن، حتى يظل المحرر المرئي قادرًا على استهدافه.

</Question>

<Question title="كيف أضيف متغيرًا إلى سلسلة مترجمة في React؟">

اكتب عنصرًا نائبًا `{{name}}` في كل ترجمة وغلّفها بـ `insert`، مثل `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. يصبح الحقل عندها دالة: استدعِ `content.greeting({ name: "Alice" })` في مكوّنك. ويمكن لكل لغة وضع المتغير حيث تقتضيه قواعدها. راجع [الإدراج](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md).

</Question>

<Question title="كيف أتعامل مع صيغ الجمع في مكوّن React أو Next.js متعدد اللغات؟">

صرّح بعقدة `plural` داخل كل لغة في `t`، بالفئات التي تستخدمها تلك اللغة (`one` و`few` و`many` و`other`). في المكوّن، استدعِ الحقل مع عدد، مثل `content.openings({ count: 3 })`. يختار Intlayer الفئة وفق قواعد اللغة الحالية ويستبدل `{{count}}`. راجع [صيغ الجمع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md).

</Question>

</FAQ>

## الأدلة والمراجع ذات الصلة

- إعداد React (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_react_router_v7.md
- بداية TanStack: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack.md
- إعداد Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md
- لماذا Intlayer مقابل next-intl مقابل next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md

تتضمن هذه الصفحات إعدادًا شاملاً، ومزودين، والتوجيه، ومساعدات تحسين محركات البحث.
