---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: توثيق دالة getIntlayer | intlayer
description: "استخدم getIntlayer لقراءة محتوى قاموس للغة معيّنة في أي مكان، بشكل متزامن أو باستخدام await لتحميل لغة واحدة فقط عند الطلب."
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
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
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "يمكن انتظار النتيجة باستخدام await لتحميل لغة واحدة عند الطلب، بديلاً عن getIntlayerAsync"
  - version: 9.5.12
    date: 2026-09-28
    changes: "عند غياب locale، تُحل locale الطلب أو locale المخزنة قبل locale الافتراضية"
  - version: 9.4.0
    date: 2026-08-23
    changes: "التوثيق الأولي"
author: aymericzip
---

# Documentation: دالة `getIntlayer` في `intlayer`

## الوصف

تقوم دالة `getIntlayer` باختيار قاموس واحد من خلال مفتاحه وتعيد محتواه المُفسَّر للغة محددة. وهي النظير المستقل عن الإطار (framework-agnostic) للربط `useIntlayer`: نفس المحتوى، نفس المحددات، لكنها قابلة للاستخدام في أي مكان لا يتوفر فيه سياق React، نصوص Node، دوال الخادم، محملات المسارات، منشئو البيانات الوصفية، معالجات Express/Fastify، الاختبارات.

تقرأ القواميس التي تم إنشاؤها بواسطة Intlayer في `.intlayer/`، لذا فإن وسيط `key` له نوع ويتم إكمال سيارته تلقائياً من إعلانات المحتوى الخاصة بك، والكائن المُعاد له نوع كامل حتى كل ورقة.

**الميزات الرئيسية:**

- مفاتيح قاموس مكتوبة ومحتوى مُعاد مكتوب
- تفسير كل عقدة محتوى (`t()`، `enu()`، `cond()`، `insert()`، `nest()`، `md()`، `html()`، `file()`، `gender()`)
- قبول لغة أو كائن محدد (مجموعات، متغيرات)
- قراءة متزامنة، أو باستخدام await لتحميل لغة واحدة عند الطلب
- يتم حفظ النتائج في الذاكرة لكل `key + locale + selector`
- الرجوع إلى وكيل آمن في وضع التطوير عندما يكون القاموس مفقوداً، بدلاً من توقف البرنامج

## توقيع الدالة

```typescript
getIntlayer(
  key: DictionaryKeys,                        // مطلوب
  localeOrSelector?: LocalesValues | DictionarySelector, // اختياري
  plugins?: Plugins[]                         // اختياري
): AwaitableContent<DeepTransformContent<...>>
```

## المعاملات

