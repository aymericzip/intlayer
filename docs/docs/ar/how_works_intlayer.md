---
createdAt: 2024-08-12
updatedAt: 2026-12-23
priority: 8
title: "كيف يعمل Intlayer: نظرة عامة على البنية"
description: تعلم كيف يعمل Intlayer داخليًا. افهم البنية والمكونات التي تجعل Intlayer قويًا.
keywords:
  - Intlayer
  - كيف يعمل
  - الهندسة المعمارية
  - المكونات
  - العمليات الداخلية
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "ملفات الرسائل تُقرأ عبر قواعد المحتوى، وإضافات sync مهملة"
  - version: 9.11.0
    date: 2026-12-12
    changes: "استخدام `await getIntlayer` بدلًا من `getIntlayerAsync` المُهمَل"
  - version: 9.10.0
    date: 2026-12-07
    changes: "إضافة محولات التوافق، تجميع الحزم حسب الفئة، تحديث مخطط التبعيات، دمج @intlayer/editor-react في @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء التاريخ"
author: aymericzip
---

# كيف يعمل Intlayer

## جدول المحتويات

<TOC/>

## نظرة عامة

يدير Intlayer المحتوى على مستوى المكوّن: يمكنك الإعلان عنه في أي مكان في قاعدة الكود، مثلاً بجوار المكوّن الذي يستخدمه.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

يعثر Intlayer على جميع `ملفات إعلان المحتوى` أياً كان تنسيقها، ثم يولّد منها `القواميس`. يتم ذلك في خطوتين:

- خطوة البناء
- خطوة التفسير

![مسار البناء في Intlayer: تُترجم ملفات المحتوى إلى مجلد .intlayer الذي يقرأه تطبيقك عبر useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/build_flow.svg?raw=true)

### خطوة بناء القواميس

يمكن تنفيذ البناء بثلاث طرق:

