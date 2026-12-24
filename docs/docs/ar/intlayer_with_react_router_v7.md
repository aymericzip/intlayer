---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "تدويل React Router v7 - الدليل الكامل لترجمة تطبيقك"
description: "إعداد Intlayer في React Router v7: أجزاء مسارات مترجمة، وloaders ومكوّنات مترجمة، وhreflang، وخريطة موقع متعددة اللغات."
keywords:
  - التدويل
  - التوثيق
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - توجيه اللغة المحلية
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "استخدام قواعد المحتوى بدلًا من `contentDir` و`compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "استخدام `localize` للروابط والتنقل حسب اللغة"
  - version: 8.9.0
    date: 2026-05-04
    changes: "تحديث استخدام واجهة برمجة تطبيقات useIntlayer في Solid للوصول المباشر إلى الخصائص"
  - version: 7.5.9
    date: 2025-12-30
    changes: "إضافة أمر init"
  - version: 7.5.6
    date: 2025-12-27
    changes: "تحديث التخطيط ومعالجة 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "تحديث الوثيقة"
  - version: 5.8.2
    date: 2025-09-04
    changes: "أضيف دعم React Router v7"
author: aymericzip
---

# ترجم React Router v7 باستخدام Intlayer

أضف Intlayer إلى تطبيق React Router v7: عنوان URL لكل لغة (`/about` و`/fr/about`)، وصفحات وبيانات وصفية مترجمة، ومبدّل لغة. المحتوى مُحدَّد الأنواع بواسطة TypeScript.

تغطي كل خطوة التوجيه المعتمد على الإعدادات (`routes.ts`) والتوجيه المعتمد على نظام الملفات (`@react-router/fs-routes`).

## جدول المحتويات

<TOC/>

## لماذا تختار Intlayer مقارنة بالبدائل الأخرى؟

ما يفعله Intlayer بشكل مختلف عن `react-i18next` و`i18next`:

<AccordionGroup>
<Accordion header="تغطية كاملة لجهاز التوجيه React">

تم تحسين Intlayer للعمل بشكل مثالي مع React Router من خلال تقديم **توجيه مدرك للإعدادات المحلية**، **برامج وسيطة للكشف عن الإعدادات المحلية**، وجميع الميزات اللازمة لتوسيع نطاق التدويل (i18n).

</Accordion>
<Accordion header="حجم الحزمة">

تحمّل الصفحة المحتوى الذي تستخدمه مكوّناتها فقط، لا ملف JSON كاملاً. وبذلك يصغر حجم الـ bundle وصفحاتك.

</Accordion>
<Accordion header="قابلية الصيانة">

تحديد نطاق المحتوى لكل مكوّن على حدة **يُسهّل صيانة التطبيقات الكبيرة**. يمكنك نسخ مجلد ميزة بالكامل أو حذفه دون القلق بشأن مراجعة قاعدة بيانات المحتوى بأكملها. بالإضافة إلى ذلك، فإن Intlayer **مكتوب بنظام أنواع قوي (Fully Typed)** لضمان الدقة الكاملة لمحتواك.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي (AI Agents)">

