---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl в Next.js 16: настройка App Router"
description: "Настройте next-intl в Next.js 16 с next/root-params и proxy.ts, узнайте об отличиях в Next.js 14 и 15 и автоматизируйте переводы с Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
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

Начиная с Next.js 16.3, next-intl читает локаль из `next/root-params`. Страницы остаются статическими без `setRequestLocale`. В первой части мы это настроим, во второй Intlayer извлечёт и переведёт контент того же приложения.

## Содержание

<TOC/>

## Что меняется в зависимости от версии Next.js

| Next.js              | Файл роутинга   | Как next-intl читает локаль               | Чтобы страницы были статическими                                                 |
| :------------------- | :-------------- | :---------------------------------------- | :------------------------------------------------------------------------------- |
| 16.3+                | `proxy.ts`      | `next/root-params`                        | `generateStaticParams` в корневом layout                                         |
| 16.0–16.2            | `proxy.ts`      | `next/root-params`, за флагом             | `generateStaticParams` в корневом layout                                         |
| 15.5                 | `middleware.ts` | `next/root-params`, за флагом             | `generateStaticParams` в корневом layout                                         |
| До 15.4 включительно | `middleware.ts` | `requestLocale`, передаётся из middleware | `generateStaticParams` и `setRequestLocale` в каждом layout и на каждой странице |

Флаг: `experimental: { rootParams: true }` в `next.config.ts`. `requestLocale` и `setRequestLocale` по-прежнему работают в новых версиях, но next-intl теперь называет их legacy.

## Часть 1: настройка next-intl

Если настройку пишет ИИ-агент, дайте ему этот промпт и проверьте результат по шагам ниже:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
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

Затем подключите плагин. Он сам находит `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Объявите локали и proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Proxy берёт локаль из URL, затем из cookie `NEXT_LOCALE`, затем из языка браузера.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Загрузите сообщения через getRequestConfig">

Создайте по одному JSON-файлу на локаль. Первый уровень ключей задаёт namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Их загружает request config. Именно этот файл зависит от версии Next.js.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 и новее'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` получает имя от папки `[locale]`. До 16.3 включите флаг `rootParams`, иначе сборка упадёт на этом импорте.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 и старше'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Вызывайте `setRequestLocale(locale)` в каждом layout и на каждой странице до любой другой функции next-intl. Страница без этого вызова рендерится при каждом запросе.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Перенесите маршруты в app/[locale]">

