---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: توثيق hook useIntlayer | solid-intlayer
description: "استخدم useIntlayer في Solid لقراءة المحتوى المترجم لقاموس عبر مفتاحه، كقيم تفاعلية تتحدّث عند تغيّر اللغة."
keywords:
  - useIntlayer
  - القاموس
  - Intlayer
  - intlayer
  - Internationalization
  - توثيق
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "يمكن أن تكون الوسيطة الثانية لكل hook قراءة دالة تُرجع الـ locale أو المحدد"
  - version: 8.9.0
    date: 2026-05-04
    changes: "تحديث استخدام واجهة برمجة تطبيقات useIntlayer في Solid للوصول المباشر إلى الخصائص"
  - version: 8.0.0
    date: 2026-01-21
    changes: "توحيد التوثيق لجميع الصادرات"
author: aymericzip
---

# توثيق hook useIntlayer

يتيح الـ `useIntlayer` hook استرجاع المحتوى المحلي من قاموس باستخدام مفتاحه. في Solid، يعيد هذا الـ hook دالة **accessor** تفاعلية تقوم بالتحديث تلقائيًا عند تغيير الـ locale.

## الاستخدام

```tsx
import { useIntlayer } from "solid-intlayer";

tsx;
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

الهوك يقوم بالمهام التالية:

1. **كشف اللغة**: يستخدم اللغة الحالية من سياق `IntlayerProvider`.
2. **حقن القاموس**: يحقن تلقائيًا محتوى القاموس المقابل للمفتاح المزوَّد، باستخدام التصريحات المُحسّنة التي يولدها مجمّع Intlayer.
3. **التفاعلية**: يعيد accessor من Solid (`Accessor<T>`) يعاد تقييمه تلقائيًا عند تغيّر الحالة العامة للّغة.
4. **معالجة الترجمة**: يقوم بتحديد المحتوى بناءً على الـ locale المكتشف، مع معالجة أي تعريفات مثل `t()` و `enu()`، وما إلى ذلك، الموجودة داخل القاموس.

## المعلمات

- **key**: المفتاح الفريد للقاموس (كما هو معرف في ملفات إعلان المحتوى الخاصة بك).
- **localeOrSelector** (اختياري): locale، أو محدد (`{ variant }`، `{ item }`، مع `locale` اختياريًا)، أو دالة تُرجع أحدهما.

## محدد تفاعلي

يُنفَّذ جسم مكوّن Solid مرة واحدة. لتتبّع signal، مرّر دالة: يستدعيها الـ hook داخل نطاقه التفاعلي، فيتحدّث المحتوى عند تغيّر الـ signal.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## القيمة المرجعة

دالة accessor (`() => Content`) تُعيد المحتوى المحلي.
