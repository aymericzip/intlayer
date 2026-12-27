---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - الدليل الكامل لترجمة تطبيقك"
description: "إعداد Intlayer في Remix 3: اكتشاف اللغة في وسيط الموجّه، ومعالجات مسارات وعروض مترجمة، وعناوين URL مترجمة."
keywords:
  - تدويل
  - توثيق
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - معايير الويب
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "إضافة الروابط المترجمة: `localizeHref` و`localize(redirect)` وJSX runtime الخاص بـ `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "استخدام الوسيط البرمجي وخطافات remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "التوثيق الأولي لـ Remix 3"
author: aymericzip
---

# ترجم موقع Remix 3 الخاص بك باستخدام Intlayer

أعدّ i18n في تطبيق **Remix 3** باستخدام **Intlayer**: توجيه يراعي اللغة، وإعلانات محتوى آمنة من حيث النوع، ومكونات JSX تُعرض على الخادم، على Node.js وBun وDeno وCloudflare Workers.

## ما هو Remix 3؟

**Remix 3** هو **إطار عمل ويب قابل للتركيب، مستقل عن بيئة التشغيل ومبني بالكامل على معايير الويب**. لا يرتبط بأداة تجميع ولا بواجهة خادم خاصة، ويُوزَّع على شكل حزم أحادية الغرض:

- **`remix/fetch-router`** (أو `remix/router`): توجيه خفيف ومتوافق مع المعايير مبني على Fetch API (`Request` و `Response`).
- **`remix/component`**: نموذج مكونات JSX (`jsxImportSource: "remix/component"`). المكون عبارة عن دالة إعداد تستقبل Handle وتعيد دالة عرض، مما يجعله يشبه React ولكنه يحتفظ بالحالة في نطاقات إغلاق JavaScript عادية.
- **`remix/middleware/render`**: يثبت `context.render(<Page />)` في كل طلب، مما يرسل شجرة JSX كاستجابة HTML `Response` متدفقة.
- **`remix/node-fetch-server`**: محولات خادم لـ Node.js، مع دعم أصلي لـ Bun و Deno وبيئات الحافة (edge).
- **`remix/cookie`**: تحليل وتسلسل ملفات تعريف الارتباط بطريقة مشفرة وآمنة.

تضيف **`remix-intlayer`** وسيطًا للغة وخطافات `useIntlayer` / `useDictionary` / `useLocale` الخاصة بـ `react-intlayer`، مرتبطة بسياق طلب Remix. مع **Intlayer** تحصل على أمان وقت التجميع، وترجمات مؤتمتة بالذكاء الاصطناعي، وعرض على الخادم بدون أعباء إضافية، وتوجيه للغات.

## جدول المحتويات

<TOC/>

## لماذا تختار Intlayer على البدائل؟

مقارنةً بـ `i18next` أو محمّلات الترجمة المخصصة، يقدم Intlayer:

<AccordionGroup>
<Accordion header="تغطية كاملة لـ Remix 3 ومعايير الويب">

ترتبط `remix-intlayer` بموجه Fetch في Remix 3 كوسيط مبني على معايير الويب (`Request` و`Response` و`Headers` و`URL`). تقرأ اللغة من مسار URL أو ملفات تعريف الارتباط أو ترويسة `Accept-Language` وتتيحها للمعالجات والعروض ومكونات `remix/component`، دون تمريرها يدويًا ودون تقييدك ببيئة تشغيل معينة.

</Accordion>
<Accordion header="تصريحات محتوى آمنة من حيث النوع">

لا مفاتيح JSON سائبة ولا أعطال وقت التشغيل بسبب مفاتيح مفقودة. يتحقق TypeScript من كل لغة معلنة وينبهك وقت البناء عندما تكون ترجمة مفقودة أو غير صالحة.

