---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "الترحيل من Lingui إلى Intlayer"
description: "رحّل تطبيق React من Lingui إلى Intlayer خطوة بخطوة. تستمر ماكروهات Lingui وuseLingui و<Trans> في العمل مع compat adapter ‏@intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "إعداد الماكرو عبر `@rolldown/plugin-babel` لـ `@vitejs/plugin-react` 6. قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# الترحيل من Lingui إلى Intlayer

## لماذا الترحيل من Lingui إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الـ bundle">

يحمّل Lingui كتالوجًا مُصرَّفًا واحدًا لكل locale يضم كل رسائل التطبيق. يقسّم Intlayer المحتوى حسب القاموس ولا يرسل إلا ما تستخدمه كل صفحة.

في بناء TanStack Start (React) ثابت، تنزّل الصفحة **135.0 KB** من JavaScript بعد gzip مع `react-intlayer`، مقابل 181.6 KB مع Lingui. وعند تقسيم المحتوى حسب الصفحة والـ locale تصبح صفحة Lingui أخف: 121.8 KB مقابل 127.8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)).

</Accordion>
<Accordion header="سهولة الصيانة">

قواميس Intlayer **مُنمَّطة بالكامل** ويمكن وضعها بجوار المكوّنات التي تستخدمها. لا توجد خطوة `compile` يجب تذكرها: تبني إضافة الـ bundler القواميس، ولا تحتاج ملفات `.content.ts` إلى `extract` أيضًا.

</Accordion>
<Accordion header="وكيل الذكاء الاصطناعي">

المحتوى الموضوع بجوار المكوّنات **يقلل السياق المطلوب** للنماذج اللغوية الكبيرة. يوفر Intlayer أداة **CLI** لاختبار الترجمات الناقصة، و**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**، و**[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)** و**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**.

</Accordion>
<Accordion header="الأتمتة">

ترجم الرسائل الناقصة في خط CI/CD باستخدام النموذج اللغوي الذي تختاره، أو في الخلفية عبر [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

</Accordion>
<Accordion header="التوسع مع غير المطورين">

يوفر Intlayer **[محررًا مرئيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)** قابلًا للاستضافة الذاتية و**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)** ليتمكن المترجمون وكتّاب المحتوى من تعديل المحتوى في الوقت الفعلي.

</Accordion>
</AccordionGroup>

> لفهم أصل هذه المكتبات، اقرأ [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md).

## استراتيجيات الترحيل

1. **Compat adapter (موصى به للتطبيقات القائمة)**: ثبّت `@intlayer/lingui`. يعرض نفس واجهة API الخاصة بـ `@lingui/core` و`@lingui/react` (`i18n` و`setupI18n` و`I18nProvider` و`useLingui` و`Trans`) ويقدم الرسائل من قواميس Intlayer. تُصرَّف ماكروهاتك (`` t`…` `` و`<Trans>` و`msg` و`plural`) تمامًا كما كانت.
2. **الترحيل الكامل**: استبدل استدعاءات Lingui تدريجيًا بـ `useIntlayer` وملفات `.content.ts` بجوار مكوّناتك.

## جدول المحتويات

<TOC/>

## الترحيل السريع

<Steps>
<Step number={1} title="إعداد سريع باستخدام `intlayer init`">

شغّل الأمر `init` في جذر مشروعك:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

يكتشف الأمر Lingui ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّل `@intlayer/lingui`
- ينقل Lingui إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يوجّه استيراد إضافة Vite الخاصة بـ Lingui إلى `@intlayer/lingui/plugin`
- لا يغيّر مساراتك ولا الـ providers ولا الـ layouts

مع `--interactive`، يمكنك أيضًا إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة لإنهاء الترحيل السريع.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

ثبّت حزم Intlayer ومحول التوافق:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> أبقِ `@lingui/core` و`@lingui/react` (≥ 6.3) وإضافة الماكرو (`@lingui/babel-plugin-lingui-macro` أو `@lingui/swc-plugin`) مثبّتة. تستمر الماكروهات في العمل، وتوفر حزم Lingui أنواع TypeScript.

</Step>
<Step number={3} title="إعداد Intlayer">

يقرأ Intlayer كتالوجات Lingui كمصدر للحقيقة. مع التخطيط الافتراضي لـ Lingui (`src/locales/{locale}/messages.po`)، وجّه قاعدة محتوى إليها:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="استخدام كتالوجات JSON">

مع `@lingui/format-json`، وجّه القاعدة إلى ملفات JSON:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> استخدم معرّفات رسائل صريحة (`t({ id: "hero.title", message: "Welcome" })` أو `<Trans id="hero.title">`). لا تُحلّ المعرّفات المولّدة من النص المصدر مقابل الكتالوجات.

</Step>
<Step number={4} title="استبدال إضافة Vite الخاصة بـ Lingui">

