---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: توثيق دالة getIntlayerAsync | intlayer
description: "استخدم getIntlayerAsync لتحميل محتوى قاموس وقراءته للغة واحدة فقط، دون تضمين اللغات الأخرى في الحزمة."
keywords:
  - getIntlayerAsync
  - dictionary
  - dynamic import
  - metadata
  - bundle optimization
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayerAsync
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "مُهمَل: استخدم await getIntlayer بدلاً منه"
  - version: 9.5.12
    date: 2026-09-28
    changes: "عند غياب locale، تنتظر locale الطلب (headers و cookies في Next.js)"
  - version: 9.4.0
    date: 2026-08-23
    changes: "التوثيق الأولي"
author: aymericzip
---

# التوثيق: دالة `getIntlayerAsync` في `intlayer`

> **مُهمَل منذ الإصدار v9.11.** يمكن الآن انتظار [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md#انتظار-المحتوى-باستخدام-await) باستخدام `await`، ويحمّل لغة واحدة بالطريقة نفسها. استبدل `await getIntlayerAsync("app", locale)` بـ `await getIntlayer("app", locale)`. يستمر `getIntlayerAsync` في العمل.

## الوصف

تقوم دالة `getIntlayerAsync` باختيار قاموس واحد حسب مفتاحه وحل محتواه للغة معينة، **محملة تلك اللغة وحدها**.

إنها النظير غير المتزامن لـ [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md)، مخصصة للأماكن التي يتم فيها قراءة القاموس خارج العرض، منشئات `head` / metadata للمسار، loaders، server functions.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md)

حيث يسحب `getIntlayer` القاموس المدمج الذي يحتوي على كل لغة، فإن [إضافات البناء وتحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) (`@intlayer/babel`, `@intlayer/swc`) تعيد كتابة هذا الاستدعاء إلى `getDictionaryAsync(loaderMap, key, locale)`، مشيرة إلى أجزاء كل لغة في `.intlayer/dynamic_dictionaries/`. وبالتالي، يحمل bundle فقط اللغة المطلوبة فعلياً.

- [إضافات البناء وتحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)

بدون هذه البرامج المساعدة، بناء غير محسّن، يتم حل الاستدعاء من خلال سجل القاموس المتزامن بدلاً من ذلك: نفس المحتوى، بدون تقسيم اللغة.

**الميزات الرئيسية:**

- نفس المفاتيح المكتوبة والمحددات والمحتوى المُرجع مثل `getIntlayer`
- يحمل فقط جزء اللغة المطلوب في الإنشاءات المحسّنة
- الاستدعاءات المتزامنة لنفس الجزء تشارك تحميلاً واحداً
- آمن للاستخدام في منشئات `async` metadata و loaders و server functions

## توقيع الدالة

```typescript
getIntlayerAsync(
  key: DictionaryKeys,                        // مطلوب
  localeOrSelector?: LocalesValues | DictionarySelector, // اختياري
  plugins?: Plugins[]                         // اختياري
): Promise<DeepTransformContent<...>>
```

## المعاملات

- `key: DictionaryKeys`
  - **الوصف**: مفتاح القاموس المراد قراءته، كما هو معرّف في ملفات المحتوى الخاصة بك.
  - **النوع**: `DictionaryKeys`، اتحاد لكل مفتاح قاموس معلن.
  - **مطلوب**: نعم

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **الوصف**: الإعدادات المحلية لتفسير المحتوى بها، أو كائن محدد لـ [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md).
    - `'fr'`: إعدادات محلية
    - `{ item: 2 }`: عنصر [مجموعة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/collections.md) (تجاهل `item` للحصول على كل عنصر كمصفوفة)
    - `{ variant: 'black-friday' }`: [متغير](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md) مسمى (تجاهل للحصول على الإعدادات `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: متغير منظم
    - أي محدد يمكن أن يحمل إعدادات محلية: `{ item: 2, locale: 'fr' }`
  - **النوع**: `LocalesValues | DictionarySelector`
  - **مطلوب**: لا (اختياري). عند حذفها، تُحل كما في [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md) (locale الطلب، ثم locale المخزنة، ثم `defaultLocale`). ولأنها غير متزامنة، يمكنها أيضًا انتظار locale الطلب عندما لا يمكن قراءتها إلا بشكل غير متزامن: في Server Components الخاصة بـ Next.js و`generateMetadata` و route handlers، تقرأ `headers()` و`cookies()` الخاصة بالطلب، مثل `getLocale()` من `next-intlayer/server`. تنقل هذه القراءة المسار إلى العرض الديناميكي، لذلك لا تحدث إلا إذا لم يوفر `IntlayerProvider` الـ locale مسبقًا.

- `plugins: Plugins[]`
  - **الوصف**: محولات عقدة مخصصة تحل محل مكونات المُفسّر الأساسية. للاستخدام المتقدم فقط.
  - **النوع**: `Plugins[]`
  - **مطلوب**: لا (اختياري)

### المخرجات

- **النوع**: `Promise<Content>`، وعد يتم حله إلى المحتوى المفسر للقاموس، مكتوب من إعلانك.

## مثال الاستخدام

### الاستخدام الأساسي

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayerAsync } from "intlayer";

const { title } = await getIntlayerAsync("app", "fr"); // "Bonjour"
```

## `getIntlayer` مقابل `getIntlayerAsync`

|                  | [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md) | `getIntlayerAsync`                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| الإرجاع           | المحتوى                                                                                                         | وعد بالمحتوى                           |
| القاموس المحمّل   | القاموس المدمج (جميع اللغات)                                                                                    | جزء اللغة المطلوبة فقط                 |
| الأنسب للـ        | العرض، مسارات الكود المتزامنة                                                                                   | البيانات الوصفية، المحملات، دوال الخادم |
| هل يتطلب plugin؟ | لا                                                                                                               | لا، تقسيم كل لغة يتطلب build plugins    |

كلاهما يقبل نفس المعاملات ويعيد نفس المحتوى: التبديل من أحدهما إلى الآخر يغير فقط **متى** و**كم** يتم تحميله.

## الوظائف ذات الصلة

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md)
- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getDictionaryAsync.md)
- [`getLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getLocale.md)

## TypeScript

```typescript
function getIntlayerAsync<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): Promise<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;
```
