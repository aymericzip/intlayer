---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next з App Router у Next.js 16: посібник з налаштування"
description: "Налаштуйте next-i18next v16 у застосунку на Next.js 16 з App Router: proxy.ts, getT у серверних компонентах, useT у клієнтських, простори імен і SEO-метадані."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - інтернаціоналізація
  - блог
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Як налаштувати next-i18next з App Router у Next.js 16

## Зміст

<TOC/>

## Що таке next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) це тонкий шар над `i18next` і `react-i18next`, який бере на себе інтеграцію з Next.js: визначення локалі в proxy, розподіл між сервером і клієнтом і передачу завантажених перекладів у браузер.

З версії 16 він підтримує App Router. Серверні компоненти викликають `await getT()`, клієнтські компоненти викликають `useT()`, а `createProxy()` визначає мову в `proxy.ts`. API для Pages Router (`appWithTranslation`, `serverSideTranslations`) досі доступний у `next-i18next/pages`.

Він працює з React Server Components: будь-який серверний компонент, layout або `generateMetadata` може напряму викликати `await getT("namespace")`, не передаючи `t` вниз через props.

Ще обираєте бібліотеку? Прочитайте [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md) або [посібник з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_next-intl.md).

## Налаштування next-i18next у Next.js App Router

Посібник використовує next-i18next 16 з Next.js 16 і локаль в URL (`/en/about`, `/fr/about`). Ось структура, яку ви отримаєте:

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="Встановіть next-i18next, i18next і react-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="Створіть файли перекладів за просторами імен">

Кожна локаль отримує по одному JSON-файлу на простір імен (namespace). Сторінка завантажує лише ті простори імен, які використовує.

<Tabs group="locale">
 <Tab value='en' label='Англійська'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Французька'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> Файли в `public/locales/` теж працюють, але лише на звичайному Node-сервері. На Vercel та інших serverless-платформах `public/` недоступна у файловій системі під час виконання, тому тримайте файли в застосунку й завантажуйте їх через `resourceLoader` (наступний крок).

</Step>
<Step number={3} title="Налаштуйте next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

Імпортуйте тип з `next-i18next/proxy`, щоб конфігурацію можна було безпечно завантажувати в proxy. Встановіть `hideDefaultLocale: true`, якщо мова за замовчуванням не повинна мати префікса (`/about` замість `/en/about`).

</Step>
<Step number={4} title="Визначайте локаль у proxy.ts (middleware Next.js 16)">

Next.js 16 замінює `middleware.ts` на `proxy.ts`:

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

Proxy читає мову з cookie, потім із заголовка `Accept-Language`, потім бере `fallbackLng` і перенаправляє `/about` на `/en/about`. У Next.js 15 і раніше використовуйте `createMiddleware` з `next-i18next/middleware` у `middleware.ts`.

</Step>
<Step number={5} title="Завантажте переклади в кореневому layout">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

`generateI18nStaticParams()` попередньо рендерить по одній версії кожної сторінки для кожної мови. `getResources()` серіалізує переклади, потрібні клієнтським компонентам. Без другого й третього аргументів він надсилає в HTML кожен простір імен кожної підтримуваної мови, тож перелічіть простори імен, які використовують ваші клієнтські компоненти, а також поточну мову й fallback.

</Step>
<Step number={6} title="Використовуйте переклади в серверних компонентах через getT">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

У Next.js 16.3 і новіших `getT()` читає мову із сегмента `[lng]`, не роблячи маршрут динамічним, тож статичний prerendering продовжує працювати. Route Handlers і Server Actions не мають сегмента маршруту: передайте мову самостійно через `getT("home", { lng })`.

Для `<Trans>` у серверному компоненті імпортуйте його з `react-i18next/TransWithoutContext` і передайте і `t`, і `i18n`.

</Step>
<Step number={7} title="Використовуйте переклади в клієнтських компонентах через useT">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

`useT` працює, бо кореневий layout обгортає застосунок в `I18nProvider`. `<Trans>` для клієнтських компонентів експортується з `next-i18next/client`.

</Step>
<Step number={8} title="Типізуйте ключі перекладів">

Вкажіть `i18next` на свої англійські файли. Тоді TypeScript перевіряє кожен ключ, переданий у `t()`, і на сервері, і на клієнті.

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

Після цього `t("counter.increment")` компілюється, а `t("counter.incremnt")` видає помилку. TypeScript не перевіряє, чи має французький файл ті самі ключі.

</Step>
<Step number={9} title="Перемикання мови" isOptional={true}>

Коли локаль є в URL, змінити мову означає перейти на той самий шлях з іншим префіксом:

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="Вибір мови">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Proxy зберігає нову мову в cookie для наступного візиту. Якщо локалі немає в URL (`localeInPath: false`), використовуйте натомість хук `useChangeLanguage()` з `next-i18next/client`.

</Step>
<Step number={10} title="Перекладіть метадані й додайте hreflang" isOptional={true}>

`getT` працює і в `generateMetadata`. Додайте `alternates.languages`, щоб Next.js відрендерив посилання `hreflang`:

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="Перелічіть усі локалі в sitemap" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

