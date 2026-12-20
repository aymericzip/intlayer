---
createdAt: 2026-01-21
updatedAt: 2026-12-19
priority: 5
title: توثيق مكوّن Vite الخاص بـ intlayer | vite-intlayer
description: اطلع على كيفية استخدام مكوّن intlayer لحزمة vite-intlayer
keywords:
  - intlayer
  - vite
  - plugin
  - Intlayer
  - intlayer
  - التدويل
  - توثيق
slugs:
  - doc
  - packages
  - vite-intlayer
  - intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "لم يعد المترجم يحتاج إلى `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "إضافة الخيار `navigation`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "تهيئة المستند"
author: aymericzip
---

# توثيق مكوّن Vite الخاص بـ intlayer

يقوم مكوّن Vite `intlayer` بدمج إعدادات Intlayer في عملية البناء. يتعامل مع اختصارات القواميس (dictionary aliases)، ويشغّل مراقب القواميس في وضع التطوير، ويجهّز القواميس للبناء.

## الاستخدام

```ts
// ملف vite.config.ts
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

## الخيارات

```ts
import type { IntlayerPluginOptions } from "vite-intlayer";
```

`IntlayerPluginOptions` يوسع `GetConfigurationOptions` (انظر `@intlayer/config`) مع الحقول الإضافية التالية:

| الخيار          | النوع                           | القيمة الافتراضية | الوصف                                                                                                                                                                                                                                                                                              |
| --------------- | ------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `compatCallers` | `CompatCallerConfig[]`          | `[]`             | أنماط استدعاء إضافية لحزم compat-adapter (مثل `@intlayer/react-i18next`). يتم تمريرها إلى محلل استخدام الحقول في وقت البناء.                                                                                                                                                                       |
| `proxy`         | `{ ignore?: (req) => boolean }` | `undefined`      | خيارات يتم تمريرها إلى وكيل توجيه المنطقة المرفقة. استخدم `ignore` لاستبعاد المسارات المحددة (مثل مسارات API) من توجيه المنطقة.                                                                                                                                                                     |
| `navigation`    | `NavigationAlias[]`             | `undefined`      | يكيّف روابط الموجّه ودوال التنقل مع اللغة دون تغيير عبارات import. الإعدادات المسبقة: `tanstackRouterNavigation()`, `reactRouterNavigation()`, `vueRouterNavigation()`, `solidRouterNavigation()`, `svelteKitNavigation()`, `preactIsoNavigation()`, `nextNavigation()` (`vite-intlayer/navigation`). |

يتم تمرير جميع الخيارات الأخرى (`override`, `configFile`, …) مباشرة إلى `getConfiguration()`.

### أمثلة

#### تجاهل مسارات API من توجيه اللغة

```ts fileName="vite.config.ts"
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

#### مع مسار ملف config مخصص

```ts
export default defineConfig({
  plugins: [
    intlayer({
      configFile: "./config/intlayer.config.ts",
    }),
  ],
});
```

#### مع استدعاءات compat-adapter

```ts
import { intlayer } from "vite-intlayer";
import { reactI18nextCallerConfig } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [
    intlayer({
      compatCallers: [reactI18nextCallerConfig],
    }),
  ],
});
```

## ما يفعله البرنامج الإضافي

### 1. تحضير القاموس

قبل بدء البناء (وكل ساعة واحدة في بيئة التطوير)، يستدعي `intlayer` الدالة `prepareIntlayer` لترجمة جميع ملفات `.content.ts` إلى قواميس JSON محسنة مخزنة في `.intlayer/`.

### 2. أسماء مستعارة للوحدات

يضيف البرنامج الإضافي أسماء مستعارة لحل Vite بحيث يتم حل `import { myDict } from 'intlayer/dictionaries/my-dict'` إلى ملف JSON مترجم على القرص. تستخدم عمليات بناء SSR `ssr.noExternal` للتأكد من أن جميع حزم `@intlayer/*` موجودة مع تطبيق الأسماء المستعارة.

### 3. مراقب خادم التطوير

في وضع التطوير، يتم بدء مراقب `chokidar`. عند تغيير ملف `.content.ts`، يتم إعادة تجميع القواميس وينتشر تحديث Vite's HMR إلى المتصفح.

### 4. وسيط توجيه المنطقة المدمج (v9+)

منذ إصدار Intlayer v9، يتم تسجيل middleware `intlayerProxy` تلقائياً داخل `intlayer()`. يتعامل مع:

- كشف المنطقة من بادئة URL والكوكيز ورأس `Accept-Language`.
- إعادة توجيه 301 عندما لا تتطابق المنطقة المكتشفة مع عنوان URL الحالي.
- إعادة كتابة URL داخلية بحيث يرى الإطار معامل المسار `[locale]` الصحيح.

يتم التحكم في الوسيط بواسطة `routing.enableProxy` (الافتراضي `true`) في إعدادات Intlayer الخاصة بك. لتعطيله بالكامل:

```ts fileName="intlayer.config.ts"
import { defineConfig } from "intlayer";

export default defineConfig({
  routing: { enableProxy: false },
});
```

لتخصيص سلوك الوسيط دون استدعاء `intlayerProxy()` منفصل، مرر خيارات `proxy` إلى المكون الإضافي الرئيسي:

```ts
intlayer({ proxy: { ignore: (req) => req.url?.startsWith("/api") } });
```

راجع [وثائق intlayerProxy](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/intlayerProxy.md) للحصول على مرجع سلوك التوجيه الكامل.

- [وثائق intlayerProxy](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/intlayerProxy.md)

### 5. مجمِّع مرفق (v9+)

يسجّل `intlayer()` تلقائيًا `intlayerCompiler` عندما تكون قيمة `compiler.enabled` في إعداد Intlayer هي `true`. يستخرج المترجم إعلانات المحتوى المكتوبة مباشرة في ملفات المكوّنات ويكتبها حيث تشير [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)، وافتراضيًا في `./{{fileName}}.content.ts`. راجع [وثائق intlayerCompiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/intlayerCompiler.md).

- [وثائق intlayerCompiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/intlayerCompiler.md)

### 6. تحسينات البناء

أثناء بناء الإنتاج، تضيف الإضافة:

- **intlayerOptimize** – تحويل Babel الذي يعيد كتابة `useIntlayer('key')` → `useDictionary(hash)` وحقن واردات JSON المباشرة.
- **intlayerPrune** – يزيل حقول المحتوى غير المستخدمة من قاموس JSON.
- **intlayerMinify** – يضغط قاموس JSON ويمكن أن يعيد تسمية أسماء الحقول اختياريًا.

هذه غير نشطة في وضع التطوير.

## الأسماء المستعارة المهجورة

| الصادرات المهجورة | البديل     |
| ----------------- | ---------- |
| `intlayerPlugin`  | `intlayer` |
| `intLayerPlugin`  | `intlayer` |