- عبر CLI بالأمر `npx intlayer build`
- عبر [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- عبر plugin للتطبيق مثل [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/exports.md)، أو ما يقابله في [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/next-intlayer/exports.md). يبني القواميس عند تشغيل التطبيق (dev) أو بنائه (prod).

1. الإعلان عن ملفات المحتوى
   - تشمل التنسيقات TypeScript وJavaScript (ESM أو CommonJS) وJSON وYAML وMarkdown.
   - يمكن وضع الملفات في أي مكان في المشروع. تُسمّى افتراضياً `*.content.{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|yaml|yml|md|mdx}`. تغيّر [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) في [ملف التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md) الملفات التي تُقرأ.

2. توليد `القواميس`
   - تُولَّد القواميس من ملفات المحتوى، وتوضع افتراضياً في `.intlayer/dictionary`.
   - تُنتج بعدة تنسيقات لتلبية كل الاحتياجات وتحسين الأداء.

3. توليد أنواع القواميس

انطلاقاً من قواميسك، يولّد Intlayer أنواعاً ليتمكن تطبيقك من استخدامها.

- تأتي الأنواع من `ملفات إعلان المحتوى` وتُكتب افتراضياً في `.intlayer/types`.
- تتيح [module augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)، وهي ميزة في TypeScript، لـ Intlayer توسيع أنواعه، فيقترح محرر الكود الوسائط المتاحة والمطلوبة. تُضاف أنواع القواميس وأنواع تكوين اللغات إلى `types/intlayer.d.ts` الذي تستخدمه حزم أخرى. يجب أن يتضمن `tsconfig.json` المجلد `.intlayer/types`.

### خطوة تفسير القواميس

في تطبيقك، اقرأ المحتوى باستخدام الخطاف `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

يكتشف الخطاف اللغة ويعيد المحتوى المناسب لها. كما يفسر markdown ويدير صيغ الجمع وغير ذلك.

> للاطلاع على جميع ميزات Intlayer، اقرأ [وثائق القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [وثائق القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

## المحتوى البعيد

يمكنك الإعلان عن المحتوى محلياً ثم تصديره إلى Studio ليتمكن فريقك غير التقني من تعديله.

تقوم بعمليات push وpull للمحتوى بين Studio وتطبيقك، كما تفعل مع Git للكود.

بالنسبة إلى القواميس المنقولة إلى Studio، يجلب Intlayer القواميس البعيدة ويدمجها مع قواميسك المحلية. إذا كان مشروعك مكوّناً لذلك، يحدث هذا عند تشغيل التطبيق (dev) أو بنائه (prod).

## المحرر المرئي

يتيح [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)، المتوفر في الحزمة المستقلة `intlayer-editor`، تعديل المحتوى بصرياً.

- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)

![المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

- الخادم تطبيق Fastify. يجيب على طلبات العميل ويجعل محتوى تطبيقك (`dictionaries` والتكوين) متاحاً في جانب العميل.
- العميل تطبيق Preact يتيح لك التفاعل مع المحتوى عبر واجهة مرئية.

عند تفعيل المحرر، يغلّف `useIntlayer` كل سلسلة نصية في `IntlayerNode`. يتواصل هذا العنصر عبر `window.postMessage` مع المحرر المرئي الذي يعرض تطبيقك داخل iframe. يستمع المحرر إلى هذه الرسائل ويحاكي تفاعلاً حقيقياً مع المحتوى، فتعدّل النص في سياق تطبيقك.

## تحسين بناء التطبيق

يقلّل pluginان حجم الحزمة: `@intlayer/babel` و`@intlayer/swc`.

يحللان شجرة البنية المجردة (AST) لتطبيقك ويستبدلان استدعاءات دوال Intlayer بكود محسّن. فتستورد حزم الإنتاج القواميس المستخدمة فقط، مع تقسيم أفضل للأجزاء.

في بيئة التطوير، يستورد Intlayer القواميس بشكل ثابت من مكان مركزي، مما يبسّط تجربة التطوير.

اضبط `importMode = "dynamic"` في قسم `dictionary` من [التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md) لتحميل القواميس بالاستيراد الديناميكي. الخيار معطّل افتراضياً لتجنب المعالجة غير المتزامنة أثناء العرض.

- [التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

> `@intlayer/babel` متوفر افتراضياً في `vite-intlayer`.

> لا يُثبَّت `@intlayer/swc` افتراضياً مع `next-intlayer`، لأن plugins الخاصة بـ SWC ما زالت تجريبية في Next.js.

لمعرفة كيفية تكوين البناء، راجع [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

## الحزم

يتكون Intlayer من عدة حزم، لكل منها دور في عملية الترجمة. إليك تمثيلاً رسومياً لهذه الحزم:

<Tabs group="framework">
  <Tab label="React" value="react">

![حزم Intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![حزم Intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![حزم Intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![حزم Intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![حزم Intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![حزم Intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![حزم Intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![حزم Intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="الواجهة الخلفية" value="backend">

![حزم Intlayer: الواجهة الخلفية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="أدوات التطوير" value="dev-tools">

![حزم Intlayer: أدوات التطوير](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

تُستخدم حزمة `intlayer` في التطبيقات لإعلان المحتوى في ملفات المحتوى.

### أطر عمل الواجهة الأمامية (Frontend)

<Tabs group="framework">
  <Tab label="React" value="react">

تُستخدم حزمة `react-intlayer` لتفسير قواميس Intlayer وجعلها قابلة للاستخدام في تطبيقات React.

  </Tab>
  <Tab label="Next.js" value="nextjs">

تُستخدم حزمة `next-intlayer` كطبقة فوق `react-intlayer` لجعل قواميس Intlayer قابلة للاستخدام في تطبيقات Next.js. تتكامل مع الميزات الأساسية لجعل Intlayer يعمل في بيئة Next.js، مثل الوسيطات الخاصة بالترجمة، التوجيه، أو تكوين ملف `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

تُستخدم حزمة `vue-intlayer` لتفسير قواميس Intlayer وجعلها قابلة للاستخدام في تطبيقات Vue.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

تُستخدم حزمة `nuxt-intlayer` كوحدة Nuxt لجعل قواميس Intlayer قابلة للاستخدام في تطبيقات Nuxt. تدمج ميزات أساسية لجعل Intlayer يعمل في بيئة Nuxt، مثل وسيط الترجمة، التوجيه، أو تكوين ملف `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

تُستخدم حزمة `svelte-intlayer` لتفسير قواميس Intlayer وجعلها قابلة للاستخدام في تطبيقات Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

تُستخدم حزمة `solid-intlayer` لتفسير قواميس Intlayer وجعلها قابلة للاستخدام في تطبيقات Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

تُستخدم حزمة `preact-intlayer` لتفسير قواميس Intlayer وجعلها قابلة للاستخدام في تطبيقات Preact.

  </Tab>
  <Tab label="Angular" value="angular">

تُستخدم حزمة `angular-intlayer` لتفسير قواميس Intlayer وجعلها قابلة للاستخدام في تطبيقات Angular.

  </Tab>
  <Tab label="Astro" value="astro">

توفر حزمة `astro-intlayer` الأدوات اللازمة لدمج Intlayer في تطبيقات Astro. تقوم بتكوين التوجيه القائم على اللغة وإدارة القواميس.

  </Tab>
  <Tab label="Remix" value="remix">

توفر حزمة `remix-intlayer` الأدوات اللازمة لدمج Intlayer في تطبيقات Remix. تقوم بتكوين التوجيه القائم على اللغة وسياق جانب الخادم وإدارة القواميس.

  </Tab>
  <Tab label="React Native" value="react-native">

توفر حزمة `react-native-intlayer` أدوات تتكامل مع مكونات إضافية لـ Intlayer للعمل مع Metro bundler.

  </Tab>
  <Tab label="Lit" value="lit">

توفر حزمة `lit-intlayer` أدوات ومكونات لتفسير واستخدام قواميس Intlayer في تطبيقات Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

توفر حزمة `vanilla-intlayer` أدوات لدمج Intlayer في تطبيقات JavaScript العادية أو HTML أو PHP.

  </Tab>
</Tabs>

### أطر عمل الواجهة الخلفية (Backend)

<Tabs group="backend">
  <Tab label="Express" value="express">

تُستخدم حزمة `express-intlayer` لاستخدام Intlayer على واجهة خلفية Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

توفر حزمة `fastify-intlayer` ملحقًا لتطبيقات Fastify للتعامل مع التدويل (internationalization). تقوم باكتشاف الـ locale الخاص بالمستخدم وتزيّن كائن الطلب (request) بخصائص متعلقة بالتدويل.

  </Tab>
  <Tab label="Hono" value="hono">

توفر حزمة `hono-intlayer` وسيطًا (middleware) لتطبيقات Hono للتعامل مع التدويل. يقوم باكتشاف لغة المستخدم وملء كائن السياق.

  </Tab>
  <Tab label="Elysia" value="elysia">

توفر حزمة `elysia-intlayer` ملحقًا لتطبيقات Elysia للتعامل مع التدويل (internationalization). تقوم باكتشاف الـ locale الخاص بالمستخدم وتحقن كائن `intlayer` في سياق المسار.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

توفر حزمة `adonis-intlayer` وسيطًا لتطبيقات AdonisJS للتعامل مع التدويل. تكتشف لغة المستخدم وتوفر وظائف الترجمة.

  </Tab>
</Tabs>

### محولات التوافق (Compat Adapters)

تحافظ محولات التوافق على واجهة API لمكتبة i18n الحالية وتقدّمها من قواميس Intlayer، بحيث يمكنك الترحيل دون إعادة كتابة مكوناتك.

- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- توفّر حزمة `@intlayer/i18next` واجهة API الخاصة بـ `i18next` (`init`, `t`, `changeLanguage`). راجع [محول i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/i18next.md).
- توفّر حزمة `@intlayer/react-i18next` واجهة API الخاصة بـ `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). راجع [محول react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md).
- توفّر حزمة `@intlayer/next-i18next` واجهة API الخاصة بـ `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). راجع [محول next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- توفّر حزمة `@intlayer/next-intl` واجهة API الخاصة بـ `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). راجع [محول next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md).
- توفّر حزمة `@intlayer/use-intl` واجهة API الخاصة بـ `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). تعتمد حزمة `@intlayer/next-intl` عليها.

  </Tab>
  <Tab label="react-intl" value="react-intl">

توفّر حزمة `@intlayer/react-intl` واجهة API الخاصة بـ `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). راجع [محول react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

توفّر حزمة `@intlayer/vue-i18n` واجهة API الخاصة بـ `vue-i18n` (`createI18n`, `useI18n`). راجع [محول vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

توفّر حزمة `@intlayer/nuxtjs-i18n` واجهة API الخاصة بـ `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). راجع [محول @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

توفّر حزمة `@intlayer/svelte-i18n` واجهة API الخاصة بـ `svelte-i18n` (`_`, `locale`, `format`). راجع [محول svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

توفّر حزمة `@intlayer/lingui` واجهة API الخاصة بـ `Lingui` (`useLingui`, `Trans`, `I18nProvider`). راجع [محول Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

توفّر حزمة `@intlayer/ngx-translate` واجهة API الخاصة بـ `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). راجع [محول ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/ngx-translate.md).

  </Tab>
</Tabs>

### الحزم الداخلية

تشغّل هذه الحزم حزم Intlayer الأخرى. عادةً لا تحتاج إلى تثبيتها بنفسك.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

حزمة `@intlayer/core` هي الحزمة الرئيسية لـ Intlayer. تحتوي على وظائف إدارة الترجمة والقواميس. `@intlayer/core` متعددة المنصات وتُستخدم من قبل حزم أخرى لتنفيذ تفسير القواميس.

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

تُستخدم حزمة `@intlayer/engine` لمراقبة ملفات المحتوى وإعادة توليد القاموس المعدل عند كل تعديل.

  </Tab>
  <Tab label="@intlayer/entry" value="entry">

تُعيد حزمة `@intlayer/entry` مسار الدخول لقواميس Intlayer: القواميس المدمجة من جذرها، والقواميس غير المدمجة والبعيدة والديناميكية وfetch من مساراتها الفرعية `/unmerged` و`/remote` و`/dynamic` و`/fetch`. نظرًا لأن البحث في نظام الملفات من المتصفح مستحيل، فإن استخدام أدوات التجميع مثل Webpack أو Rollup لاسترجاع مسار الدخول للقواميس غير ممكن. تم تصميم الحزمة ومساراتها الفرعية لتكون قابلة للاختصار (aliased)، مما يسمح بتحسين التجميع عبر أدوات تجميع مختلفة مثل Vite وWebpack وTurbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

تُستخدم حزمة `@intlayer/config` لتكوين إعدادات Intlayer، مثل اللغات المتاحة، معلمات الوسيط لـ Next.js، أو إعدادات المحرر المتكامل.

  </Tab>
  <Tab label="@intlayer/types" value="types">

تحتوي حزمة `@intlayer/types` على أنواع TypeScript المشتركة بين حزم Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

حزمة `@intlayer/api` هي SDK API للتفاعل مع الخلفية.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

تصف حزمة `@intlayer/backend-contract` مسارات ومخططات واجهة API للخادم الخلفي لـ Intlayer. تتشاركها الواجهة الخلفية و`@intlayer/api` وتوثيق OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

تُوفر حزمة `@intlayer/editor` الأدوات المتعلقة بمحرر القواميس. وتشمل بشكل خاص واجهة برمجة التطبيقات (API) لربط التطبيق بمحرر Intlayer، وأدوات لمعالجة القواميس. هذه الحزمة متعددة المنصات.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

تشارك حزمة `@intlayer/design-system` مكونات واجهة المستخدم بين نظام إدارة المحتوى والمحرر المرئي. كما توفّر حالات React وسياقاتها وخطافاتها (hooks) التي تربط التطبيق بالمحرر المرئي، عبر `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

أدوات للطرفية ومحرر الأكواد والـ linter ووكلاء الذكاء الاصطناعي.

<Tabs group="devtools">
  <Tab label="@intlayer/cli" value="cli">

يمكن استخدام حزمة `@intlayer/cli` لإنشاء القواميس باستخدام الأمر `npx intlayer dictionaries build`. إذا تم تثبيت `intlayer` بالفعل، يتم تثبيت CLI تلقائيًا وهذه الحزمة ليست ضرورية.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

تُوفر حزمة `@intlayer/mcp` خادم MCP (بروتوكول سياق النموذج) الذي يقدم مساعدة IDE مدعومة بالذكاء الاصطناعي مصممة خصيصًا لنظام Intlayer البيئي. يقوم بتحميل الوثائق تلقائيًا ويتكامل مع واجهة سطر الأوامر Intlayer CLI.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

توفر حزمة `@intlayer/lsp` خادم بروتوكول خادم اللغة (LSP) مخصص لـ Intlayer. حيث توفر ميزات بيئة التطوير مثل الانتقال إلى التعريف، والبحث عن المراجع، ومعاينات التمرير، والإكمال التلقائي لمفاتيح القاموس، والتحذيرات التشخيصية.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

توفر حزمة `eslint-plugin-intlayer` قواعد لـ ESLint وoxlint لاكتشاف النصوص غير المترجمة، والتحقق من تعريفات القواميس، وفرض أفضل ممارسات التدويل.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

تنسّق حزمة `prettier-plugin-intlayer` ملفات تعريف المحتوى: ترتّب لغات `t()` وفئات `plural()` وشروط `enu()`. راجع [إضافة Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/prettier.md).

  </Tab>
</Tabs>

### حزم التوسعة

حزم اختيارية تضيف ميزات إلى Intlayer أو تحسّن حجم الـ bundle.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

تفعّل الحزمة الاختيارية `intlayer-editor` المحرر المرئي، مثلاً مع `react-intlayer`. وتتكون من جزأين: خادم وعميل.

العميل هو واجهة المحرر التي يتصل بها تطبيقك.

الخادم المبني على Fastify يستقبل طلبات المحرر ويدير ملفات المحتوى أو يعدّلها.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

توفر حزمة `@intlayer/ai` إمكانيات SDK لتطبيقات Intlayer، مما يتيح الترجمة المؤتمتة وتوليد المحتوى بالذكاء الاصطناعي.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

توفر حزمة `@intlayer/analytics` أدوات لجمع مقاييس مرات ظهور المحتوى، وتحليلات على مستوى الصفحة/اللغة والعقد، وتدعم اختبار A/B للمحتوى.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

تُوفر حزمة `@intlayer/babel` أدوات لتحسين تجميع القواميس لتطبيقات تعتمد على Vite وWebpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

تُوفر حزمة `@intlayer/swc` أدوات لتحسين تجميع القواميس لتطبيقات Next.js.

  </Tab>
</Tabs>

### حزم التوافق مع أطر العمل

تدمج هذه الحزم Intlayer مع أداة التجميع (bundler) لديك.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

تشمل مكون Vite الإضافي لتكامل Intlayer مع [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production)، بالإضافة إلى الوسيطات لاكتشاف اللغة المفضلة للمستخدم، إدارة الكوكيز، ومعالجة إعادة توجيه الروابط.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

تُستخدم حزمة `@intlayer/webpack` لتوفير إعدادات Webpack لجعل تطبيق يعتمد على Webpack يعمل مع Intlayer. كما توفر الحزمة مكونًا إضافيًا لإضافته إلى تطبيق Webpack موجود.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

تتضمن أوامر ومكونات `react-scripts-intlayer` الإضافية لتكامل Intlayer مع التطبيقات المستندة إلى Create React App. هذه المكونات الإضافية مبنية على [craco](https://craco.js.org/) وتشمل تكوينًا إضافيًا لأداة التجميع [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### الإضافات (Plugins)

تُضاف الإضافات إلى الحقل `plugins` في ملف الإعدادات.

ترتبط الإضافات ببناء القواميس. لم تعد هناك حاجة إلى إضافة لقراءة ملفات رسائل JSON أو PO (next-intl، i18next، vue-i18n، react-intl، Lingui): صرّح بها عبر [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md). الحزمتان `@intlayer/sync-json-plugin` و`@intlayer/sync-po-plugin` مهملتان في v10.

## تحدث مع وثائقنا الذكية

- [اطرح أسئلتك على وثائقنا الذكية](https://intlayer.org/doc/chat)

## الأسئلة الشائعة

<FAQ>

<Question title="متى يتم بناء القواميس: في وقت البناء أم في وقت التشغيل؟">

في وقت البناء. يفحص مكون Intlayer الإضافي ملفات `.content.ts`، ويترجمها إلى قواميس محسنة، ويكتبها في مجلد `.intlayer`. في بيئة التطوير، تحدث هذه العملية تلقائيًا في كل مرة تحفظ فيها ملفًا.

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة (bundle) تطبيقي؟">

أقل بكثير من الإعدادات القائمة على فضاءات الأسماء، لأن الصفحة لا تُحمّل أبدًا كتالوجًا لا تعرضه. يُحل المحتوى المعروض على الخادم مباشرة على الخادم، ويستبدل مترجم وقت البناء استدعاءات `useIntlayer` بإدخالات القاموس الدقيقة التي يستخدمها المكون، لذلك يتم التخلص من المفاتيح واللغات غير المستخدمة. تقسم [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md) الباقي حسب اللغة. مقارنة بالبدائل التقليدية، يقلل Intlayer حجم الحزمة والصفحة بنسبة تصل إلى 50%. انظر [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) و [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md).

- [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="هل يمكنني الترحيل من i18next أو next-intl أو react-i18next دون إعادة كتابة مكوناتي؟">

نعم، وبطريقتين. يمكنك ترحيل المحتوى تدريجيًا باستخدام [دليل ترحيل i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md) أو [دليل ترحيل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md). أو يمكنك الاحتفاظ بواجهة برمجة التطبيقات الحالية بالكامل: تكشف [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) نفس واجهات `i18next` و `react-i18next` و `next-intl` و `next-i18next` و `react-intl` و `use-intl` و `vue-i18n` و `Lingui`، ولكنها مدعومة بقواميس Intlayer، بحيث تتغير الاستيرادات فقط بينما يظل كود المكون كما هو.

- [دليل ترحيل i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)
- [دليل ترحيل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md)
- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. أعلن عنها عبر [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) وستبقى ملفات `/messages/{locale}/{namespace}.json` مصدر الحقيقة. ما زال [plugin مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) و[plugin مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) الخاص بفهارس gettext يعملان، لكنهما مهملان في v10. وتتيح لك [ملفات كل لغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) تقسيم المحتوى حسب اللغة بدلاً من جمع اللغات في ملف واحد.

- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. قم بتشغيل `npx intlayer extract` وسيقرأ Intlayer ملفات المصدر الخاصة بك، ويسحب السلاسل النصية الموجهة للمستخدم ويكتب ملف `.content` بجانب كل منها، بحيث تراجع diff بدلاً من نسخ السلاسل إلى كتالوج يدويًا. راجع [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md).

- [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

لأتمتة كاملة، يقوم [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) بالشيء نفسه في وقت البناء على كود JSX و TSX و Vue و Svelte، منشئًا القواميس عند كل تغيير دون الحاجة إلى إدارة المفاتيح يدويًا.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح `useIntlayer` إلى ملف المحتوى المصرح به، استخراج المحتوى من المكون، وتشغيل build و fill و test و push و pull من لوحة الأوامر أو علامة تبويب Intlayer.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: نفس التجربة في أي محرر يدعم LSP، مع الانتقال إلى التعريف وعروض القيمة المترجمة عند التمرير والإكمال التلقائي للمفاتيح. يدعم أيضًا استدعاءات `i18next` و `react-i18next` و `next-intl` و `use-intl`.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يكشف وثائق Intlayer و CLI إلى Cursor و VS Code و Claude Desktop و Claude Code و ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات مخصصة مثل `intlayer-config` و `intlayer-cli` و `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: قاعدة `no-raw-text` ترصد النصوص المكتوبة مباشرة بدون تدويل.

</Question>
<Question title="ما هو مجلد .intlayer وهل يجب علي تضمينه في git؟">

هذا المجلد هو المخرج المنشأ: القواميس المترجمة وأنواع TypeScript المنشأة. يتم إنشاؤه بالكامل من ملفات المحتوى الخاصة بك، لذلك يجب إضافته إلى `.gitignore` وإعادة بنائه في CI/CD عبر أمر `intlayer build`.

</Question>
<Question title="كيف يتم تحديد اللغة النشطة؟">

تأتي بادئة URL أولاً عندما يستخدمها `routing.mode`. ثم اللغة المحفوظة في مصادر `routing.storage` (ملف تعريف الارتباط افتراضياً)، ثم ترويسة `Accept-Language`، ثم اللغة الافتراضية لديك. يتم حفظ اللغة التي يختارها المستخدم صراحةً، لذلك تبقى محفوظة في الزيارة التالية. راجع [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Question>
<Question title="ما الفرق بين القواميس المحلية والقواميس البعيدة (remote)؟">

يتم الإعلان عن القاموس المحلي في قاعدة التعليمات البرمجية الخاصة بك ويتم تجميعه مع تطبيقك. أما القاموس البعيد فتتم إدارته في [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) ويتم حله وقت التشغيل، لذا يمكن أن يتغير دون الحاجة إلى نشر جديد. تتم قراءة كليهما عبر نفس الخطافات (hooks)، ويعود المحتوى البعيد إلى التعريف المحلي عندما يكون غير متاح.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Question>
<Question title="هل يعمل Intlayer بدون TypeScript؟">

نعم. يمكن كتابة ملفات المحتوى بلغة TypeScript أو JavaScript أو ESM أو CommonJS أو JSON. ومع ذلك، يوفر TypeScript مزايا الفحص التلقائي للأنواع والإكمال التلقائي للمفاتيح في المحرر الخاص بك.

</Question>
<Question title="كيف يشترك العرض على الخادم والعرض على العميل في نفس المحتوى؟">

يحل الخادم محتوى المكونات المعروضة على الخادم مباشرة، لذلك لا يتم إرسال أي قواميس إلى العميل لتلك المكونات. تتلقى مكونات العميل القواميس المطلوبة للتفاعل في المتصفح فقط.

</Question>
<Question title="كيف يتجنب Intlayer أخطاء عدم تطابق الترطيب (hydration mismatch) المتعلقة باللغة؟">

يتم تحديد اللغة مرة واحدة على الخادم وتمريرها إلى موفر العميل بدلاً من إعادة اكتشافها في المتصفح، مما يضمن تطابق مخرجات HTML للخادم والعميل تمامًا.

</Question>
<Question title="هل يمكنني استخدام Intlayer بدون provider عام؟">

نعم. `getIntlayer` و`getDictionary` دوال بسيطة لا تحتاج إلى أي provider، و`useIntlayer` تعمل أيضًا خارج provider. عند عدم تمرير أي locale، تحل على الخادم locale الطلب الحالي (عبر middleware الخاص بـ Intlayer لـ Express و Fastify و Hono و AdonisJS و Elysia و Remix و Astro، أو `IntlayerProvider` في React Server Components)، ثم الـ locale التي خزّنها مبدّل اللغة في المتصفح، ثم `defaultLocale`. ويمكن لـ `await getIntlayer` أيضًا انتظار locale الطلب عندما لا يمكن قراءتها إلا بشكل غير متزامن، مثل `headers()` و`cookies()` في Next.js. يحل كل طلب ملفات cookies والـ headers الخاصة به، لذا لا يتشارك المستخدمون المتزامنون الـ locale أبدًا. راجع [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getIntlayer.md)

الفرق يتعلق بالتفاعلية وتكلفة العرض، وليس بالمحتوى:

- **مع provider**، تعيش الـ locale في حالة إطار العمل. كل `useIntlayer` يشترك فيها، لذا يعيد تغيير الـ locale عرض المكونات في مكانها دون إعادة تحميل. في صفحة معروضة على الخادم، يسلّم الـ provider إلى العميل الـ locale التي عرضها الخادم، لذا يتطابق الـ markup دائمًا. التكلفة هي كود الـ provider في الـ bundle وإعادة عرض مستهلكيه عند كل تغيير.
- **بدون provider**، القراءة هي استدعاء دالة مخزن مؤقتًا (memoized): لا قراءة للسياق، ولا اشتراك، ويُعاد الكائن نفسه لنفس `key + locale`. لا يُعاد عرض أي شيء عند تغيير الـ locale: تظهر الـ locale الجديدة في الاستدعاء التالي، عادةً بعد تنقل أو إعادة تحميل. تُقرأ الـ locale المخزنة مرة واحدة وتُخزن مؤقتًا حتى التغيير التالي، مما يضيف نحو 100 بايت (gzip) إلى bundle يتضمن Intlayer أصلًا. المقايضة تخص الصفحات المعروضة على الخادم خارج أي تكامل للطلبات: يعرض الخادم `defaultLocale` بينما يقرأ المتصفح الـ locale المخزنة، مما قد يسبب hydration mismatch.

احتفظ بالـ provider للتطبيقات التفاعلية التي تغيّر الـ locale في مكانها أو تُعرض على الخادم. واستغنِ عنه في الـ backends والسكربتات والصفحات الثابتة التي تأتي الـ locale فيها من الـ URL (مرّرها صراحةً)، أو الكود الذي يقرأ المحتوى مرة واحدة.

</Question>
<Question title="هل أحتاج إلى إعادة البناء عند إضافة ترجمات؟">

في بيئة التطوير لا: يراقب المكون الإضافي ملفات المحتوى الخاصة بك ويعيد بناء القواميس المتأثرة عند الحفظ. في الإنتاج تكون القواميس جزءًا من البناء، إلا إذا كان المحتوى بعيدًا، ففي هذه الحالة يطبق [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) و[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md) التغيير دون الحاجة إلى نشر جديد.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md)

</Question>

</FAQ>
