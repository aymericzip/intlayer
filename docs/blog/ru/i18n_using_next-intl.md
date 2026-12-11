---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl в Next.js 16: настройка App Router"
description: "Пошаговая настройка next-intl в Next.js 16: getRequestConfig, роутинг по локалям через proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - интернационализация Next.js
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Как настроить next-intl в Next.js 16 (App Router)

`next-intl` это i18n-библиотека, созданная для Next.js App Router. Она берёт на себя роутинг по локалям, сообщения ICU и переводы как в Server Components, так и в Client Components.

В этом руководстве библиотека настраивается в приложении на Next.js 16 на основе кода [шаблона next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Ещё выбираете библиотеку? Сначала прочитайте [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md)

## Содержание

<TOC/>

## Быстрый старт

1. Установите пакет `next-intl` из npm.
2. Создайте `src/i18n.ts` с вашими локалями, конфигурацией запроса (`getRequestConfig`) и хелперами роутинга.
3. Зарегистрируйте этот файл в `next.config.ts` через `createNextIntlPlugin("./src/i18n.ts")`.
4. Экспортируйте middleware next-intl из `src/proxy.ts`. В Next.js 16 `proxy.ts` заменяет `middleware.ts`.
5. Перенесите маршруты в `app/[locale]`, вызовите `setRequestLocale` в layout и оберните Client Components в `NextIntlClientProvider`.

## Пошаговая настройка

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демонстрация CodeSandbox - Как интернационализировать ваше приложение с помощью Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Структура проекта:

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group, ресурсы главной страницы не попадают на другие страницы)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="Установите next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="Создайте конфигурацию запроса с getRequestConfig">

`src/i18n.ts` содержит локали, загрузчик сообщений и хелперы роутинга. Его экспорт по умолчанию это конфигурация запроса: next-intl вызывает её при каждом запросе, чтобы получить локаль и сообщения, которые могут читать Server Components.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// JSON-файлы каждой локали попадают в отдельный chunk
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Строит локализованные URL: /about для локали по умолчанию, /fr/about для остальных
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Конфигурация запроса: выполняется при каждом запросе
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 год
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about вместо /en/about
  // Необязательно: локализованные пути
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname и useRouter с учётом локали
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> В актуальных релизах next-intl `requestLocale` и `setRequestLocale` помечены как deprecated в пользу `next/root-params` из Next.js. Оба API по-прежнему работают, и шаблон их использует.

</Step>
<Step number={3} title="Зарегистрируйте плагин в next.config.ts">

Плагин сообщает next-intl, где находится конфигурация запроса. Без пути он ищет `i18n/request.ts` или `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Роутинг по локалям через proxy.ts (createMiddleware)">

Next.js 16 объявляет `middleware.ts` устаревшим в пользу `proxy.ts`. Файл должен экспортировать функцию с именем `proxy` или функцию по умолчанию. `proxy`, экспортируемый из `src/i18n.ts`, создаётся через `createMiddleware`. Он берёт локаль из префикса URL, затем из cookie `NEXT_LOCALE`, затем из заголовка `Accept-Language`, затем локаль по умолчанию, и направляет запрос на эту локаль. В Next.js 15 поместите тот же код в `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Пропускаем API-маршруты, внутренние пути Next.js и файлы с расширением
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Добавьте layout [locale]">

Все маршруты находятся в `app/[locale]`, поэтому у каждой локали свой сегмент URL (`/about`, `/fr/about`). Layout задаёт `lang` и `dir` на `<html>` и пре-рендерит все локали.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Пре-рендеринг всех локалей во время сборки
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Сообщает getTranslations(), какую локаль использовать при статическом рендеринге
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Создайте файлы переводов">

Один JSON-файл на локаль и namespace, чтобы каждая страница загружала только то, что использует.

<Tabs group="locale">
 <Tab value='en' label='Английский'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Французский'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Английский'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Французский'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="Отправляйте только нужные сообщения через NextIntlClientProvider">

Client Components читают сообщения из `NextIntlClientProvider`. Если provider рендерится из Server Component и вы не передаёте `messages`, он берёт их из конфигурации запроса, а значит, в браузер уходят все namespaces. Вместо этого передайте подмножество через `pick`. Server Components provider не нужен.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // Только те namespaces, которые используют Client Components этого маршрута
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations vs getTranslations">

Оба API возвращают одну и ту же функцию `t`. Используйте ту, что подходит компоненту:

- `getTranslations` (из `next-intl/server`) асинхронна. Используйте её в async Server Components, таких как страницы и layouts, в `generateMetadata` и в Server Actions.
- `useTranslations` (из `next-intl`) это хук. Используйте его в Client Components внутри `NextIntlClientProvider` и в Server Components, которые не являются async.

`getFormatter` и `useFormatter` разделяются так же.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // Читает из NextIntlClientProvider, с областью видимости вложенного ключа
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// Получает уже переведённые строки, поэтому импорт next-intl не нужен
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