Саме тому matcher proxy вище виключає `sitemap.xml` і `robots.txt`: інакше їх було б перенаправлено на `/en/sitemap.xml`. У `robots.txt` забороніть приватні маршрути під кожним префіксом (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). Решту описує [посібник з i18n та SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/internationalization_and_SEO.md).

</Step>
</Steps>

### Pages Router

Проєкти на Pages Router зберігають API v15 з `next-i18next/pages`: `appWithTranslation` в `_app`, `serverSideTranslations` у `getStaticProps`. Під час міграції обидва роутери можуть співіснувати в одному застосунку; налаштування описано в [README next-i18next](https://github.com/i18next/next-i18next).

## Що показує бенчмарк про next-i18next

[Бенчмарк i18n для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md) збирає той самий застосунок Next.js на 10 сторінок і 10 локалей з кожною бібліотекою і вимірює, що доходить до браузера. `next-i18next` тестувався у версії 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Конфігурація (gzip)                 | Розмір бібліотеки | Середній JS сторінки | Витік інших локалей | Витік інших сторінок |
| :---------------------------------- | ----------------: | -------------------: | ------------------: | -------------------: |
| База (без i18n)                     |                 - |             141.0 KB |                0.0% |                 0.0% |
| `next-i18next`                      |           19.7 KB |             169.5 KB |               50.0% |                89.8% |
| `@intlayer/next-i18next` (compat)   |            9.4 KB |             150.7 KB |                0.0% |                 0.0% |
| `next-intlayer` (нативний Intlayer) |            5.5 KB |             141.3 KB |                0.0% |                 0.0% |

Що варто запам'ятати:

- Коли кожен простір імен завантажується в корені, 89.8% перекладеного контенту, який отримує сторінка, належить іншим сторінкам. Викликайте `getT("namespace")` на кожній сторінці й передавайте в `getResources()` лише ті простори імен, які використовують ваші клієнтські компоненти.
- Щоб не пускати інші локалі в HTML, передавайте в `getResources()` поточну мову та fallback, як у кроці 5.
- Provider і хук важать близько 19.7 KB gzip на кожній сторінці, незалежно від контенту.

## Уже використовуєте next-i18next?

Адаптер [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-i18next.md) замінює runtime через плагін у `next.config.ts` і залишає ваші імпорти та компоненти next-i18next без змін. Це рядок «compat» у таблиці вище. Для коду на чистому i18next є [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/i18next.md). [Посібник з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-i18next_to_intlayer.md) крок за кроком описує перехід.

## Часті запитання

<FAQ>

<Question title="Чи підтримує next-i18next App Router у Next.js?">

Так, з версії 16. Він надає `getT()` для серверних компонентів, `useT()` для клієнтських компонентів і `createProxy()` для визначення локалі. API для Pages Router переїхав у `next-i18next/pages`.

</Question>

<Question title="Як використовувати next-i18next у серверних компонентах?">

Викличте `const { t } = await getT("namespace")` у будь-якому серверному компоненті, layout або `generateMetadata`. Перед цим один раз викличте `initServerI18next(config)` у кореневому layout. У Route Handlers і Server Actions передавайте мову через `getT("namespace", { lng })`.

</Question>

<Question title="Як завантажувати лише ті простори імен, які потрібні сторінці?">

На сервері `getT("home")` завантажує простір імен `home` для цієї сторінки. Для клієнта передайте список просторів імен і мов у `getResources(i18n, namespaces, languages)`, інакше він серіалізує їх усі.

</Question>

<Question title="Що обрати: next-i18next чи next-intl?">

Обидві підтримують App Router і серверні компоненти. next-intl читає ICU-повідомлення. next-i18next зберігає екосистему i18next: її плагіни, backends і ключі множини `_one` / `_other`. [Порівняння](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md) розглядає розмір бандла, типи та маршрутизацію.

</Question>

<Question title="Чи потрібен мені ще middleware.ts?">

У Next.js 16 використовуйте `proxy.ts` з `createProxy`. `createMiddleware` з `next-i18next/middleware` залишено для Next.js 15 і раніших версій.

</Question>

</FAQ>

## Що далі

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md)
- [Налаштування next-intl у Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_next-intl.md)
- [Налаштування Intlayer у Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18next_vs_intlayer-i18next.md)
- [Бенчмарк i18n для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)
- [Інтернаціоналізація та SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/internationalization_and_SEO.md)
- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Коли простори імен на кшталт common.json і about.json типізовано через module augmentation в i18next, ви фактично вже визначили схему контенту. Наступне питання: де ця схема живе і хто її редагує. Sanity ставиться до неї як до повноцінної частини системи: ви моделюєте поля, посилання та валідацію в коді, а редактори працюють з тією самою моделлю в Sanity Studio замість того, щоб вручну правити JSON для кожної локалі.

Контент зберігається в Content Lake як структурований JSON, доступний для запитів через GROQ і через API, а локаль там це поле, а не папка. У застосунку на Next.js з App Router можна отримати простір імен на сервері, передати його у ваш i18n-provider саме так, як очікує цей підхід, і живити тим самим джерелом застосунки, листи та агентів. Коли локалей і поверхонь стає більше, схема залишається контрактом, а шаром доставки залишається i18next.

</Sponsor>
