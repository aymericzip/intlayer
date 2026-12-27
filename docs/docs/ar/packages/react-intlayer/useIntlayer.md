---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق هوك useIntlayer | react-intlayer
description: "استخدم useIntlayer في React لقراءة المحتوى المترجم لقاموس عبر مفتاحه، بأنواع مستمدة من ملفات تعريف المحتوى."
keywords:
  - useIntlayer
  - dictionary
  - key
  - Intlayer
  - التدويل
  - التوثيق
  - Next.js
  - جافاسكريبت
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
author: aymericzip
---

# توثيق الخطاف useIntlayer

يتيح لك الخطاف `useIntlayer` جلب المحتوى المترجم من قاموس باستخدام مفتاحه. وهو مبني على `useDictionary` لكنه يحقن تلقائيًا نسخة محسّنة من القاموس من التصريحات المُنشأة.

## الاستخدام

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## الوصف

يقوم الخطاف بالمهام التالية:

1. **اكتشاف اللغة**: يستخدم اللغة الحالية من سياق `IntlayerProvider`.
2. **حقن القاموس**: يحقن تلقائيًا محتوى القاموس المطابق للمفتاح المقدَّم، باستخدام التصريحات المحسّنة التي ينشئها مترجم Intlayer.
3. **معالجة الترجمة**: يحلّ المحتوى حسب اللغة المكتشفة، ويعالج أي تعريفات `t()` و`enu()` وغيرها داخل القاموس.
