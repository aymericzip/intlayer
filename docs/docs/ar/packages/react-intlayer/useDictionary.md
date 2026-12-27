---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: هوك useDictionary - توثيق React Intlayer
description: "استخدم useDictionary في React لتفسير كائن قاموس تعرّفه بنفسك، مع حسم الترجمات والتعدادات وغيرها."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - localization
  - i18n
  - dictionary
  - translation
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# توثيق الخطاف useDictionary

يتيح لك الخطاف `useDictionary` معالجة كائن يشبه القاموس (يحتوي على مفتاح ومحتوى) والتعامل مع الترجمات والتعدادات وغيرها بداخله. على عكس `useIntlayer` المصمم للعمل مع تصريحات القواميس المُنشأة، فإن `useDictionary` أكثر مرونة ويمكن استخدامه مع أي كائن يتبع بنية القاموس.

## الاستخدام

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## الوصف

يقوم الخطاف بالمهام التالية:

1. **اكتشاف اللغة**: يستخدم اللغة الحالية من سياق `IntlayerProvider`.
2. **معالجة الترجمة**: يحلّ المحتوى حسب اللغة المكتشفة، ويعالج أي تعريفات `t()` و`enu()` وغيرها داخل الكائن.
3. **محتوى مرن**: يعمل مباشرة مع الكائن الممرَّر إليه، وهو ما يناسب الكائنات التي ليست ضمن القواميس المبنية مسبقًا. تُحفظ النتيجة حسب `key` القاموس واللغة، لذا فإن تغيير `content` وحده لا يعيد حسابها.