`[locale]/layout.tsx` должен быть корневым layout, то есть тем, который рендерит `<html>`. Иначе `locale` не будет root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` отправляет в браузер все сообщения, включая сообщения других страниц. В большом приложении передайте ему проп `messages` только с теми namespace, которые нужны странице.

</Step>
<Step number={5} title="Читайте сообщения: useTranslations vs getTranslations">

| Где                                                | API                                                     |
| :------------------------------------------------- | :------------------------------------------------------ |
| Асинхронные Server Components, `generateMetadata`  | `await getTranslations("about")`                        |
| Client Components, неасинхронные Server Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers                     | `await getTranslations({ locale, namespace: "about" })` |

В Server Actions и Route Handlers нет root params, поэтому передавайте туда локаль сами.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Запустите `next build`, чтобы проверить результат. Каждая страница должна быть в списке по одному разу на локаль с символом `●`. Символ `ƒ` означает, что она рендерится при каждом запросе.

О `hreflang`, sitemap и `robots.txt` читайте в статье [Интернационализация и SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/internationalization_and_SEO.md).

- [Интернационализация и SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/internationalization_and_SEO.md)

## Часть 2: автоматизация контента с Intlayer

next-intl выводит ваши сообщения. Писать ключи, переносить строки в JSON и переводить каждый файл по-прежнему нужно вам. Intlayer может взять эту работу на себя, не заменяя ваши вызовы `useTranslations`.

<Steps>
<Step number={1} title="Запустите intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Команда находит next-intl и меняет четыре вещи:

| Что                  | Изменение                                                                                                 |
| :------------------- | :-------------------------------------------------------------------------------------------------------- |
| Пакеты               | Добавляет `intlayer`, `next-intlayer` и `@intlayer/next-intl` и переносит `next-intl` в `devDependencies` |
| `next.config.ts`     | Импортирует плагин из `@intlayer/next-intl/plugin`                                                        |
| `intlayer.config.ts` | Новый файл с вашими локалями и путём к JSON-сообщениям                                                    |
| Типы, `.gitignore`   | Добавляет генерируемую папку `.intlayer`                                                                  |

Ваши компоненты, маршруты и JSON-файлы остаются как есть.

</Step>
<Step number={2} title="Проверьте роутинг">

[Адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md) отвечает на импорты `next-intl` в вашем коде. После `init` проверьте два момента:

- В `intlayer.config.ts` задайте `routing.enableProxy` значение `true`. Ваш `proxy.ts` теперь работает через Intlayer и ничего не делает, пока там `false`.
- Адаптер пока не читает `next/root-params`. Вызывайте `setRequestLocale` в layout и на страницах, чтобы они оставались статическими, как в Next.js 15.4.

- [Адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md)

</Step>
<Step number={3} title="Извлеките захардкоженный текст">

Напишите компонент с обычным текстом, затем запустите:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Текст попадает в файл контента, и компонент читает его оттуда:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

По умолчанию текст попадает в файл `.content.ts` рядом с компонентом. Чтобы хранить всё в JSON-файлах next-intl, добавьте [правило контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)

</Step>
<Step number={4} title="Или доверьте это компилятору">

[Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) извлекает текст во время сборки Next.js и не трогает ваши компоненты. Установите `@intlayer/babel` и включите его:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Вы хотите                                                            | Используйте        |
| :------------------------------------------------------------------- | :----------------- |
| Проверять каждое изменение или привести в порядок готовое приложение | `intlayer extract` |
| Писать обычный текст и никогда не управлять ключами                  | Компилятор         |

- [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)

</Step>
<Step number={5} title="Переведите недостающее">

```bash
npx intlayer fill
```

`fill` переводит недостающие локали с помощью ИИ-провайдера и ключа из `intlayer.config.ts` и сохраняет существующие переводы. Запускайте команду перед продакшен-сборкой: в новом файле контента есть только локаль по умолчанию, и TypeScript отклоняет его, пока нет остальных. `npx intlayer test` показывает, чего не хватает, например в вашем CI.

- [Команда `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md)
- [Команда `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/test.md)

</Step>
<Step number={6} title="Настройте редактор и агента">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md) понимает `useTranslations` и `getTranslations`. Наведите курсор на ключ, чтобы прочитать его переводы, кликните, чтобы открыть сообщение, и извлеките текст через подсказку в конце строки.

[Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md) и [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md) дают вашему ИИ-агенту документацию и команды Intlayer, так что его можно попросить: «извлеки и переведи страницу с ценами».

- [Расширение VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Skills для агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)

</Step>
</Steps>

[Шаблон next-intl](https://github.com/aymericzip/next-intl-template) содержит готовое приложение, которое работает на адаптере.

## Размер бандла: next-intl и адаптер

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

В варианте с `next-intl` все сообщения загружаются в общем layout. Поэтому 89.8% текста, отправленного на страницу, относится к другим страницам.

## Часто задаваемые вопросы

<FAQ>

<Question title="Нужен ли ещё setRequestLocale с next-intl?">

Начиная с Next.js 16.3, нет, если `src/i18n/request.ts` читает локаль из `next/root-params`. В версиях с 15.5 по 16.2 сначала включите `experimental.rootParams`. В более старых версиях вызывайте его в каждом layout и на каждой странице, которые должны быть статическими.

</Question>

<Question title="Работает ли next-intl с Next.js 16 и proxy.ts?">

Да. Next.js 16 переименовывает `middleware.ts` в `proxy.ts`. Содержимое файла не меняется.

</Question>

<Question title="Нужен ли NextIntlClientProvider?">

Только для Client Components, которые вызывают хуки next-intl. Server Components читают request config напрямую.

</Question>

<Question title="Нужно ли переписывать код next-intl, чтобы использовать Intlayer?">

Нет. У `@intlayer/next-intl` тот же API, поэтому вызовы `useTranslations` и `getTranslations` остаются. Можно переходить на `useIntlayer` по одному компоненту или не переходить вовсе.

</Question>

<Question title="next-intl или next-i18next?">

Оба работают с App Router. next-intl использует сообщения ICU, next-i18next использует формат и плагины i18next. См. [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Что почитать дальше

- [Миграция с next-intl на Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer с Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
- [Справочник по `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)
- [Набор бенчмарков i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)