- `key: DictionaryKeys`
  - **الوصف**: مفتاح القاموس المراد قراءته، كما هو معلّن في ملفات المحتوى الخاصة بك.
  - **النوع**: `DictionaryKeys`، اتحاد كل مفاتيح القاموس المعلنة.
  - **مطلوب**: نعم

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **الوصف**: اللغة المراد تفسير المحتوى بها، أو كائن محدد لـ [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md).
    - `'fr'`: لغة
    - `{ item: 2 }`: عنصر [مجموعة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/collections.md) (حذف `item` للحصول على كل عنصر كمصفوفة)
    - `{ variant: 'black-friday' }`: [متغير](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md) مسمى (حذف للحصول على المتغير `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: متغير منظم
    - أي محدد يمكنه أن يحمل لغة: `{ item: 2, locale: 'fr' }`
  - **النوع**: `LocalesValues | DictionarySelector`
  - **مطلوب**: لا (اختياري). عند حذفها، راجع [بدون locale](#بدون-locale).

- `plugins: Plugins[]`
  - **الوصف**: محولات عقدة مخصصة تحل محل مكونات المُفسّر الأساسية. للاستخدام المتقدم فقط؛ حذفها للحفاظ على السلوك الافتراضي.
  - **النوع**: `Plugins[]`
  - **مطلوب**: لا (اختياري)

### العودة

- **النوع**: محتوى القاموس المُفسَّر، مُكتَّب من تصريحك.
- **الوصف**: كائن يعكس حقل `content` من قاموسك، حيث تم حل كل عقدة Intlayer إلى قيمتها النهائية للغة المطلوبة. يمكن أيضًا انتظاره باستخدام `await`، فيُرجع كائن المحتوى العادي، راجع [انتظار المحتوى باستخدام await](#انتظار-المحتوى-باستخدام-await).

## مثال على الاستخدام

### الاستخدام الأساسي

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      ar: "مرحبا",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "fr"); // "Bonjour"
```

### بدون locale

عند عدم تمرير أي locale، لا تنتقل `getIntlayer` مباشرة إلى locale الافتراضية. بل تحل بالترتيب:

1. **locale الطلب الحالي**، على الخادم، عندما يعالجه تكامل من Intlayer: الـ middlewares `express-intlayer` و`fastify-intlayer` و`hono-intlayer` و`adonis-intlayer` و`elysia-intlayer`، والـ middlewares `remix-intlayer` و`astro-intlayer`، و`IntlayerProvider` / `setLocale` في React Server Components. يُحل كل طلب من ملفات cookies والـ headers الخاصة به، لذا لا يتشارك المستخدمون المتزامنون الـ locale أبدًا.
2. **locale المخزنة في المتصفح** (cookie، `localStorage`، `sessionStorage`)، وهي التي يحفظها مبدّل اللغة.
3. **`defaultLocale`** المعلنة في [الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // locale الطلب، وإلا المخزنة، وإلا الافتراضية
```

ينطبق الحل نفسه على `getDictionary`، وعلى الاستدعاءات التي تعيد كتابتها [إضافات البناء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)، وعلى `useIntlayer` / `useDictionaryDynamic` عند عرضها خارج provider. الـ locale الممررة صراحةً لها الأولوية دائمًا.

- [إضافات البناء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)

> `getIntlayer` ليست تفاعلية: بعد تغيير الـ locale، استدعها من جديد لقراءة الـ locale الجديدة. في صفحة معروضة على الخادم، يعرض الاستدعاء خارج أي provider الـ locale الافتراضية على الخادم والـ locale المخزنة في المتصفح، مما قد يسبب hydration mismatch. في هذه الحالة، أضف provider الخاص بإطار عملك أو مرّر الـ locale.

### انتظار المحتوى باستخدام await

يمكن انتظار نتيجة `getIntlayer` باستخدام `await`.

```ts
const content = getIntlayer("my-key", "fr"); // جلب المحتوى بالفرنسية، مع تضمين كل اللغات في الـ chunk الذي تحمّله الصفحة

const content = await getIntlayer("my-key", "fr"); // جلب المحتوى بالفرنسية عبر استيراد ديناميكي لتحميل اللغة المطلوبة فقط في الـ chunk
```

- **تُحمّل اللغة المطلوبة فقط.** بالنسبة إلى القواميس في [وضع الاستيراد](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md#وضع-الاستيراد-(import-mode)>) `dynamic` أو `fetch`، تعيد [ملحقات البناء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) كتابة `await getIntlayer(...)` و`getIntlayer(...).then(...)` و`Promise.all([getIntlayer(...), ...])` لتحميل الـ chunk الخاص بتلك اللغة من القاموس بدلاً من تضمين كل اللغات في الحزمة. أما الاستدعاءات الأخرى والقواميس في وضع `static` فتواصل قراءة القاموس المضمّن في الحزمة.

- [وضع الاستيراد](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md#وضع-الاستيراد-(import-mode)>)
- [ملحقات البناء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)

> استخدمه حيث يُقرأ المحتوى خارج التصيير: مولّدات البيانات الوصفية، و`head` الخاص بالمسارات، والمحمّلات، ووظائف الخادم.

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

اقرأ عدة قواميس بالتوازي باستخدام `Promise.all`، بدلاً من انتظار كل واحد على حدة:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> يُرجع `await` كائن محتوى عاديًا. تبقى القيمة المُرجعة بدون `await` قابلة للقراءة بشكل متزامن، لذا لا يتغير الكود الحالي.
>
> لتحويل نوع النتيجة (cast)، حوّل القيمة بعد انتظارها (`(await getIntlayer('doc-data', locale)) as Section`)، أو حوّلها إلى `PromiseLike<Section>` داخل `Promise.all`.

### داخل معالج الخادم

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### مع محدد (المجموعات والمتغيرات)

```typescript
import { getIntlayer } from "intlayer";

// عنصر مجموعة واحد
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// كل عنصر من المجموعة، كمصفوفة مرتبة
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// متغير مسمى
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## ملاحظات السلوك

### التخزين المؤقت

تُحفظ النتائج في ذاكرة تخزين مؤقت على مستوى الوحدة مفهرسة بـ `key + locale + selector`. استدعاء `getIntlayer("app", "fr")` بشكل متكرر يفسر القاموس مرة واحدة فقط ويعيد نفس الكائن بعد ذلك.

### القواميیس المفقودة

أثناء التطوير، طلب مفتاح لا توجد له قاموس مُنشأ يسجل تحذيراً مرة واحدة ويعيد بروكسي آمن للعودة: قراءة `content.title` تعطي السلسلة `"app.title"` بدلاً من رفع خطأ. هذا يحافظ على الصفحة قابلة للاستخدام بينما يتم إصلاح الإعلان المفقود. قم بتشغيل بناء Intlayer (أو خادم التطوير) حتى يتم إنشاء القاموس.

### حجم الحزمة

عند القراءة المتزامنة، يقرأ `getIntlayer` القاموس المدمج الذي يحتوي على **كل** لغة. في حزم العميل، تعيد [ملحقات البناء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) كتابة الاستدعاء بحيث يتم شحن المحتوى المطلوب فقط. لتحميل لغة واحدة عند الطلب، [انتظر الاستدعاء باستخدام await](#انتظار-المحتوى-باستخدام-await).

- [ملحقات البناء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)

## الدوال ذات الصلة

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** قابل للقراءة بشكل متزامن، ويُرجع المحتوى نفسه عند انتظاره */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```