استبدل `@lingui/vite-plugin` بـ `@intlayer/lingui/plugin`. يبقى الاسم `lingui()`: تشغّل الإضافة بناء Intlayer وتنشئ أسماء مستعارة من `@lingui/core` و`@lingui/react` إلى `@intlayer/lingui`، دون أي تغيير في ملفات المصدر.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> أبقِ إضافة الماكرو داخل إضافة React (Babel أو `@lingui/swc-plugin`)، حتى تُصرَّف الماكروهات إلى استدعاءات `i18n._()` قبل أن يحلّها Intlayer.

لا يحتوي `@vitejs/plugin-react` 6 (Vite 8) على خيار `babel`. شغّل إضافة الماكرو عبر `@rolldown/plugin-babel` بدلًا من ذلك:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> تقرأ إضافة الماكرو الملف `lingui.config.js` وتفشل بدونه: احتفظ بهذا الملف، حتى لو لم تعد بحاجة إلى `lingui compile`.

</Step>
</Steps>

تستمر مكوّناتك في العمل دون تغيير:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

يظل تبديل الـ locale عبر `i18n.activate(locale)`، الذي يحدّث كل مستخدم لـ `useLingui()`.

## الترحيل الكامل

<Steps>
<Step number={5} title="إزالة تحميل الكتالوجات وقت التشغيل" isOptional={true}>

تأتي الرسائل الآن من قواميس Intlayer المُصرَّفة وقت البناء. تعمل استدعاءات `i18n.load()` / `i18n.loadAndActivate()` كـ fallback فقط، ويعرض `i18n.load()` تحذيرًا في وضع التطوير. استبدلها بـ `i18n.activate(locale)` وأزل خطوة `lingui compile`. احتفظ بـ `lingui extract` لجمع معرّفات الرسائل الجديدة.

</Step>
<Step number={6} title="إعادة تسمية الـ imports صراحةً (اختياري)" isOptional={true}>

تتولى إضافة Vite الأسماء المستعارة بالفعل. لجعل الاعتمادية صريحة:

| قبل                                                | بعد                                                   |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="نقل المحتوى إلى ملفات .content.ts" isOptional={true}>

يمكن للمكوّنات الجديدة استخدام محتوى Intlayer الأصلي جنبًا إلى جنب مع استدعاءات Lingui الحالية:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="تفعيل الترجمة بالذكاء الاصطناعي" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

تُكتب الترجمات المكتملة في كتالوجات Lingui الخاصة بك. راجع [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لإعداد الذكاء الاصطناعي.

</Step>
</Steps>

## ما يمكنك حذفه بعد الترحيل

| الملف / النمط                                  | لماذا لم يعد مطلوبًا                              |
| ---------------------------------------------- | ------------------------------------------------ |
| `i18n.load()` / imports الديناميكية للكتالوجات | يصرّف Intlayer القواميس ويحمّلها.                  |
| `lingui compile` والكتالوجات `.js` المُصرَّفة     | يبني Intlayer القواميس مباشرةً من كتالوجاتك.      |
| `@lingui/vite-plugin`                          | حلّ محله `lingui()` من `@intlayer/lingui/plugin`. |

## إعداد TypeScript

أدرج الأنواع المولّدة في `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## إعداد Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا تعرض رسائل Lingui النص المصدري بعد الترحيل إلى Intlayer؟">

في أغلب الأحيان لا تملك الرسالة معرّفًا صريحًا. لا تُحل المعرّفات التي يولّدها Lingui من النص المصدري مقابل الكتالوجات، لذا يعود المحوّل إلى الرسالة المصدرية. اكتب `t({ id: "hero.title", message: "Welcome" })` أو `<Trans id="hero.title">`، ثم شغّل `lingui extract` لتحديث الكتالوجات.

</Question>

<Question title="هل ما زلت بحاجة إلى lingui extract وlingui compile بعد الترحيل؟">

أبقِ `lingui extract`: فهو ما زال يجمع معرّفات الرسائل الجديدة في كتالوجاتك. استغنِ عن `lingui compile`، لأن Intlayer يبني القواميس من كتالوجات PO أو JSON مباشرة. وأبقِ أيضًا `lingui.config.js` وplugin الماكرو، لأن الماكرو ما زال يجب أن يُصرَّف إلى استدعاءات `i18n._()`.

</Question>

<Question title="كيف أستخدم @intlayer/lingui مع Vite 8 و@vitejs/plugin-react 6؟">

ألغى الإصدار 6 من `@vitejs/plugin-react` خيار `babel`، لذا شغّل plugin ماكرو Lingui عبر `@rolldown/plugin-babel` وأضف `lingui()` من `@intlayer/lingui/plugin` بعده:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Lingui compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/lingui.md)
- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [Intlayer مع Vite وReact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)
- [المحرر المرئي لـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
