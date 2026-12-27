---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "الترحيل من react-intl (FormatJS) إلى Intlayer"
description: "رحّل تطبيق React من react-intl إلى Intlayer خطوة بخطوة. تستمر useIntl وFormattedMessage وكل مكوّنات Formatted* في العمل مع compat adapter ‏@intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# الترحيل من react-intl (FormatJS) إلى Intlayer

## لماذا الترحيل من react-intl إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الـ bundle">

مع react-intl، تُمرَّر كل رسائل الـ locale إلى `IntlProvider`، فتحمل كل صفحة الكتالوج كاملًا. يحمّل Intlayer فقط المحتوى الذي تحتاجه كل صفحة. في تطبيق TanStack Start (React) يضم 10 صفحات و10 لغات، وفي الوضع الثابت، تنزّل الصفحة **135.0 KB** من JavaScript (بعد gzip) مع `react-intlayer`، مقابل 196.7 KB مع `react-intl` و117.3 KB دون مكتبة i18n. عند تقسيم المحتوى حسب الصفحة واللغة، يضيق الفارق إلى 127.8 مقابل 132.9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)). هذه الأرقام تخص واجهة `react-intlayer` الأصلية (الخطوة 7). لم يُقَس المحوّل `@intlayer/react-intl`، والمحولات المقاسة لمكتبات أخرى (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) لا تبلغ هذه الأرقام.