Шаблон передаёт строки в `ServerComponent` как props. Поскольку он не async, он мог бы и сам вызвать `useTranslations("about.counter")`.

</Step>
<Step number={9} title="Добавьте переключатель локали и локализованные ссылки" isOptional={true}>

Переключатель ведёт на тот же путь в другой локали и сохраняет выбор в cookie `NEXT_LOCALE`.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // Убираем префикс локали, чтобы получить базовый путь
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="Выбор языка">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

Для ссылок внутри страниц используйте `Link`, который возвращает `createNavigation` в `src/i18n.ts`. Он сам добавляет префикс активной локали:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Читайте локаль в Server Actions" isOptional={true}>

`getLocale` из `next-intl/server` работает в Server Actions и Route Handlers, например чтобы выбрать шаблон письма.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Контактная форма получена в локали ${locale}`);
}
```

</Step>
<Step number={11} title="Локализуйте метаданные, sitemap и robots.txt" isOptional={true}>

Поисковым системам нужны переведённые заголовки и описания, а также альтернативные ссылки `hreflang`, указывающие на все языковые версии страницы.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... AboutLayout из шага 7
```

Sitemap перечисляет каждую страницу один раз, а её языковые версии указаны как alternates:

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt` должен закрывать приватные маршруты во всех локалях, а не только в локали по умолчанию:

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="Типизируйте ключи" isOptional={true}>

Расширьте `AppConfig` из next-intl, чтобы получить автодополнение и ошибки типов для ключей:

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

Каждый новый JSON-файл нужно добавить в `loadMessages` и в этот тип.

</Step>
</Steps>

## Что бенчмарк говорит о next-intl

[Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md) собирает одно и то же приложение на 10 страниц и 10 локалей с каждой конфигурацией (`next-intl` 4.14.2) и измеряет, что уходит в браузер.

- [Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Ключевые показатели (gzip):

| Конфигурация                        | Размер библиотеки | Средний JS страницы | Утечка других локалей | Утечка других страниц |
| :---------------------------------- | ----------------: | ------------------: | --------------------: | --------------------: |
| База (без i18n)                     |                 - |            141.0 KB |                  0.0% |                  0.0% |
| `next-intl`                         |           14.7 KB |            153.6 KB |                  4.2% |                 89.8% |
| `@intlayer/next-intl` (compat)      |            8.0 KB |            148.7 KB |                  0.0% |                  0.0% |
| `next-intlayer` (нативный Intlayer) |            5.5 KB |            141.3 KB |                  0.0% |                  0.0% |

- Когда все сообщения загружаются в общем layout, около 89.8% переведённого контента, отправленного в браузер, относится к другим страницам. `pick` на каждом маршруте (шаг 7) убирает эту утечку, но списки namespaces придётся поддерживать вручную.
- Runtime `next-intl` добавляет около 14.7 KB к каждой странице.

> Если вы уже используете next-intl, compat-адаптер [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md) сохраняет `useTranslations`, `getTranslations`, `useFormatter` и `next-intl/navigation`, а runtime под ними заменяет. Ему нужны `npx intlayer init` и один плагин в `next.config.ts`. В бенчмарке он весит 8.0 KB при 0% утечки.

- [Compat-адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Работает ли next-intl с Next.js 16 и proxy.ts?">

Да. Next.js 16 объявляет `middleware.ts` устаревшим в пользу `proxy.ts`. Экспортируйте middleware, созданный через `createMiddleware`, из `src/proxy.ts` как экспорт по умолчанию или как функцию с именем `proxy` и оставьте тот же `matcher`.

</Question>

<Question title="Нужен ли NextIntlClientProvider?">

Только для Client Components, которые вызывают хуки next-intl, такие как `useTranslations` или `useFormatter`. Server Components читают конфигурацию запроса напрямую. Если provider рендерится из Server Component без prop `messages`, он передаёт все сообщения запроса, поэтому передайте `pick` с используемыми namespaces.

</Question>

<Question title="Что использовать: useTranslations или getTranslations?">

`getTranslations` в async Server Components, `generateMetadata` и Server Actions. `useTranslations` в Client Components и в Server Components, которые не являются async.

</Question>

<Question title="Как загружать только те сообщения, которые нужны странице?">

Разделите JSON на namespaces, затем передавайте в `NextIntlClientProvider` через `pick` только те namespaces, которые использует маршрут. Без этого, по данным бенчмарка, около 89.8% контента, отправленного в браузер, относится к другим страницам.

</Question>

<Question title="next-intl или next-i18next?">

Обе работают с App Router. next-intl использует сообщения ICU, next-i18next использует формат и плагины i18next. Сравнение [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md) разбирает размер bundle, типы и Server Components.

</Question>

</FAQ>

## Что почитать дальше

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-intl_vs_intlayer-next-intl.md)
- [Настройка next-i18next в Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_next-i18next.md)
- [Intlayer с Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
- [Интернационализация и SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/internationalization_and_SEO.md)
- [Набор бенчмарков i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)
- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)
