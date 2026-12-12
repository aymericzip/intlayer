---
createdAt: 2024-08-12
updatedAt: 2026-12-12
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

الفكرة الرئيسية وراء Intlayer هي تبني إدارة المحتوى لكل مكون على حدة. لذا الفكرة وراء Intlayer هي السماح لك بإعلان المحتوى الخاص بك في أي مكان في قاعدة الكود الخاصة بك، كما في نفس الدليل مثل المكون الخاص بك.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

للقيام بذلك، دور Intlayer هو العثور على جميع `ملفات إعلان المحتوى`، بجميع التنسيقات المختلفة الموجودة في مشروعك، ثم سيقوم بإنشاء `القواميس` منها.

لذا هناك خطوتان رئيسيتان:

- خطوة البناء
- خطوة التفسير

### خطوة بناء القواميس

يمكن تنفيذ خطوة البناء بثلاث طرق:

- باستخدام CLI مع `npx intlayer build`
- باستخدام [إضافة VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- باستخدام إضافات التطبيقات مثل حزمة [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/exports.md)، أو ما يعادلها لـ [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/next-intlayer/exports.md). عند استخدامك لإحدى هذه الإضافات، سيقوم Intlayer تلقائيًا ببناء القواميس عند بدء (التطوير) أو بناء (الإنتاج) تطبيقك.

1. إعلان ملفات المحتوى
   - يمكن تعريف ملفات المحتوى بتنسيقات مختلفة، مثل TypeScript، ECMAScript، CommonJS، أو JSON.
   - يمكن تعريف ملفات المحتوى في أي مكان في المشروع، مما يسمح بصيانة أفضل وقابلية للتوسع. من المهم احترام قواعد امتداد الملفات لملفات المحتوى. هذا الامتداد هو افتراضيًا `*.content.{js|cjs|mjs|ts|tsx|json}`، ولكن يمكن تعديله في [ملف التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

2. إنشاء `القواميس`
   - يتم إنشاء القواميس من ملفات المحتوى. افتراضيًا، يتم إنشاء قواميس Intlayer في دليل `.intlayer/dictionaries` الخاص بالمشروع.
   - يتم إنشاء هذه القواميس بتنسيقات مختلفة لتلبية جميع الاحتياجات وتحسين أداء التطبيق.

3. توليد أنواع القاموس

4. إنشاء أنواع القواميس
   بناءً على `القواميس` الخاصة بك، سيقوم Intlayer بإنشاء أنواع لجعلها قابلة للاستخدام في تطبيقك.

- يتم إنشاء أنواع القواميس من `ملفات إعلان المحتوى` الخاصة بـ Intlayer. افتراضيًا، يتم إنشاء أنواع القواميس الخاصة بـ Intlayer في دليل `.intlayer/types` الخاص بالمشروع.

- [توسيع الوحدة](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) الخاص بـ Intlayer هو ميزة في TypeScript تتيح لك تعريف أنواع إضافية لـ Intlayer. هذا يجعل تجربة التطوير أسهل من خلال اقتراح الوسائط المتاحة أو الوسائط المطلوبة.
  من بين الأنواع التي يتم إنشاؤها، يتم إضافة أنواع القواميس الخاصة بـ Intlayer أو حتى أنواع تكوين اللغة إلى ملف `types/intlayer.d.ts`، وتستخدمها الحزم الأخرى. للقيام بذلك، من الضروري أن يتم تكوين ملف `tsconfig.json` لتضمين دليل `types` الخاص بالمشروع.

### خطوة تفسير القواميس

باستخدام Intlayer، ستتمكن من الوصول إلى المحتوى الخاص بك في تطبيقك باستخدام الخطاف `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

سيقوم هذا الخطاف بإدارة اكتشاف اللغة المحلية نيابة عنك وسيعيد المحتوى للغة المحلية الحالية. باستخدام هذا الخطاف، ستتمكن أيضًا من تفسير Markdown، إدارة الجمع، والمزيد.

> لرؤية جميع ميزات Intlayer، يمكنك قراءة [وثائق القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [وثائق القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

## المحتوى البعيد

يسمح لك Intlayer بإعلان المحتوى محليًا، ثم تصديره إلى نظام إدارة المحتوى (CMS) لجعله قابلاً للتعديل من قبل فريقك غير التقني.

لذا ستتمكن من دفع وسحب المحتوى من نظام إدارة المحتوى إلى تطبيقك، بطريقة مشابهة لما تفعله مع Git للكود الخاص بك.

بالنسبة للقواميس الخارجية التي تستخدم نظام إدارة المحتوى، يقوم Intlayer بعملية جلب أساسية لاسترجاع القواميس البعيدة ودمجها مع القواميس المحلية الخاصة بك. إذا تم تكوينه في مشروعك، سيقوم Intlayer تلقائيًا بإدارة جلب المحتوى من نظام إدارة المحتوى عند بدء التطبيق (التطوير) / البناء (الإنتاج).

## المحرر المرئي

يوفر Intlayer أيضًا محررًا مرئيًا يتيح لك تعديل المحتوى الخاص بك بطريقة مرئية. هذا [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) متاح في الحزمة الخارجية `intlayer-editor`.

- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)

![المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- الخادم هو تطبيق Express بسيط يستمع إلى طلبات العميل ويسترجع محتوى تطبيقك، مثل `dictionaries` والإعدادات لجعله متاحًا على جانب العميل.
- من ناحية أخرى، العميل هو تطبيق React يُستخدم للتفاعل مع محتواك باستخدام واجهة بصرية.

- الخادم هو تطبيق Express بسيط يستمع إلى الطلبات من العميل ويسترجع محتوى تطبيقك، مثل `dictionaries` والتكوين لجعله متاحًا على جانب العميل.
- من ناحية أخرى، العميل هو تطبيق React يُستخدم للتفاعل مع المحتوى الخاص بك باستخدام واجهة مرئية.
  عندما تستدعي المحتوى الخاص بك باستخدام `useIntlayer` ويكون المحرر مفعّلًا، فإنه يلف تلقائيًا سلاسل النصوص الخاصة بك بكائن Proxy يُسمى `IntlayerNode`. يستخدم هذا الكائن `window.postMessage` للتواصل مع iframe مغلف يحتوي على واجهة المحرر المرئي.
  على جانب المحرر، يستمع المحرر إلى هذه الرسائل ويُحاكي التفاعل الحقيقي مع المحتوى الخاص بك، مما يتيح لك تحرير النص مباشرة في سياق تطبيقك.

## تحسين بناء التطبيق

لتحسين حجم الحزمة لتطبيقك، يوفر Intlayer مكونين إضافيين لتحسين بناء تطبيقك: مكونات `@intlayer/babel` و `@intlayer/swc`.
تعمل مكونات Babel و SWC عن طريق تحليل شجرة بناء الجملة المجردة (AST) لتطبيقك لاستبدال استدعاءات دوال Intlayer بكود محسن. تجعل هذه العملية الحزمة النهائية أخف في الإنتاج من خلال التأكد من استيراد القواميس المستخدمة فقط، مما يحسن تقسيم الحزم ويقلل من حجم الحزمة.

تعمل مكونات Babel و SWC من خلال تحليل شجرة بناء الجملة المجردة (AST) لتطبيقك لاستبدال استدعاءات دوال Intlayer بكود محسّن. تجعل هذه العملية حزمتك النهائية أخف وزناً في الإنتاج من خلال التأكد من أن قواميس المعجم التي تُستخدم فعلاً فقط يتم استيرادها، مع تحسين التقسيم والحد من حجم الحزمة.

في وضع التطوير، يستخدم Intlayer استيرادًا ثابتًا مركزيًا للقواميس لتبسيط تجربة التطوير.

بتفعيل الخيار `importMode = "dynamic"` في [التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)، سيستخدم Intlayer الاستيراد الديناميكي لتحميل القواميس. هذا الخيار معطل افتراضيًا لتجنب المعالجة غير المتزامنة عند عرض التطبيق.

- [التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

> `@intlayer/babel` متاح افتراضيًا في حزمة `vite-intlayer`،

> `@intlayer/swc` غير مثبت افتراضيًا في حزمة `next-intlayer` حيث أن مكونات SWC لا تزال تجريبية في Next.js.

لرؤية كيفية تكوين بناء تطبيقك، يمكنك قراءة [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

## الحزم

يتكون Intlayer من عدة حزم، كل منها له دور محدد في عملية الترجمة. فيما يلي تمثيل رسومي لهيكل هذه الحزمة:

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
  <Tab label="@intlayer/cli" value="cli">

حزمة `@intlayer/cli` هي حزمة NPM تُستخدم لإعلان السكربتات المتعلقة بواجهات سطر الأوامر الخاصة بـ Intlayer. تضمن توحيد جميع أوامر CLI الخاصة بـ Intlayer. يتم استهلاك هذه الحزمة بشكل خاص من قبل حزم [intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer-cli/exports.md)، و[intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/exports.md).

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

تُستخدم حزمة `@intlayer/engine` لمراقبة ملفات المحتوى وإعادة توليد القاموس المعدل عند كل تعديل.

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

تُعيد حزمة `@intlayer/dictionaries-entry` مسار الدخول لقواميس Intlayer: القواميس المدمجة من جذرها، والقواميس غير المدمجة والبعيدة والديناميكية وfetch من مساراتها الفرعية `/unmerged` و`/remote` و`/dynamic` و`/fetch`. نظرًا لأن البحث في نظام الملفات من المتصفح مستحيل، فإن استخدام أدوات التجميع مثل Webpack أو Rollup لاسترجاع مسار الدخول للقواميس غير ممكن. تم تصميم الحزمة ومساراتها الفرعية لتكون قابلة للاختصار (aliased)، مما يسمح بتحسين التجميع عبر أدوات تجميع مختلفة مثل Vite وWebpack وTurbopack.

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
  <Tab label="intlayer-cli" value="intlayer-cli">

يمكن استخدام حزمة `intlayer-cli` لإنشاء القواميس باستخدام الأمر `npx intlayer dictionaries build`. إذا تم تثبيت `intlayer` بالفعل، يتم تثبيت CLI تلقائيًا وهذه الحزمة ليست ضرورية.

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

تُستخدم حزمة `intlayer-editor` للسماح باستخدام المحرر المرئي. هذه الحزمة اختيارية ويمكن تثبيتها في التطبيقات وسيتم استخدامها بواسطة حزمة `react-intlayer`.  
تتكون من جزئين: الخادم والعميل.

يحتوي العميل على عناصر واجهة المستخدم التي سيتم استخدامها بواسطة `react-intlayer`.

الخادم، المستند إلى Express، يُستخدم لاستقبال طلبات المحرر المرئي وإدارة أو تعديل ملفات المحتوى.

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
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

تتيح حزمة `@intlayer/vue-compiler` لمترجم Intlayer وللأمر `extract` معالجة ملفات Vue.

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

تتيح حزمة `@intlayer/svelte-compiler` لمترجم Intlayer وللأمر `extract` معالجة ملفات Svelte.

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

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

تُبقي حزمة `@intlayer/sync-json-plugin` ملفات الترجمة JSON متزامنة مع قواميس Intlayer. راجع [إضافة sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md).

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

تقوم حزمة `@intlayer/sync-po-plugin` بالأمر نفسه لملفات gettext `.po`. راجع [إضافة sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md).

  </Tab>
</Tabs>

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

نعم. تحافظ [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) على ملفات `/messages/{locale}/{namespace}.json` الخاصة بك كمصدر الحقيقة وتُنشئ قواميس Intlayer منها، في كلا الاتجاهين. وتقوم [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) بنفس الشيء لكتالوجات gettext، وتسمح لك [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) بتقسيم المحتوى حسب اللغة بدلاً من تجميع كل اللغات في ملف واحد.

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

من المصادر المدرجة في `routing.storage`، بالترتيب: بادئة URL عندما يستخدمها `routing.mode`، ثم ملف تعريف الارتباط (cookie)، ثم ترويسة `Accept-Language`، ثم اللغة الافتراضية لديك. يتم حفظ اللغة التي يختارها المستخدم صراحةً، لذلك تبقى محفوظة في الزيارة التالية. راجع [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Question>
<Question title="ما الفرق بين القواميس المحلية والقواميس البعيدة (remote)؟">

يتم الإعلان عن القاموس المحلي في قاعدة التعليمات البرمجية الخاصة بك ويتم تجميعه مع تطبيقك. أما القاموس البعيد فتتم إدارته في [نظام إدارة المحتوى (CMS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md) ويتم حله وقت التشغيل، لذا يمكن أن يتغير دون الحاجة إلى نشر جديد. تتم قراءة كليهما عبر نفس الخطافات (hooks)، ويعود المحتوى البعيد إلى التعريف المحلي عندما يكون غير متاح.

- [نظام إدارة المحتوى (CMS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md)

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

في بيئة التطوير لا: يراقب المكون الإضافي ملفات المحتوى الخاصة بك ويعيد بناء القواميس المتأثرة عند الحفظ. في الإنتاج تكون القواميس جزءًا من البناء، إلا إذا كان المحتوى بعيدًا، ففي هذه الحالة يطبق [نظام إدارة المحتوى (CMS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md) و[المزامنة الحية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md) التغيير دون الحاجة إلى نشر جديد.

- [نظام إدارة المحتوى (CMS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md)
- [المزامنة الحية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md)

</Question>

</FAQ>