يؤدي وضع المحتوى إلى جانب المكونات (Co-location) إلى **تقليل السياق المطلوب** بواسطة نماذج اللغات الكبيرة (LLMs). كما يوفر Intlayer مجموعة أدوات متكاملة مثل **واجهة سطر الأوامر (CLI)** لفحص الترجمات المفقودة، و**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**، و**[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**، و**[مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**، لتوفير أفضل تجربة تطوير لوكلاء الذكاء الاصطناعي.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="التشغيل الآلي">

يترجم `intlayer fill` المحتوى الناقص، حتى في CI/CD، بنموذج LLM الذي تختاره: لا تدفع إلا لمزوّد الذكاء الاصطناعي لديك. ويستخرج المصرّف (compiler) نص مكوّناتك، ويترجم Intlayer Studio في الخلفية:

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء الفائق">

قد يؤدي تحميل ملفات JSON ضخمة في المكونات إلى مشكلات في الأداء وسرعة الاستجابة. يعمل Intlayer على تحسين تحميل المحتوى بدقة عند وقت البناء (Build Time).

</Accordion>
<Accordion header="تمكين الفرق غير التقنية (Non-Developers)">

أكثر من مجرد حل i18n، يوفر Intlayer **[محررًا مرئيًا مستضافًا ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)** و**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)** لإدارة المحتوى متعدد اللغات في **الوقت الفعلي**، مما يجعل التعاون مع المترجمين وكتاب المحتوى وأعضاء الفريق الآخرين سلسًا للغاية. يمكن تخزين المحتوى محليًا و/أو عن بعد.

- [المحرّر المرئي في Intlayer: عدّل المحتوى في سياقه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![حجم المكتبة على TanStack Start (React) بضغط gzip: ‏4.8 KiB لـ react-intlayer، و3.7 لـ lingui، و13.0 لـ use-intl، و20.0 لـ react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

قيس الحجم على TanStack Start باستخدام حزمة `react-intlayer` نفسها ([قياس الأداء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)). ولمقارنة كل ميزة على حدة، راجع [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md).

## دليل خطوة بخطوة لإعداد Intlayer في تطبيق React Router v7

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="كود (قائم على التكوين)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="كود (مسارات نظام الملفات)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="تجربة (قائم على التكوين)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="تجربة Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

راجع [قالب التوجيه المعتمد على الإعدادات](https://github.com/aymericzip/intlayer-react-router-v7-template) أو [قالب التوجيه المعتمد على نظام الملفات](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) على GitHub.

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

يكتشف الأمر إطار العمل ومدير الحزم لديك، ثم:

- يثبّت حزم Intlayer المناسبة للـ stack الخاص بك
- ينشئ ملف الإعدادات `intlayer.config.ts`
- يضيف أنواع Intlayer إلى `tsconfig.json` و`.intlayer` إلى `.gitignore`
- يضيف الإضافة `intlayer()` إلى `vite.config.ts`
- يسجّل إضافات Intlayer الخاصة بالـ lint وPrettier إذا كان مشروعك يستخدم ESLint أو oxlint أو Prettier

مع `--interactive`، يسألك أيضًا عن طريقة ظهور اللغة في روابطك وطريقة تعريف المحتوى، ثم يتيح لك إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة وأضف لغاتك إلى `intlayer.config.ts`، ثم تابع مع الخطوة 5.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

ثبّت الحزم باستخدام مدير الحزم لديك:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  الحزمة الأساسية التي توفر أدوات التدويل لإدارة التكوين، والترجمة، و[إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)، والترجمة البرمجية، و[أوامر CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md).

- **react-intlayer**
  الحزمة التي تدمج Intlayer مع تطبيق React. توفر موفري السياق وخطافات للتدويل في React.

- **vite-intlayer**
  تتضمن إضافة Vite لدمج Intlayer مع [مجمّع Vite](https://vite.dev/guide/why.html#why-bundle-for-production)، بالإضافة إلى وسيط للكشف عن اللغة المفضلة للمستخدم، وإدارة الكوكيز، والتعامل مع إعادة توجيه URL.

</Step>
<Step number={3} title="تكوين مشروعك">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

### البنية

في هذه البنية، يتم تحديد المسارات برمجياً في `app/routes.ts` مع مقاطع ديناميكية اختيارية `/:locale?`. يتم تنظيم الصفحات المترجمة والتخطيطات وإعلانات المحتوى داخل دليل `app/`:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### التكوين

صرّح بلغات تطبيقك:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

### البنية

يقرأ `flatRoutes` المسارات من أسماء الملفات: تفصل النقطة بين مقطعين من URL، و`($locale)` هي اللغة الاختيارية:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # ملف تعريف المسارات باستخدام flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### التكوين

صرّح بلغات تطبيقك:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> من خلال ملف التكوين هذا، يمكنك إعداد عناوين URL محلية، إعادة توجيه الوسيط، أسماء ملفات تعريف الارتباط، موقع وامتداد إعلانات المحتوى الخاصة بك، تعطيل سجلات Intlayer في وحدة التحكم، والمزيد. للحصول على قائمة كاملة بالمعلمات المتاحة، راجع [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Step>
<Step number={4} title="دمج Intlayer في تكوين Vite الخاص بك">

أضف إضافة `intlayer()`:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> يتم استخدام مكون Vite الإضافي `intlayer()` لدمج Intlayer مع Vite. يضمن بناء ملفات إعلان المحتوى ويراقبها في وضع التطوير. كما يحدد متغيرات بيئة Intlayer داخل تطبيق Vite. بالإضافة إلى ذلك، يوفر أسماء مستعارة لتحسين الأداء.

</Step>
<Step number={5} title="تكوين مسارات React Router v7">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

ابدأ كل مسار بالمقطع الاختياري `/:locale?`:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // الصفحة الرئيسية المحلية
  route("/:locale?/about", "routes/about/page.tsx"), // صفحة حول المحلية
] satisfies RouteConfig;
```

</Tab>
<Tab label="مسارات نظام الملفات" value="fs-routes">

دع `flatRoutes` يقرأ أسماء الملفات:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignore content declaration files from being treated as routes
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> تتيح دالة `flatRoutes` من `@react-router/fs-routes` التوجيه القائم على نظام الملفات، حيث تحدد بنية الملفات في دليل `routes/` مسارات تطبيقك. ويضمن خيار `ignoredRouteFiles` عدم التعامل مع ملفات إعلان محتوى Intlayer (`.content.ts` وما إلى ذلك) كملفات مسارات.

</Tab>
</Tabs>

</Step>
<Step number={6} title="إنشاء مكونات التخطيط">

يقرأ الـ loader الجذري اللغة من URL، ويمررها `Layout` إلى `IntlayerProvider`.

#### التخطيط الجذري

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="إعلان المحتوى الخاص بك">

صرّح بنص الصفحة في ملف بجوارها، بكل لغة:

```tsx fileName="app/routes/[lang]/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      en: "تعرف علينا",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      en: "الرئيسية",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> يمكن تعريف إعلانات المحتوى في أي مكان في تطبيقك: تُقرأ كل ملفات `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` في المشروع. لتقييد أماكن البحث عنها، استخدم [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).

> مع التوجيه المعتمد على نظام الملفات، سمِّ هذا الملف `app/routes/($locale)._index.content.ts`.

> لمزيد من التفاصيل، راجع [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

</Step>
<Step number={8} title="إنشاء مكونات تدرك اللغة">

اختر أحد ثلاثة أساليب: مكوّن صغير (الأخف)، أو `localize()` (يحافظ على أنواع الموجّه)، أو الخيار `navigation` في الإضافة (دون تغيير أي import، للتطبيقات القائمة).

<Tabs group="localized-link">
  <Tab label="مكوّن" value="component">

مكوّن يكيّف وجهته مع اللغة باستخدام `localizeHref`:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- تبقى الروابط الخارجية والمسارات النسبية (`#faq`، `../`) والملفات (`/logo.png`) كما هي.

ومن الكود، كيّف الوجهة بالطريقة نفسها. مع الخطاف أدناه، ينتقل `navigate("/about")` إلى `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

غلّف `Link` (`react-router`) بـ `localize`: تبقى خصائصه (props) وأنواعه كما هي، وتُكيَّف عناوين URL الداخلية مع اللغة الحالية. المستخدم الناطق بالفرنسية الذي ينقر على `/about` يصل إلى `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- تبقى الروابط الخارجية والمسارات النسبية (`#faq`، `../`) والملفات (`/logo.png`) كما هي.
- مرّر `locale` للربط بلغة أخرى: يشير `<LocalizedLink to="/about" locale="es">` إلى `/es/about`.

يغلّف `localize` أيضًا خطافات التنقل (hooks). مع الخطاف أدناه، ينتقل `navigate("/about")` إلى `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="إضافة" value="plugin">

يوطّن الخيار `navigation` `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) أثناء البناء، في الكود الخاص بك فقط: تبقى عبارات import دون تغيير، وينتقل `<Link to="/about">` إلى `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

مع الإضافة، تتبع الروابط اللغة الحالية. للرابط المؤدي إلى لغة أخرى، كما في مبدّل اللغة، استخدم `localize()` والخاصية `locale` الخاصة به (التبويب السابق).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="استخدام Intlayer في صفحاتك">

اقرأ المحتوى بـ `useIntlayer` في المكوّن، وبـ `getIntlayer` في `meta`. وبفضل `validatePrefix`، يعيد الـ loader خطأ 404 للغة لا تدعمها، مثل `/xx`.

#### الصفحة الرئيسية المترجمة

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> لمعرفة المزيد عن الخطاف `useIntlayer`، راجع [التوثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/useIntlayer.md).

- [توثيق هوك useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/useIntlayer.md)

> إذا كان تطبيقك موجودًا بالفعل، يمكنك استخدام [مترجم Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)، بالإضافة إلى [أمر الاستخراج](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)، لتحويل آلاف المكونات في ثانية واحدة.

- [مترجم Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [أمر الاستخراج](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

</Step>
<Step number={10} title="إنشاء مكون لتبديل اللغة">

يفتح كل رابط الصفحة الحالية بلغة أخرى، ويحفظ `setLocale` الاختيار للزيارة التالية. يقرأ المكوّن ملف محتوى باسم `locale-switcher` فيه حقل واحد هو `localeSwitcherLabel`:

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* اللغة - على سبيل المثال FR */}
              {localeItem}
            </span>
            <span>
              {/* اللغة باللغة الحالية - على سبيل المثال Francés مع تعيين اللغة الحالية إلى Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* اللغة بلغتها الخاصة - على سبيل المثال Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* اللغة باللغة الإنجليزية - على سبيل المثال French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Reload the page to apply the new locale
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* اللغة - على سبيل المثال FR */}
              {localeItem}
            </span>
            <span>
              {/* اللغة باللغة الحالية - على سبيل المثال Francés مع تعيين اللغة الحالية إلى Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* اللغة بلغتها الخاصة - على سبيل المثال Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* اللغة باللغة الإنجليزية - على سبيل المثال French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> لمعرفة المزيد عن الخطاف `useLocale`، راجع [التوثيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/useLocale.md).

- [توثيق هوك useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="إضافة إدارة سمات HTML">

يحدّث هذا الـ hook قيمتي `lang` و`dir` في وسم `<html>` عند تغيّر اللغة. وتلزم `dir` للغات التي تُكتب من اليمين إلى اليسار مثل العربية:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

استدعِه في المكوّن `App` داخل `app/root.tsx`:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="إضافة middleware">

منذ الإصدار v9، تتضمن إضافة `intlayer()` وكيلاً (proxy). عند زيارة URL بلا لغة، يقرأ ملف تعريف الارتباط الخاص باللغة، ثم لغات المتصفح، ويعيد التوجيه إلى اللغة المناسبة. استخدم `ignore` لاستثناء مسارات API لديك. يقرأ الـ proxy اللغة من الـ URL ويضبط cookie اللغة. وإذا لم تُكتشف أي لغة، يعيد التوجيه إلى اللغة الافتراضية.

> لا يشغّل `react-router-serve` الوكيل: تظل عناوين URL المترجمة تعمل، لكن لا يُعاد توجيه الزوار. لإعادة توجيه الزوار في بيئة الإنتاج أيضًا، استخدم build من Nitro، فهو يتضمن الوكيل. وعلى خادم Node.js الخاص بك، ركّب [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/intlayerProxy.md) من `vite-intlayer` كـ middleware، وانقل الحزمة إلى `dependencies`.

> لإيقافه، اضبط `routing.enableProxy` على `false` في `intlayer.config.ts`. تسجيل `intlayerProxy()` بشكل منفصل اختياري: أُبقي عليه للتوافق مع الإصدارات السابقة وللإعدادات التي تحتاج إلى التحكم في ترتيب الإضافات.

- [ملاحظات الإصدار v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v9.md)

```typescript {10,11,12} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="استخراج محتوى مكوناتك" isOptional={true}>

إذا كان لديك قاعدة بيانات كود موجودة، فقد يكون تحويل آلاف الملفات مستهلكًا للوقت.

يستخرجه `intlayer extract` من مكوّناتك ويكتب ملف `.content` بجوار كل منها. ويفعل المصرّف (compiler) الأمر نفسه عند كل build.

- [مترجمًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [مستخرجًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

توجد الخيارات في قسم `compiler` من `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... بقية التكوين الخاص بك
  compiler: {
    /**
     * يشير إلى ما إذا كان يجب تمكين المترجم.
     */
    enabled: true,

    /**
     * يشير إلى ما إذا كان يجب حفظ المكونات بعد تحويلها. بهذه الطريقة، يمكن تشغيل المترجم مرة واحدة فقط لتحويل التطبيق، ثم يمكن إزالته.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='أمر الاستخراج'>

قم بتشغيل المستخرج لتحويل مكوناتك واستخراج المحتوى

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='مترجم Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

قم بتحديث `vite.config.ts` لتضمين مكون `intlayerCompiler` الإضافي:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

قم ببناء تطبيقك لتحويل مكوناتك واستخراج المحتوى

```bash packageManager="npm"
npm run build # أو npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>

</Steps>

## تكوين TypeScript

يستخدم Intlayer ميزة زيادة الوحدات (module augmentation) للاستفادة من مزايا TypeScript وجعل قاعدة الكود الخاصة بك أكثر قوة وموثوقية. أدرج الأنواع المولّدة للحصول على الإكمال التلقائي وأخطاء الأنواع في محتواك.

يقوم `intlayer init` بذلك نيابة عنك:

```json5 fileName="tsconfig.json"
{
  // ... your existing configurations
  include: [
    // ... your existing includes
    ".intlayer/**/*.ts", // تضمين الأنواع المُنشأة تلقائيًا
  ],
}
```

## تكوين Git

يُولَّد مجلد `.intlayer` من ملفات المحتوى لديك، فأبقه خارج Git.

يقوم `intlayer init` بذلك نيابة عنك:

```plaintext fileName=".gitignore"
# تجاهل الملفات المُنشأة بواسطة Intlayer
.intlayer
```

## إضافة VS Code

لتحسين تجربة التطوير الخاصة بك مع Intlayer، يمكنك تثبيت **إضافة Intlayer الرسمية لـ VS Code**.

- [التثبيت من VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![الضغط على F12 فوق useIntlayer في Home.tsx يفتح ملف المحتوى home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

توفر هذه الإضافة ما يلي:

- **الإكمال التلقائي** لمفاتيح الترجمة.
- **اكتشاف الأخطاء في الوقت الفعلي** للترجمات المفقودة.
- **معاينة مضمنة (inline preview)** للمحتوى المترجم.
- **إجراءات سريعة** لإنشاء وتحديث الترجمات بسهولة.

تستخرج الإضافة أيضًا نص المكوّن، وتشغّل `build` و`fill` و`test` من علامة تبويب خاصة بها. وفي المحررات الأخرى، يوفّر [خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md) التنقل والإكمال التلقائي.

- [توثيق إضافة Intlayer لـ VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

## المضي قدمًا

يمكن للمترجمين تعديل النص داخل التطبيق أثناء تشغيله، أو خارج الكود في Intlayer Studio:

![المحرر المرئي: نص محدد داخل التطبيق، مع قيمه بالإنجليزية والفرنسية والإسبانية في لوحة جانبية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

## مراجع التوثيق

- [توثيق Intlayer](https://intlayer.org)
- [توثيق React Router v7](https://reactrouter.com/)
- [هوك useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/useIntlayer.md)
- [هوك useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/useLocale.md)
- [إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)
- [التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

أصبح لتطبيق React Router v7 لديك عنوان URL لكل لغة، ومحتوى له أنواع، ومبدّل لغة.

## الأسئلة الشائعة

<FAQ>

<Question title="ما هي الحلول المختلفة المتاحة لتدويل تطبيقات React Router v7؟">

لا يوفر React Router v7 أي طبقة رسائل، لذا يمكنك إقرانه بمكتبة تدويل (i18n):

- **`react-i18next`**: ناضجة، لكنها بلا أنواع افتراضيًا وتُحمَّل بكامل الـ namespace. تُحمَّل namespaces بصيغة JSON أثناء التشغيل، مع كاشف منفصل للغة المحلية يجب ربطه بالـ router.
- **`react-intl`**: حزم أخف وبعض الأنواع، لكن الكتالوجات تبقى مركزية. تستخدم رسائل ICU مع خطوة استخراج.
- **`Intlayer`**: محتوى بجانب كل مكوّن أو [مركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)، يُترجَم برمجياً وقت البناء، مع مفاتيح محددة الأنواع، وتوجيه مترجم، وخريطة موقع، وترجمة بالذكاء الاصطناعي، ومحرر مرئي، وIntlayer Studio.

انظر [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md) و [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md).

- [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md)
- [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة React Router لدي؟">

على TanStack Start، يبلغ حجم المكتبة 4.8 KB بضغط gzip، مقابل 13.0 KB لـ `use-intl` و20.0 KB لـ `react-i18next` ([قياس أداء TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)). هذا أقل بكثير من إعداد قائم على الـ namespaces: الصفحات المعروضة على الخادم تحل محتواها هناك، وتُستبعد المفاتيح واللغات غير المستخدمة. والباقي هو نصوصك: حمّل لغة واحدة في كل مرة باستخدام [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)، وأزل الحقول غير المستخدمة بخيار `purge` ([تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)).

- [القواميس الديناميكية: المجموعات والمتغيرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [اختبار أداء مكتبات i18n: الحزمة والأداء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="هل يمكنني الترحيل من react-i18next أو react-intl دون إعادة كتابة مكوناتي؟">

نعم. توفّر [محوّلات compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) واجهة API نفسها التي توفّرها `i18next` و`react-i18next` و`next-i18next` و`next-intl` و`use-intl` و`react-intl` و`vue-i18n` و`Lingui`، لكنها تقرأ قواميس Intlayer. وتبقى مكوّناتك كما هي. وللانتقال تدريجيًا إلى `useIntlayer`، اتبع [أدلة الترحيل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration.md). تتغير الـ imports فقط.

- [دليل ترحيل react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_react-i18next_to_intlayer.md)
- [الانتقال من i18next إلى Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)
- [محوّلات التوافق من Intlayer لمكتبات i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. وجّه [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) إلى ملفات JSON أو gettext PO لديك، فيقرؤها Intlayer ويكتبها في مكانها. في الإصدار v9، استخدم إضافتي [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) و[sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md). ويمكن أيضًا تقسيم ملفات `.content` [حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md). مع إضافة sync JSON تبقى ملفات `/messages/{locale}/{namespace}.json` مصدر الحقيقة، في الاتجاهين.

- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. يستخرج [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md) النص من مكوّناتك ويكتب ملف `.content` بجانب كل منها. تراجع diff بدل نسخ النصوص إلى فهرس واحدًا تلو الآخر. تشرح الخطوة 13 من هذا الدليل ذلك.

ويفعل [المترجم البرمجي (Compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) الشيء نفسه عند كل بناء. يفحص ملفات JSX وTSX وVue وSvelte عند كل تغيير، ويولّد القواميس ويبقيها متزامنة عبر hot module replacement، فلا توجد مفاتيح تُصان يدويًا.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

أما النص الذي لا يوجد إلا وقت التشغيل، مثل رسائل API، فيجب التصريح به. على الـ compiler أيضًا أن يميّز النص الظاهر للمستخدم عن منطق التطبيق مثل `className="active"` أو رمز الحالة، ما يتطلب بعض التعليقات التوضيحية في قاعدة شيفرة كبيرة. يتجنب [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md) ذلك بإبقائك مطّلعًا على كل تغيير.

- [أمر الاستخراج](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح `useIntlayer` إلى ملف المحتوى المصرح به، استخراج المحتوى من المكون، وتشغيل build و fill و test و push و pull من لوحة الأوامر أو علامة تبويب Intlayer.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: نفس التجربة في أي محرر يدعم LSP، مع الانتقال إلى التعريف وعروض القيمة المترجمة عند التمرير والإكمال التلقائي للمفاتيح. يدعم أيضًا استدعاءات `i18next` و `react-i18next` و `next-intl` و `use-intl`. ويوفّر كذلك البحث عن كل المراجع وتحذيرًا عند عدم التصريح بمفتاح في أي مكان، ما يساعدك أثناء الترحيل.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يكشف وثائق Intlayer و CLI إلى Cursor و VS Code و Claude Desktop و Claude Code و ChatGPT. فيجيب المساعد اعتمادًا على الوثائق الحالية بدل التخمين، ويمكنه تشغيل أوامر مثل `intlayer fill` بنفسه.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات مخصصة مثل `intlayer-config` و `intlayer-cli` و `intlayer-content`. وتوجد أيضًا مهارة لكل إطار عمل، وهي تعلّم الوكيل إعداد التوجيه لديك وأنواع عقد المحتوى.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: قاعدة `no-raw-text` ترصد النصوص المكتوبة مباشرة بدون تدويل. وتتحقق قواعد أخرى من مفاتيح القواميس الثابتة والمحتوى غير المستخدم.

</Question>
<Question title="كيف أضيف مقطع اللغة إلى المسارات؟">

ابدأ المسار بـ `/:locale?`، أو سمِّ الملف `($locale).about.tsx` مع التوجيه المعتمد على نظام الملفات (الخطوة 5). وفي الـ loader، يتيح لك `validatePrefix` إعادة خطأ 404 للغة لا تدعمها (الخطوة 9). يعيد `getLocalizedUrl` كتابة أي مسار باللغة المطلوبة، ويمنع 404 عرض صفحة مكررة.

</Question>
<Question title="هل يجب تضمين اللغة في عنوان URL؟">

لا. يقبل `routing.mode` القيم `"prefix-no-default"` (الافتراضية: `/about` و`/fr/about`) و`"prefix-all"` و`"no-prefix"` و`"search-params"`. ويمكن أن يكون لكل لغة [نطاقها الخاص](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_domains.md). وفي جميع الحالات، ينشئ `getMultilingualUrls` روابط `hreflang`. راجع [الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md). ينتج `prefix-all` المسار `/en/about`، وينتج `search-params` المسار `/about?locale=fr`، أما `no-prefix` فيحدد اللغة من الـ cookie أو الـ header أو النطاق. يربط `routing.domains` كل لغة بنطاقها. وتُحفظ اللغة المحلية في cookie في جميع الأوضاع.

- [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Question>
<Question title="هل يعمل هذا في وضع إطار عمل React Router مع SSR ومحملات البيانات؟">

نعم. المحتوى موجود في HTML الذي يرسله الخادم. في الـ loader أو الـ action، مرّر `params.locale` إلى `getIntlayer` كما تفعل `meta` في الخطوة 9. وعند التنقل من جهة العميل، يحافظ `LocalizedLink` على اللغة. اللغة المحلية النشطة متاحة في الـ loaders والـ actions، فتُترجم بيانات الخادم في المرور نفسه مع الصفحة، ويحافظ التنقل من جهة العميل على اللغة دون إعادة تحميل كاملة.

</Question>
<Question title="كيف أضيف وسوم hreflang لتحسين محركات البحث؟">

أنشئ عناوين URL بـ `getMultilingualUrls`، وأعدها من دالة `meta` الخاصة بالمسار مع مدخل `x-default`. لخريطة الموقع، يكتب `generateSitemap` الروابط نفسها. صرّح بمسارها عبر `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="كيف أنشئ مبدل لغة يحافظ على الصفحة الحالية؟">

أزل اللغة من المسار الحالي بـ `getPathWithoutLocale`، ثم مرّر المسار إلى `getLocalizedUrl` (الخطوة 10). للحفاظ على معاملات الاستعلام، أضف `search` من `useLocation` إلى المسار. وللحفاظ على موضع التمرير، أضف `preventScrollReset` إلى `Link`. يبقى المستخدم في الصفحة نفسها بدل الانتقال إلى الصفحة الرئيسية. يوفّر `useLocale` اللغة الحالية واللغات المتاحة.

</Question>
<Question title="كيف أترجم التطبيق تلقائياً باستخدام الذكاء الاصطناعي؟">

شغّل [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md). يترجم الأمر المحتوى الناقص باستخدام مزوّد الذكاء الاصطناعي ومفتاح API الخاصين بك. في [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)، أضف `--git-diff` لترجمة ما تغيّر في الفرع فقط.

- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)

</Question>
<Question title="هل يدعم Intlayer صيغ الجمع والجنس والنصوص المنسقة؟">

نعم: [صيغ الجمع (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)، [المحتوى القائم على النوع الاجتماعي (gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)، الشروط، [الإدراجات (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)، [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)، و [المنسقات (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md) للأرقام والتواريخ والعملات.

- [صيغ الجمع (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)
- [المحتوى القائم على النوع الاجتماعي (gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)
- [الإدراجات (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [المنسقات (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md)

</Question>
<Question title="كيف يمكن للمترجمين تحرير المحتوى دون لمس الكود؟">

في [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)، ينقرون على نص في التطبيق قيد التشغيل، ويُكتب التغيير في ملفات المحتوى لديك. وفي [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)، يُدار المحتوى خارج الكود، ويحدّث [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) التطبيق دون نشر. يمكنك استضافة المحرر المرئي على بنيتك التحتية الخاصة.

- [المحرر المرئي (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Question>
<Question title="ما هي تكلفة المحرر المرئي؟ هل هو مبالغ فيه إذا لم أكن بحاجة إليه؟">

[المحرر المرئي لـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) ذو **تكلفة معدومة** على تطبيقك إذا لم يتم إعداده. لا يتم تحميل المنطق الإضافي إلا إذا تم تمكينه صراحة وعند الحاجة فقط.

- [المحرر المرئي لـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)

حتى في حال تمكينه، فإن التأثير خفيف للغاية (+5 كيلوبايت، يتم تحميلها ديناميكيًا فقط عند التنشيط) لأن الجزء الأكبر من المنطق تتم معالجته بواسطة محرر الخادم على [studio.intlayer.org](https://studio.intlayer.org) أو عبر حزمة `intlayer-editor`. إذا كنت بحاجة فقط إلى حل ترجمة بسيط دون تحرير مرئي، فإن Intlayer لا يضيف أي عبء على تطبيقك.

</Question>
<Question title="هل Intlayer مجاني ومفتوح المصدر؟">

نعم، بموجب ترخيص Apache 2.0، بما في ذلك المشاريع التجارية. ويشمل ذلك المكتبة وCLI والمترجم البرمجي والمحرر المرئي. أما Intlayer Studio المستضاف فهو خدمة مدفوعة اختيارية، ويمكنك [استضافته بنفسك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

- [استضافتها ذاتيًا (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

</Question>

</FAQ>
