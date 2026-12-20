---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next и Next.js 16 App Router: руководство по настройке"
description: "Настройка next-i18next v16 в приложении на Next.js 16 App Router: proxy.ts, getT в Server Components, useT в Client Components, namespaces и SEO-метаданные."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - интернационализация Next.js
  - Блог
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

# Как настроить next-i18next в Next.js 16 App Router

## Содержание

<TOC/>

## Что такое next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) это тонкий слой поверх `i18next` и `react-i18next`, который берёт на себя интеграцию с Next.js: определение локали в proxy, разделение между сервером и клиентом и передачу загруженных переводов в браузер.

С версии 16 библиотека поддерживает App Router. Server Components вызывают `await getT()`, Client Components вызывают `useT()`, а `createProxy()` определяет язык в `proxy.ts`. API для Pages Router (`appWithTranslation`, `serverSideTranslations`) по-прежнему доступен в `next-i18next/pages`.

Она работает с React Server Components: любой Server Component, layout или `generateMetadata` может напрямую вызвать `await getT("namespace")`, не передавая `t` вниз через props.

Ещё выбираете библиотеку? Прочитайте [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md) или [руководство по next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_next-intl.md).

## Настройка next-i18next в Next.js App Router

В руководстве используются next-i18next 16 и Next.js 16, локаль указывается в URL (`/en/about`, `/fr/about`). Вот структура, которая получится в итоге:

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
<Step number={1} title="Установите next-i18next, i18next и react-i18next">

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
<Step number={2} title="Создайте файлы переводов по namespaces">

Для каждой локали создаётся один JSON-файл на namespace. Страница загружает только те namespaces, которые использует.

<Tabs group="locale">
 <Tab value='en' label='Английский'>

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
 <Tab value='fr' label='Французский'>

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

> Файлы в `public/locales/` тоже работают, но только на обычном Node-сервере. На Vercel и других serverless-платформах `public/` недоступна в файловой системе во время выполнения, поэтому держите файлы внутри приложения и загружайте их через `resourceLoader` (следующий шаг).

</Step>
<Step number={3} title="Настройте next-i18next">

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

Импортируйте тип из `next-i18next/proxy`, чтобы конфигурацию можно было безопасно загружать в proxy. Установите `hideDefaultLocale: true`, если у языка по умолчанию не должно быть префикса (`/about` вместо `/en/about`).

</Step>
<Step number={4} title="Определите локаль в proxy.ts (middleware Next.js 16)">

В Next.js 16 `proxy.ts` заменяет `middleware.ts`:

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

Proxy читает язык из cookie, затем из заголовка `Accept-Language`, затем берёт `fallbackLng` и перенаправляет `/about` на `/en/about`. В Next.js 15 и более ранних версиях используйте `createMiddleware` из `next-i18next/middleware` в `middleware.ts`.

</Step>
<Step number={5} title="Загрузите переводы в корневом layout">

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

`generateI18nStaticParams()` пре-рендерит по одной версии каждой страницы на язык. `getResources()` сериализует переводы, нужные Client Components. Без второго и третьего аргументов он отправляет в HTML все namespaces всех поддерживаемых языков, поэтому перечислите namespaces, которые используют ваши Client Components, а также текущий язык и fallback.

</Step>
<Step number={6} title="Используйте переводы в Server Components через getT">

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

В Next.js 16.3 и новее `getT()` читает язык из сегмента `[lng]`, не делая маршрут динамическим, поэтому статический пре-рендеринг продолжает работать. У Route Handlers и Server Actions нет сегмента маршрута: передайте язык сами через `getT("home", { lng })`.

Для `<Trans>` в Server Component импортируйте его из `react-i18next/TransWithoutContext` и передайте и `t`, и `i18n`.

</Step>
<Step number={7} title="Используйте переводы в Client Components через useT">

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

`useT` работает, потому что корневой layout оборачивает приложение в `I18nProvider`. `<Trans>` для Client Components экспортируется из `next-i18next/client`.

</Step>
<Step number={8} title="Типизируйте ключи переводов">

Укажите `i18next` на ваши английские файлы. После этого TypeScript проверяет каждый ключ, переданный в `t()`, и на сервере, и на клиенте.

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

С этой настройкой `t("counter.increment")` компилируется, а `t("counter.incremnt")` выдаёт ошибку. TypeScript не проверяет, что во французском файле те же ключи.

</Step>
<Step number={9} title="Переключите язык" isOptional={true}>

Когда локаль указана в URL, смена языка означает переход на тот же путь с другим префиксом:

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
    <nav aria-label="Выбор языка">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Proxy сохраняет новый язык в cookie для следующего визита. Если локаль не указывается в URL (`localeInPath: false`), используйте вместо этого хук `useChangeLanguage()` из `next-i18next/client`.

</Step>
<Step number={10} title="Переведите метаданные и добавьте hreflang" isOptional={true}>

`getT` работает и в `generateMetadata`. Добавьте `alternates.languages`, чтобы Next.js отрендерил ссылки `hreflang`:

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
<Step number={11} title="Перечислите все локали в sitemap" isOptional={true}>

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