![حجم JavaScript المنزّل لكل صفحة مع 13 إعداد i18n لـ TanStack Start، بوضعي static و scoped dynamic: من 120.8 كيلوبايت مع lingo.dev إلى 199.3 كيلوبايت مع @intlayer/use-intl، مقابل 117.3 كيلوبايت بدون i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="سهولة الصيانة">

معرّفات الرسائل **مُنمَّطة** وفق قواميسك عند الاستيراد من `@intlayer/react-intl` (الخطوة 6): تفشل المعرّفات غير الصالحة في فحص الأنواع. يمكن وضع المحتوى بجوار المكوّنات التي تستخدمه.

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

1. **Compat adapter (موصى به للتطبيقات القائمة)**: ثبّت `@intlayer/react-intl`. يعرض نفس واجهة API الخاصة بـ `react-intl` (`IntlProvider` و`useIntl` و`FormattedMessage` و`FormattedNumber` و`FormattedDate` و`defineMessages` و`createIntl`…) ويقدم الرسائل من قواميس Intlayer. تعمل ICU MessageFormat والجموع وselect ووسوم النص المنسّق كما كانت.
2. **الترحيل الكامل**: استبدل استدعاءات react-intl تدريجيًا بـ `useIntlayer` وملفات `.content.ts` بجوار مكوّناتك.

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

يكتشف الأمر `react-intl` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّل `@intlayer/react-intl`
- ينقل `react-intl` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يضيف `reactIntl()` إلى `vite.config.ts`
- لا يغيّر مساراتك ولا الـ providers ولا الـ layouts

مع `--interactive`، يمكنك أيضًا إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة، ثم تابع مع الخطوة 5.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

ثبّت حزم Intlayer ومحول التوافق:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> أبقِ `react-intl` مثبّتًا: يعلنه المحوّل كـ peer dependency ويستخدم أنواعه (يكفي `devDependencies`).

</Step>
<Step number={3} title="إعداد Intlayer">

وجّه قاعدة محتوى إلى ملفات رسائلك الحالية. كتالوجات react-intl هي خرائط مسطّحة بمعرّفات منقّطة:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → القاموس `home`، المفتاح `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> يصبح الجزء الأول من كل معرّف (`home`) قاموسًا في Intlayer، فلا تحمّل كل صفحة إلا القواميس التي تستخدمها. وعندما يكتب Intlayer الترجمات، يحتفظ الملف ببنيته المسطّحة.

</Step>
<Step number={4} title="إضافة إضافة Vite">

تشغّل `reactIntl()` بناء Intlayer وتنشئ اسمًا مستعارًا من `react-intl` إلى `@intlayer/react-intl`، دون أي تغيير في ملفات المصدر.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> تستخدم bundler آخر؟ أعد تسمية الـ imports إلى `@intlayer/react-intl` (انظر الخطوة 6) واستخدم إضافة Intlayer الخاصة بالـ bundler، مثل `withIntlayer` من `next-intlayer/server` لـ Next.js.

</Step>
<Step number={5} title="التوقف عن تمرير الرسائل إلى IntlProvider">

يستمر `IntlProvider` في العمل، لكن Intlayer هو من يحمّل الرسائل الآن. أزل الخاصية `messages` واستيراد الكتالوج:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> إذا استمر تمرير `messages` فسيتم تجاهله وسيُعرض تحذير في وضع التطوير.

</Step>
</Steps>

تستمر مكوّناتك في العمل دون تغيير (لمعرّفات مُنمَّطة، انظر الخطوة 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## الترحيل الكامل

<Steps>
<Step number={6} title="إعادة تسمية الـ imports صراحةً (اختياري)" isOptional={true}>

تتولى إضافة Vite الأسماء المستعارة بالفعل. أعد تسمية الـ imports لجعل الاعتمادية صريحة ولتنميط معرّفات الرسائل وفق قواميسك:

| قبل                                             | بعد                                                       |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="نقل المحتوى إلى ملفات .content.ts" isOptional={true}>

يمكن للمكوّنات الجديدة استخدام محتوى Intlayer الأصلي جنبًا إلى جنب مع استدعاءات react-intl الحالية:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

تُكتب الترجمات المكتملة في ملفات JSON الخاصة بك. راجع [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لإعداد الذكاء الاصطناعي.

</Step>
</Steps>

## ما يمكنك حذفه بعد الترحيل

| الملف / النمط                              | لماذا لم يعد مطلوبًا                                        |
| ------------------------------------------ | ---------------------------------------------------------- |
| الخاصية `messages` وتحميل الكتالوج         | يصرّف Intlayer القواميس ويحمّلها.                            |
| خطوة `formatjs compile`                    | يحلّل Intlayer رسائل ICU مباشرةً من ملفات JSON.              |
| توليد المعرّفات عبر `babel-plugin-formatjs` | استخدم معرّفات صريحة مفصولة بنقاط حتى يقابل كل معرّف قاموسًا. |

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

<Question title="لماذا تختفي رسائل react-intl بعد الترحيل إلى Intlayer؟">

تحقق من معرّفات الرسائل. يحدد الجزء الأول قبل النقطة اسم القاموس، لذا يقرأ `home.title` الحقل `title` في `home`. المعرّفات التي يولّدها `babel-plugin-formatjs` هي تجزئات (hashes) لا تطابق أي إدخال في كتالوجاتك. امنح كل رسالة معرّفًا صريحًا بنقاط. تعود الرسالة المفقودة إلى `defaultMessage`، ثم إلى المعرّف.

</Question>

<Question title="هل يمكنني الترحيل من react-intl في مشروع Next.js أو Webpack؟">

نعم، مع خطوة إضافية واحدة. لا يغطي `reactIntl()` إلا Vite، لذا في غيره أعد تسمية الاستيرادات من `react-intl` إلى `@intlayer/react-intl` وأضف plugin الخاص بـ Intlayer لأداة الحزم لديك لبناء القواميس، مثل `withIntlayer` من `next-intlayer/server` لـ Next.js.

</Question>

<Question title="هل أبقي IntlProvider بعد الترحيل من react-intl؟">

نعم. ما زال `IntlProvider` يمنح المكونات اللغة وإعدادات التنسيق، فاستمر في تمرير `locale` و`defaultLocale`. تختفي خاصية `messages` فقط: يحمّل Intlayer الرسائل من قواميسه، ويتجاهل الخاصية ويُصدر تحذيرًا أثناء التطوير. يمكنك بعدها حذف الكود الذي كان يستورد كتالوجًا لكل لغة.

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-intl.md)
- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [Intlayer مع Vite وReact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)
- [الترحيل من react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_react-i18next_to_intlayer.md)
- [المحرر المرئي لـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