![خطأ TypeScript في home.content.ts: ترجمة en مفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="لا توجد أعباء حزمة إضافية على الخادم">

يعرض Remix 3 مكونات JSX على الخادم ويبث HTML، فلا يصل إلى المخرجات إلا نص اللغة المطلوبة. لا حاجة إلى حزمة hydration أو فهرس ترجمات ما لم يُعلَّم المكون بأنه `clientEntry`.

</Accordion>
<Accordion header="جاهز لوكلاء الذكاء الاصطناعي والأتمتة">

توجد إعلانات المحتوى (`.content.ts`) بجوار منطق المسارات، مما يقلل السياق الذي يحتاجه النموذج اللغوي الكبير (LLM). يؤتمت `intlayer fill` و`intlayer test` الترجمات في CI/CD بتكلفة مزود الذكاء الاصطناعي الخاص بك.

</Accordion>
<Accordion header="محرر مرئي وIntlayer Studio">

يتيح [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) المستضاف ذاتيًا و[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) للمحررين غير التقنيين والمترجمين وكتّاب المحتوى تحديث المحتوى دون إعادة نشر الكود.

![المحرر المرئي: نص محدد داخل التطبيق، مع قيمه بالإنجليزية والفرنسية والإسبانية في لوحة جانبية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [محررًا مرئيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [نظام إدارة محتوى عن بُعد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## دليل خطوة بخطوة

<Tabs defaultTab="code">
  <Tab label="الكود" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="عرض توضيحي CodeSandbox - كيفية تدويل تطبيقك باستخدام Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="عرض تجريبي" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="عرض تجريبي لقالب Intlayer Remix 3"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

شاهد [قالب التطبيق](https://github.com/aymericzip/intlayer-remix-3-template) على GitHub.

<Steps>
<Step number={1} title="تثبيت التبعيات">

قم بتثبيت `intlayer` و `remix-intlayer` و `remix` (الإصدار 3) باستخدام مدير الحزم المفضل لديك:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: محرك التدويل الأساسي الذي يوفر إدارة التكوين، والتصريح عن القواميس (`t()`, `Dictionary`)، وأدوات CLI، ومفسر وقت التشغيل.
- **`remix-intlayer`**: تكامل Remix 3: وسيط الموجه `intlayer()` الذي يحدد لغة كل طلب، وخطافات `useIntlayer` و `useDictionary` و `useLocale` التي تقرأها في أي مكان لاحق.
- **`remix`**: حزمة إطار عمل Remix 3 الموحدة التي تصدر `remix/router` و `remix/routes` و `remix/component` و `remix/middleware/render` و `remix/node-fetch-server`.

</Step>
<Step number={2} title="تكوين Intlayer">

### البنية

يُسجَّل `intlayer()` في `createRouter()` قبل `render()`. يزيل بادئة اللغة قبل أن يطابق الموجه، فيعلن `src/routes.ts` كل مسار مرة واحدة دون مقطع `:locale`. يعمل باقي الطلب داخل نطاق `AsyncLocalStorage`، فيقرأ `useIntlayer` / `useLocale` اللغة دون وسيطات. توضع إعلانات المحتوى بجوار العروض في `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### التكوين

أنشئ ملف `intlayer.config.ts` في جذر مشروعك لتحديد اللغات المدعومة وإعدادات التدويل:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.ARABIC],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.ARABIC],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.ARABIC],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> لمزيد من خيارات التكوين، يرجى مراجعة [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [وثائق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Step>
<Step number={3} title="التصريح عن محتواك متعدد اللغات">

صرح عن محتواك المترجم في ملف `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      ar: "مرحبًا بك في Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      ar: "تطبيق تركيبي مبني على معايير الويب مع دعم تدويل أصلي.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      ar: "تغيير اللغة:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> يدعم Intlayer أيضًا تنسيقات JSON و YAML و CommonJS. راجع [وثائق التصريح عن المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [وثائق التصريح عن المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

![الضغط على F12 فوق useIntlayer في Home.tsx يفتح ملف المحتوى home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="بناء قواميس Intlayer">

قم بتجميع تعريفات القواميس لإنشاء أنواع TypeScript وسجلات وقت التشغيل:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

يقوم هذا الأمر بتجميع المحتوى في دليل `.intlayer`، مما يتيح الإكمال التلقائي لـ TypeScript والبحث السريع في القواميس.

</Step>
<Step number={5} title="إضافة وسيط Intlayer البرمجي">

يوفر Remix 3 مسار وسائط برمجية قابلاً للتكوين عبر `createRouter({ middleware: [...] })`.

توفر `remix-intlayer` الوسيط البرمجي `intlayer()`، وهو نظير وكلاء `next-intlayer` و`vite-intlayer` في Remix. لكل طلب وارد:

1. **يوجّه اللغة** وفق `routing.mode` (القيمة الافتراضية `prefix-no-default`). يُعاد توجيه URL الخالي من بادئة اللغة إلى URL المترجم للغة المكتشفة (ملف تعريف التخزين `INTLAYER_LOCALE` أو الترويسة المخصصة `x-intlayer-locale`، ثم تفاوض `Accept-Language` القياسي، ثم `defaultLocale`) ما لم تكن تلك اللغة لا تحتاج إلى بادئة. يُخدَّم URL ذو البادئة مثل `/fr/about` **من المسار `/about`** بالفرنسية، ويُعاد توجيه `/en/about` إلى `/about`، وتُطبق قواعد `routing.rewrite` في الاتجاهين (`/fr/about` → `/fr/a-propos`). في وضع `search-params` يحمل URL اللغة على شكل `?locale=`. تُعامل الملفات الثابتة، ونطاقات اللغات عند استخدام `routing.domains`، كما في التكاملات الأخرى.
2. **يحدد اللغة** في سياق طلب Remix على شكل `context.intlayer` (أو `context.get(Intlayer)`)، مع `locale` و`defaultLocale` و`availableLocales`.
3. **يحفظ اللغة** عبر ملف تعريف الارتباط / الترويسة المهيأة، لتحدد الطلبات التالية اللغة نفسها.

لذلك تُعلن المسارات مرة واحدة دون مقطع `:locale` في كل أوضاع التوجيه. يعمل باقي الطلب داخل نطاق `AsyncLocalStorage` مرتبط بسياق الطلب، فتقرأ الخطافات اللغة دون وسيطات في معالجات المسارات والعروض ومكونات `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// في أي مكان بعد الوسيط البرمجي
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

يعمل `useIntlayer("home", "fr")` أو `useIntlayer("faq", { item: 2 })` على تجاوز لغة الطلب لاستدعاء واحد، ويقرأ `useDictionary(homeContent)` قاموساً مستورداً بدلاً من المفتاح. خارج الطلب، ترجع الخطافات إلى اللغة الافتراضية.

> يُعد الوسيط البرمجي أيضاً قواميس Intlayer عند بدء تشغيل الخادم، لذلك لن يؤدي فقدان `intlayer build` إلى ترك السجل فارغاً.

> اضبط `routing.enableProxy: false` في `intlayer.config.ts` للإبقاء على تحديد اللغة فقط والتعامل مع التوجيه بنفسك. يترك `intlayer({ ignore })` الطلبات المطابقة دون تعديل (بادئة API على سبيل المثال)، بينما يتحكم `intlayer({ isDevServer })` فيما إذا كانت اللغة المخزنة تحدد عمليات إعادة التوجيه في الوضع التلقائي الافتراضي لـ `enableProxy`.

</Step>
<Step number={6} title="تعريف مسارات آمنة من حيث النوع">

حدد مسارات تطبيقك باستخدام `route()` من `remix/routes`. أعلنها مرة واحدة دون مقطع لغة، ويخدّم الوسيط كل اللغات من خلالها:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

يمنحك `route()` إنشاء عناوين URL آمنًا من حيث النوع في كامل التطبيق، ويطبق `getLocalizedPath` وضع التوجيه عليها:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="عرض الصفحات المترجمة باستخدام JSX">

يقدم Remix 3 واجهة المستخدم باستخدام مكونات JSX من `remix/component`. المكون عبارة عن **دالة إعداد** تستقبل `Handle` وتعيد **دالة عرض**. يتم تشغيل الإعداد مرة واحدة لكل نسخة، ويعمل العرض مع كل تحديث، وتُقرأ الخصائص عبر `handle.props`.

ابدأ بهيكل `Document` مشترك يحدد سمات `<html lang="..." dir="...">` من اللغة المحددة بواسطة الوسيط البرمجي:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

ثم أنشئ الصفحة الرئيسية. تقرأ القاموس المترجم باستخدام `useIntlayer` وتعرض محوّل لغات اعتمادًا على الخاصية `pathname` التي يمررها الموجه في الخطوة 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> إن JSX في Remix ليس React: يُكتب `class` كما هو (ويُقبل `className` أيضاً)، ويتم تشغيل عمليات إعادة العرض بشكل صريح باستخدام `handle.update()`. يتم تخطي القيم المحشوة تلقائياً. خطافات Intlayer هي دوال عادية تقرأ نطاق الطلب، لذا يمكن استدعاؤها من دالة الإعداد أو دالة العرض على حد سواء.

</Step>
<Step number={8} title="ربط الموجه والخادم">

أضف البرمجية الوسيطة `render()` من `remix/middleware/render` بجانب برمجية Intlayer الوسيطة. حيث تقوم بتثبيت `context.render(node, init)` في كل طلب، مما يرسل شجرة JSX كاستجابة HTML `Response` (مع إضافة `<!DOCTYPE html>` في البداية وتعيين ترويسة `Content-Type`):

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> يقبل `context.render` معاملاً اختيارياً `ResponseInit` كوسيط ثانٍ، على سبيل المثال `context.render(<NotFoundPage />, { status: 404 })`. تظل اللغة المحددة قابلة للوصول من المعالج كـ `context.intlayer.locale`، على سبيل المثال لإنشاء استجابة `Response.json`.

أخيرًا، قم بإتاحة الموجه من خلال معالج `fetch` قياسي. يعمل نفس الموجه بسلاسة على Node.js و Bun و Deno و Cloudflare Workers:

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`الخادم يعمل على http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="الروابط الدولية" isOptional={true}>

يعيد الـ middleware توجيه الزوار الفرنسيين من `/about` إلى `/fr/about`. اربط مباشرة بعنوان URL المترجم: توفّر إعادة التوجيه وتحصل محركات البحث على العنوان الصحيح. يوطّن هذا المكوّن الـ `href` الخاص به للغة الطلب:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

تبقى الروابط الخارجية والمسارات النسبية (`#faq`، `../`) والملفات (`/logo.png`) كما هي.

<Tabs group="localized-link">
  <Tab label="مكوّن" value="component">

في معالج المسار، وطّن إعادة التوجيه بالطريقة نفسها. مع الدالة أدناه، يعيد `localizedRedirect("/about")` التوجيه إلى `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

في معالج المسار، غلّف `redirect` (`remix/response/redirect`) بـ `localize`: يعيد `localizedRedirect("/about")` التوجيه إلى `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- مرّر `locale` لإعادة التوجيه إلى لغة أخرى: يعيد `localize(redirect, { locale: "es" })("/about")` التوجيه إلى `/es/about`.

  </Tab>
  <Tab label="إضافة" value="plugin">

استخدم `remix-intlayer` كمصدر استيراد JSX بدلاً من `remix/component`: تُوطَّن عناصر `<a>` في العروض عند العرض، دون `LocalizedLink`، وينتقل `<a href="/about">` إلى `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

مع الإضافة، تتبع الروابط لغة الطلب. الرابط المؤدي إلى لغة أخرى، كما في مبدّل اللغة، يحدّدها عبر `hreflang`: ينتقل `<a href="/about" hreflang="es">` إلى `/es/about`. لإعادة التوجيه، استخدم `localize(redirect)` (التبويب السابق).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="تدقيق وملء الترجمات تلقائيًا">

يوفر Intlayer أداة سطر أوامر (CLI) لتدقيق الترجمات المفقودة وملئها تلقائيًا باستخدام الذكاء الاصطناعي:

```bash packageManager="npm"
# تدقيق الترجمات المفقودة
npx intlayer test

# ملء الترجمات المفقودة بالذكاء الاصطناعي
npx intlayer fill
```

```bash packageManager="pnpm"
# تدقيق الترجمات المفقودة
pnpm dlx intlayer test

# ملء الترجمات المفقودة بالذكاء الاصطناعي
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# تدقيق الترجمات المفقودة
yarn dlx intlayer test

# ملء الترجمات المفقودة بالذكاء الاصطناعي
yarn dlx intlayer fill
```

```bash packageManager="bun"
# تدقيق الترجمات المفقودة
bun x intlayer test

# ملء الترجمات المفقودة بالذكاء الاصطناعي
bun x intlayer fill
```

</Step>
</Steps>

## تكوين TypeScript

وجّه JSX نحو بيئة تشغيل `remix/component` وتأكد من أن ملف `tsconfig.json` الخاص بك يتضمن أنواع `.intlayer` المنشأة:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` هو ما يجعل `<HomePage />` يتم تحليله إلى `createElement` الخاص بـ Remix بدلاً من React.

## الخاتمة

يمنحك Remix 3 وIntlayer حزمة خفيفة ومكتوبة الأنواع بالكامل ومحمولة بين بيئات التشغيل ومبنية على معايير الويب المفتوحة، من صفحات التسويق المترجمة إلى الخدمات الموزعة عالميًا والمعروضة على الحافة.

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أكتشف لغة المستخدم في Remix 3؟">

سجّل `intlayer()` في `createRouter()` قبل `render()`. في وضع التوجيه الافتراضي، يستخدم بادئة URL أولًا. وفي غيابها، يقرأ اللغة المخزنة (ملف تعريف الارتباط `INTLAYER_LOCALE` أو ترويسة `x-intlayer-locale`)، ثم `Accept-Language`، ثم `defaultLocale`. اقرأ النتيجة عبر `useLocale()` في أي مكان من الطلب، أو عبر `context.intlayer.locale` في المعالج.

</Question>

<Question title="كيف أضيف وسوم hreflang إلى تطبيق Remix 3؟">

صيّر `<link rel="alternate">` لكل لغة في `<head>` بمكوّن المستند لديك. تعيد `getMultilingualUrls` من `intlayer` عنوان URL المترجم لمسار ما لكل لغة مصرَّح بها:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

أضف أصل موقعك قبل كل عنوان URL، لأن محركات البحث تتوقع روابط `hreflang` مطلقة.

</Question>

<Question title="هل يعمل Intlayer مع Remix 3 على Cloudflare Workers أو Bun؟">

نعم. `remix-intlayer` هو middleware لموجّه Fetch، لذا يعمل الموجّه نفسه على Node.js وBun وDeno وCloudflare Workers. ويحتفظ بلغة الطلب في `AsyncLocalStorage` من `node:async_hooks`. على Cloudflare Workers، فعّل علامة التوافق `nodejs_compat` في إعدادات Wrangler لتتوفر هذه الوحدة.

</Question>

</FAQ>