Именно поэтому matcher proxy выше исключает `sitemap.xml` и `robots.txt`: иначе их бы перенаправляло на `/en/sitemap.xml`. В `robots.txt` закрывайте приватные маршруты под каждым префиксом (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). Остальное описано в [руководстве по i18n и SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/internationalization_and_SEO.md).

</Step>
</Steps>

### Pages Router

Проекты на Pages Router сохраняют API v15 из `next-i18next/pages`: `appWithTranslation` в `_app`, `serverSideTranslations` в `getStaticProps`. Во время миграции оба роутера могут жить в одном приложении; настройка описана в [README next-i18next](https://github.com/i18next/next-i18next).

## Что бенчмарк говорит о next-i18next

[i18n-бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md) собирает одно и то же приложение Next.js на 10 страниц и 10 локалей с каждой библиотекой и измеряет, что доходит до браузера. `next-i18next` тестировался в версии 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Конфигурация (gzip)                 | Размер библиотеки | Средний JS страницы | Утечка других локалей | Утечка других страниц |
| :---------------------------------- | ----------------: | ------------------: | --------------------: | --------------------: |
| База (без i18n)                     |                 - |            141.0 KB |                  0.0% |                  0.0% |
| `next-i18next`                      |           19.7 KB |            169.5 KB |                 50.0% |                 89.8% |
| `@intlayer/next-i18next` (compat)   |            9.4 KB |            150.7 KB |                  0.0% |                  0.0% |
| `next-intlayer` (нативный Intlayer) |            5.5 KB |            141.3 KB |                  0.0% |                  0.0% |

Что из этого следует:

- Когда все namespaces загружаются в корне, 89.8% переведённого контента, который получает страница, относится к другим страницам. Вызывайте `getT("namespace")` на каждой странице и передавайте в `getResources()` только те namespaces, которые используют ваши Client Components.
- Чтобы другие локали не попадали в HTML, передавайте в `getResources()` текущий язык и fallback, как в шаге 5.
- Provider и хук весят около 19.7 KB gzip на каждой странице, независимо от контента.

## Уже используете next-i18next?

Адаптер [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-i18next.md) заменяет runtime через плагин в `next.config.ts` и оставляет ваши импорты и компоненты next-i18next без изменений. Это строка "compat" в таблице выше. Для обычного кода на i18next есть [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/i18next.md). [Руководство по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-i18next_to_intlayer.md) описывает переход шаг за шагом.

## Часто задаваемые вопросы

<FAQ>

<Question title="Поддерживает ли next-i18next Next.js App Router?">

Да, начиная с версии 16. Библиотека предоставляет `getT()` для Server Components, `useT()` для Client Components и `createProxy()` для определения локали. API для Pages Router переехал в `next-i18next/pages`.

</Question>

<Question title="Как использовать next-i18next в Server Components?">

Вызовите `const { t } = await getT("namespace")` в любом Server Component, layout или `generateMetadata`. Предварительно один раз вызовите `initServerI18next(config)` в корневом layout. В Route Handlers и Server Actions передавайте язык через `getT("namespace", { lng })`.

</Question>

<Question title="Как загружать только те namespaces, которые нужны странице?">

На сервере `getT("home")` загружает namespace `home` для этой страницы. Для клиента передайте список namespaces и языков в `getResources(i18n, namespaces, languages)`, иначе он сериализует их все.

</Question>

<Question title="Что выбрать: next-i18next или next-intl?">

Обе поддерживают App Router и Server Components. next-intl читает сообщения ICU. next-i18next сохраняет экосистему i18next: её плагины, backends и ключи множественного числа `_one` / `_other`. [Сравнение](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md) разбирает размер bundle, типы и роутинг.

</Question>

<Question title="Нужен ли ещё middleware.ts?">

В Next.js 16 используйте `proxy.ts` с `createProxy`. `createMiddleware` из `next-i18next/middleware` оставлен для Next.js 15 и более ранних версий.

</Question>

</FAQ>

## Что почитать дальше

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md)
- [Настройка next-intl в Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_next-intl.md)
- [Настройка Intlayer в Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18next_vs_intlayer-i18next.md)
- [i18n-бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)
- [Интернационализация и SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/internationalization_and_SEO.md)
- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Когда namespaces вроде common.json и about.json типизированы через module augmentation в i18next, вы фактически уже определили схему контента. Следующий вопрос: где эта схема живёт и кто её редактирует. Sanity относится к ней как к полноценной сущности: вы описываете поля, ссылки и валидацию в коде, а редакторы работают с той же моделью в Sanity Studio, вместо того чтобы вручную править JSON для каждой локали.

Контент хранится в Content Lake как структурированный JSON, его можно запрашивать через GROQ и получать по API, а локаль задаётся полем, а не папкой. В конфигурации с Next.js App Router можно получить namespace на сервере, передать его в ваш i18n provider именно так, как ожидает этот паттерн, и использовать тот же источник для приложений, писем и агентов. По мере роста числа локалей и площадок схема остаётся контрактом, а слой доставки остаётся на i18next.

</Sponsor>
