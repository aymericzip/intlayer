---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl у Next.js 16: налаштування з App Router"
description: "Покрокове налаштування next-intl у Next.js 16: getRequestConfig, маршрутизація локалей через proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - інтернаціоналізація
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

# Як налаштувати next-intl у Next.js 16 (App Router)

`next-intl` це i18n-бібліотека, створена для Next.js App Router. Вона відповідає за маршрутизацію за локалями, ICU-повідомлення та переклади як у серверних, так і в клієнтських компонентах.

Цей посібник налаштовує її в застосунку на Next.js 16 з кодом [шаблону next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Ще обираєте бібліотеку? Спершу прочитайте [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md)

## Зміст

<TOC/>

## Швидкий старт

1. Встановіть пакет `next-intl` з npm.
2. Створіть `src/i18n.ts` зі своїми локалями, конфігурацією запиту (`getRequestConfig`) і хелперами маршрутизації.
3. Зареєструйте цей файл у `next.config.ts` через `createNextIntlPlugin("./src/i18n.ts")`.
4. Експортуйте middleware next-intl з `src/proxy.ts`. Next.js 16 замінює `middleware.ts` на `proxy.ts`.
5. Перенесіть маршрути в `app/[locale]`, викличте `setRequestLocale` у layout і обгорніть клієнтські компоненти в `NextIntlClientProvider`.

## Покрокове налаштування

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо CodeSandbox. Як інтернаціоналізувати ваш застосунок за допомогою Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Структура проєкту:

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
    │       ├── (home) # / (група маршрутів, не пускає ресурси головної на інші сторінки)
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
<Step number={1} title="Встановіть next-intl">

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
<Step number={2} title="Створіть конфігурацію запиту з getRequestConfig">

`src/i18n.ts` містить локалі, завантажувач повідомлень і хелпери маршрутизації. Його default export це конфігурація запиту: next-intl викликає її на кожен запит, щоб отримати локаль і повідомлення, які можуть читати серверні компоненти.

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

// JSON-файли кожної локалі стають окремим chunk
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Будує локалізовані URL: /about для локалі за замовчуванням, /fr/about для інших
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Конфігурація запиту: виконується на кожен запит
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 рік
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about замість /en/about
  // Опціонально: локалізовані шляхи
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname і useRouter з урахуванням локалі
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Поточні релізи next-intl позначають `requestLocale` і `setRequestLocale` як застарілі на користь `next/root-params` з Next.js. Обидва досі працюють, і шаблон їх використовує.

</Step>
<Step number={3} title="Зареєструйте плагін у next.config.ts">

Плагін вказує next-intl, де лежить конфігурація запиту. Без шляху він шукає `i18n/request.ts` або `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Маршрутизуйте локалі через proxy.ts (createMiddleware)">

Next.js 16 позначає `middleware.ts` як застарілий на користь `proxy.ts`. Файл має експортувати функцію з назвою `proxy` або default-функцію. `proxy`, експортований з `src/i18n.ts`, створюється через `createMiddleware`. Він бере локаль з префікса URL, потім з cookie `NEXT_LOCALE`, потім із заголовка `Accept-Language`, потім використовує локаль за замовчуванням, і спрямовує запит на цю локаль. У Next.js 15 помістіть той самий код у `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Пропустити API-маршрути, внутрішні шляхи Next.js і файли з розширенням
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Додайте layout [locale]">

Кожен маршрут лежить у `app/[locale]`, тож кожна локаль отримує власний сегмент URL (`/about`, `/fr/about`). Layout задає `lang` і `dir` на `<html>` і попередньо рендерить кожну локаль.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Попередній рендеринг кожної локалі під час build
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

  // Повідомляє getTranslations(), яку локаль використовувати під час статичного рендерингу
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Створіть файли перекладів">

Один JSON-файл на локаль і простір імен, щоб кожна сторінка завантажувала лише те, що використовує.

<Tabs group="locale">
 <Tab value='en' label='Англійська'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Французька'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Англійська'>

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
 <Tab value='fr' label='Французька'>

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
<Step number={7} title="Передавайте лише потрібні повідомлення через NextIntlClientProvider">

Клієнтські компоненти читають свої повідомлення з `NextIntlClientProvider`. Коли provider рендериться із серверного компонента і ви не передаєте `messages`, він бере їх з конфігурації запиту, тобто в браузер іде кожен простір імен. Натомість передайте підмножину через `pick`. Серверним компонентам provider не потрібен.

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

  // Лише простори імен, які використовують клієнтські компоненти цього маршруту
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

Обидва API повертають ту саму функцію `t`. Використовуйте той, що підходить компоненту:

- `getTranslations` (з `next-intl/server`) асинхронний. Використовуйте його в асинхронних серверних компонентах, таких як сторінки та layout, у `generateMetadata` і в Server Actions.
- `useTranslations` (з `next-intl`) це хук. Використовуйте його в клієнтських компонентах усередині `NextIntlClientProvider` і в неасинхронних серверних компонентах.

`getFormatter` і `useFormatter` розподіляються так само.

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
  // Читає з NextIntlClientProvider в межах вкладеного ключа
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
// Отримує вже перекладені рядки, тому не потребує імпорту next-intl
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

Шаблон передає рядки в `ServerComponent` як props. Оскільки він не асинхронний, він міг би й сам викликати `useTranslations("about.counter")`.

</Step>
<Step number={9} title="Додайте перемикач локалі та локалізовані посилання" isOptional={true}>

Перемикач веде на той самий шлях в іншій локалі та зберігає вибір у cookie `NEXT_LOCALE`.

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

  // Прибирає префікс локалі, щоб отримати базовий шлях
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
    <nav aria-label="Вибір мови">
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

Для посилань усередині сторінок використовуйте `Link`, який повертає `createNavigation` у `src/i18n.ts`. Він сам додає префікс активної локалі:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Читайте локаль у Server Actions" isOptional={true}>

`getLocale` з `next-intl/server` працює в Server Actions і Route Handlers, наприклад щоб вибрати шаблон листа.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Локалізуйте метадані, sitemap і robots.txt" isOptional={true}>

Пошуковим системам потрібні перекладені заголовки й описи, а також альтернативи `hreflang`, які вказують на кожну мовну версію сторінки.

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

// ... AboutLayout з кроку 7
```

Sitemap перелічує кожну сторінку один раз, а її мовні версії вказує як альтернативи:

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

`robots.txt` має блокувати приватні маршрути в кожній локалі, а не лише в локалі за замовчуванням:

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
<Step number={12} title="Типізуйте ключі" isOptional={true}>

Розширте `AppConfig` з next-intl, щоб отримати автодоповнення та помилки типів для ключів:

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

Кожен новий JSON-файл потрібно додати в `loadMessages` і в цей тип.

</Step>
</Steps>

## Що показує бенчмарк про next-intl

[Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md) збирає той самий застосунок на 10 сторінок і 10 локалей з кожною конфігурацією (`next-intl` 4.14.2) і вимірює, що потрапляє в браузер.

- [Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Ключові показники (gzip):

| Конфігурація                        | Розмір бібліотеки | Середній JS сторінки | Витік інших локалей | Витік інших сторінок |
| :---------------------------------- | ----------------: | -------------------: | ------------------: | -------------------: |
| База (без i18n)                     |                 - |             141.0 KB |                0.0% |                 0.0% |
| `next-intl`                         |           14.7 KB |             153.6 KB |                4.2% |                89.8% |
| `@intlayer/next-intl` (compat)      |            8.0 KB |             148.7 KB |                0.0% |                 0.0% |
| `next-intlayer` (нативний Intlayer) |            5.5 KB |             141.3 KB |                0.0% |                 0.0% |

- Коли всі повідомлення завантажуються в спільному layout, близько 89.8% перекладеного контенту, надісланого в браузер, належить іншим сторінкам. `pick` для кожного маршруту (крок 7) прибирає цей витік, але списки просторів імен доводиться підтримувати вручну.
- Runtime `next-intl` додає близько 14.7 KB до кожної сторінки.

> Якщо ви вже використовуєте next-intl, compat-адаптер [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md) зберігає `useTranslations`, `getTranslations`, `useFormatter` і `next-intl/navigation`, а runtime під ними замінює. Потрібні лише `npx intlayer init` і один плагін у `next.config.ts`. У бенчмарку він важить 8.0 KB з 0% витоку.

- [Compat-адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md)

## Часті запитання

<FAQ>

<Question title="Чи працює next-intl з Next.js 16 і proxy.ts?">

Так. Next.js 16 позначає `middleware.ts` як застарілий на користь `proxy.ts`. Експортуйте middleware, створений через `createMiddleware`, з `src/proxy.ts` як default export або як функцію з назвою `proxy` і залиште той самий `matcher`.

</Question>

<Question title="Чи потрібен мені NextIntlClientProvider?">

Лише для клієнтських компонентів, які викликають хуки next-intl, такі як `useTranslations` або `useFormatter`. Серверні компоненти читають конфігурацію запиту напряму. Якщо provider рендериться із серверного компонента без prop `messages`, він передає всі повідомлення запиту, тож передавайте `pick` тих просторів імен, які ви використовуєте.

</Question>

<Question title="Що використовувати: useTranslations чи getTranslations?">

`getTranslations` в асинхронних серверних компонентах, `generateMetadata` і Server Actions. `useTranslations` у клієнтських компонентах і в неасинхронних серверних компонентах.

</Question>

<Question title="Як завантажувати лише ті повідомлення, які потрібні сторінці?">

Розбийте JSON на простори імен, а потім передавайте в `NextIntlClientProvider` через `pick` лише ті простори імен, які використовує маршрут. Без цього бенчмарк показав, що близько 89.8% контенту, надісланого в браузер, належить іншим сторінкам.

</Question>

<Question title="next-intl чи next-i18next?">

Обидві працюють з App Router. next-intl використовує ICU-повідомлення, next-i18next використовує формат і плагіни i18next. Порівняння [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md) розглядає розмір бандла, типи та серверні компоненти.

</Question>

</FAQ>

## Що далі

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/next-intl_vs_intlayer-next-intl.md)
- [Налаштування next-i18next у Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/i18n_using_next-i18next.md)
- [Intlayer з Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
- [Інтернаціоналізація та SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/internationalization_and_SEO.md)
- [Набір бенчмарків i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)
- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)
