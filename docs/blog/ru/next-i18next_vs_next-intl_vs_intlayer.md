---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (сравнение 2027)"
description: "next-intl, next-i18next 16 и Intlayer на Next.js 16 App Router: Server Components, proxy.ts, размер bundle, утечка контента и типизированные ключи."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - Интернационализация
  - Блог
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: какую i18n-библиотеку для Next.js выбрать в 2027 году?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Все три библиотеки переводят приложение на Next.js 16 App Router, включая Server Components и `proxy.ts`. Они различаются тем, где живёт контент, сколько его доходит до браузера и какую часть типизации и разбиения вам приходится настраивать самим.

Полную настройку описывают [туториал по next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_next-intl.md) и [туториал по next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_next-i18next.md).

- [Туториал по next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_next-intl.md)
- [Туториал по next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18n_using_next-i18next.md)

<TOC/>

## Коротко

- **Вы уже на next-i18next или i18next**: оставайтесь на next-i18next. Версия 16 поддерживает App Router (`getT()` в Server Components, `useT()` в Client Components, `createProxy()` для `proxy.ts`) вместе со всей экосистемой плагинов i18next.
- **Новое приложение на App Router, самый документированный вариант**: next-intl. Его `useTranslations` работает в Client Components и в не-async Server Components, а сообщения ICU он читает нативно.
- **Много страниц и локалей, и вам важно, что скачивает каждая страница**: Intlayer. В бенчмарке Next.js только `next-intlayer` и два его compat-адаптера удержали на каждой странице 0% контента других страниц и 0% контента других локалей без ручного разбиения сообщений. Когда сообщения загружались в layout, next-intl и next-i18next отправляли около 90% контента, относящегося к другим страницам.
- **Типизированные ключи, которые не нужно поддерживать**: Intlayer генерирует типы из файлов контента. next-intl (через `AppConfig`) и i18next (через `CustomTypeOptions`) типизируют ключи по декларации, которую вы держите в актуальном состоянии сами.
- **Переводы приходят в ICU JSON из TMS или от агентства**: next-intl. next-i18next нужен плагин `i18next-icu`. Intlayer читает ICU с `format: "icu"`, но его файлы по компонентам требуют tooling, прежде чем переводчик получит единый каталог.

Ограничения Intlayer: ему нужен плагин сборки, его экосистема меньше, а контент, распределённый по компонентам, сложнее передать в TMS. Его compat-адаптеры сохраняют API next-intl или next-i18next, поэтому миграция не начинается с переписывания (см. FAQ).

## Сравнение возможностей

| Возможность                     | `next-intl`                                         | `next-i18next` 16                      | Intlayer (`next-intlayer`)                                  |
| :------------------------------ | :-------------------------------------------------- | :------------------------------------- | :---------------------------------------------------------- |
| Где живёт контент               | Один JSON на локаль                                 | JSON на локаль и namespace             | `.content.ts` (или JSON, Markdown) рядом с компонентами     |
| Server Components               | `useTranslations` (sync), `getTranslations` (async) | `getT()` (через await)                 | `useIntlayer` (sync)                                        |
| Client Components               | `useTranslations`                                   | `useT()`                               | `useIntlayer`, тот же импорт, что и на сервере              |
| Роутинг по локалям в `proxy.ts` | `createMiddleware(routing)`                         | `createProxy(config)`                  | `intlayerProxy`                                             |
| Загрузка контента по страницам  | Вручную: подмножество сообщений на каждый маршрут   | Вручную: namespaces на каждую страницу | Автоматически, через плагин сборки                          |
| Типизированные ключи            | Опционально (`AppConfig`)                           | Опционально (`CustomTypeOptions`)      | Генерируются по умолчанию                                   |
| Недостающие переводы            | Fallback во время выполнения                        | Fallback во время выполнения           | Предупреждения при сборке, `npx intlayer content test` в CI |
| Сообщения ICU                   | Нативно                                             | Плагин `i18next-icu`                   | `format: "icu"`                                             |
| Rich text                       | `t.rich`                                            | `<Trans>`                              | JSX, Markdown и HTML в контенте                             |
| hreflang / sitemap              | Заголовок `Link` с alternate, sitemap вручную       | Вручную                                | Хелпер `getMultilingualUrls`                                |
| Перевод с помощью ИИ            | Не встроен                                          | Не встроен                             | `intlayer fill` с вашим собственным API-ключом              |
| Визуальное редактирование       | Через внешнюю TMS                                   | Через внешнюю TMS                      | Локальный визуальный редактор, опциональная CMS             |
| Экосистема                      | Большая                                             | Самая большая (i18next)                | Меньше                                                      |

## Размер bundle и утечка контента

[Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md) собирает одно и то же приложение на App Router (10 страниц, 10 локалей) с каждой библиотекой и измеряет, что скачивает страница. Версии в этом прогоне: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Ключевые показатели (gzip):

| Конфигурация                        | Размер библиотеки | Средний JS страницы | Утечка других локалей | Утечка других страниц | Среднее на компонент |
| :---------------------------------- | ----------------: | ------------------: | --------------------: | --------------------: | -------------------: |
| База (без i18n)                     |                 - |            141.0 KB |                  0.0% |                  0.0% |               0.9 KB |
| `next-intl` (static)                |           14.7 KB |            153.6 KB |                  4.2% |                 89.8% |              21.8 KB |
| `next-intl` (dynamic)               |           14.7 KB |            153.6 KB |                  9.7% |                 89.9% |              21.8 KB |
| `@intlayer/next-intl` (compat)      |            8.0 KB |            148.7 KB |                  0.0% |                  0.0% |               8.1 KB |
| `next-i18next` (static)             |           19.7 KB |            218.5 KB |                  0.0% |                 89.8% |              78.5 KB |
| `next-i18next` (dynamic)            |           19.7 KB |            169.5 KB |                 50.0% |                 89.8% |              26.1 KB |
| `@intlayer/next-i18next` (compat)   |            9.4 KB |            150.7 KB |                  0.0% |                  0.0% |               9.7 KB |
| `next-intlayer` (нативный Intlayer) |            5.5 KB |            141.3 KB |                  0.0% |                  0.0% |               6.9 KB |

"Утечка других страниц" это доля переведённого контента на странице, которая относится к другим маршрутам. "Утечка других локалей" это доля контента на других языках. В приложении на 10 страниц и 10 локалей отправка всего подряд означает, что визит скачивает до 100 раз больше контента, чем отображает.

![Теоретическая утечка контента в зависимости от архитектуры](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl и next-i18next**: когда сообщения загружаются в layout, около 90% контента, который получает страница, относится к другим страницам. Ограничение по маршрутам это убирает (`pick` перед `NextIntlClientProvider`, namespaces в next-i18next), но ничто его не гарантирует. Общий компонент, читающий ключ из `common`, делает `common` зависимостью каждого маршрута.
- **next-i18next с динамической загрузкой** в этом прогоне всё равно отправлял 50% контента других локалей. В layout вызывайте `getResources(i18n, namespaces, languages)` с явными аргументами: без них в HTML сериализуются все языки.
- **Intlayer** разрешает контент по компонентам во время сборки, поэтому страница несёт только свой контент на своей локали и ничего больше. Цена этого: плагин сборки (`@intlayer/swc` или `@intlayer/babel`) и `importMode: "dynamic"` в конфигурации.

Сырые результаты лежат в [репозитории бенчмарка](https://github.com/intlayer-org/benchmark-i18n).

## Server Components и proxy.ts

Все три библиотеки нативно поддерживают Server Components в App Router. Различается форма API:

- **next-intl**: `useTranslations` работает в не-async Server Components. `getTranslations` покрывает async-компоненты и `generateMetadata`.
- **next-i18next 16**: `getT()` из `next-i18next/server` вызывается через await в Server Components, а `useT()` из `next-i18next/client` обслуживает Client Components. Компоненту, общему для обоих деревьев, приходится выбрать что-то одно.
- **Intlayer**: `useIntlayer` синхронен на сервере. С версии 9.4 один и тот же импорт из `next-intlayer` работает в серверных и клиентских компонентах.

Один и тот же серверный компонент в каждой библиотеке:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ ru: "Счётчик", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

В Next.js 16 `middleware.ts` переименован в `proxy.ts`. Определение локали и редиректы в каждой библиотеке:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Локали и режим роутинга задаются в `intlayer.config.ts`.

  </Tab>
</Tabs>

## Организация контента и работа с TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Централизованные каталоги (next-intl, next-i18next) легко экспортировать в TMS вроде Crowdin, Phrase или Lokalise, и интеграции уже существуют. Цена проявляется по мере роста приложения: один общий файл на локаль, ключи, которые никто не решается удалить, и ограничение по маршрутам, поддерживаемое вручную.

Intlayer кладёт каждый словарь рядом с его компонентом, поэтому контент перемещается и удаляется вместе с кодом. Компромисс касается TMS: инструменту, который ожидает один плоский JSON на локаль, нужен шаг экспорта. Intlayer сам закрывает этот процесс через `intlayer fill` (перевод с помощью ИИ с вашим собственным ключом), визуальный редактор и CLI, который сообщает о недостающих переводах в CI.

## Популярность и активность

[![График истории звёзд](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer это монорепозиторий, поэтому в число его коммитов входят все пакеты для фреймворков, CLI и документация. Считайте это показателем активности, а не качества.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Загрузки играют на руку библиотекам, вышедшим первыми: каждый проект, выбравший их годы назад, до сих пор устанавливает их при каждом запуске CI. ИИ-ассистенты усиливают эффект, поскольку предлагают библиотеки, которые чаще всего видели при обучении.

## Заключение

Все три библиотеки покрывают App Router. next-i18next сохраняет экосистему i18next и привычки команды, которые с ней связаны. next-intl остаётся самым простым хорошо документированным выбором, когда приложение небольшое или среднего размера, а каталоги централизованы. Intlayer сам делает разбиение по страницам, типы ключей и проверки недостающих переводов ценой плагина сборки и более молодой экосистемы.

## Часто задаваемые вопросы

<FAQ>

<Question title="next-intl или i18next для Next.js App Router?">

Подходят обе. next-intl спроектирован под App Router: одна конфигурация запроса, `useTranslations` на обеих сторонах и сообщения ICU. i18next через next-i18next 16 даёт более широкую экосистему плагинов и тот же API, что и `react-i18next`. Выбирайте его, если ваша команда или другие ваши приложения уже используют i18next.

</Question>

<Question title="Поддерживает ли next-i18next Server Components?">

Да, нативно с версии 16. Используйте `getT()` из `next-i18next/server` в Server Components, `useT()` и `I18nProvider` из `next-i18next/client` в Client Components и `createProxy()` из `next-i18next/proxy` для роутинга. API для Pages Router переехал в `next-i18next/pages`. Руководства, написанные до версии 16, подключают `i18next` и `react-i18next` вручную, теперь это не нужно.

</Question>

<Question title="У какой библиотеки самый маленький bundle?">

В бенчмарке выше i18n runtime весил 5.5 KB у `next-intlayer`, 14.7 KB у next-intl и 19.7 KB у next-i18next (gzip). Страницы в лучшем случае весили в среднем 141.3 KB, 153.6 KB и 169.5 KB против 141.0 KB без i18n. Ограничение контента важнее размера runtime: смотрите столбцы утечки.

</Question>

<Question title="Можно ли мигрировать с next-intl или next-i18next без переписывания компонентов?">

В основном да. `@intlayer/next-intl` сохраняет `useTranslations` и `getTranslations`, а `@intlayer/next-i18next` сохраняет `getT`, `useT` и `createProxy`. Оба читают ваши существующие сообщения, и в бенчмарке оба достигли 0% утечки с runtime меньше, чем у исходной библиотеки.

- [Compat-адаптер `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md)
- [Compat-адаптер `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-i18next.md)

</Question>

<Question title="Какие библиотеки поддерживают proxy.ts из Next.js 16?">

Все три. `createMiddleware` из next-intl экспортируется из `proxy.ts` как есть. next-i18next 16 предоставляет `createProxy` и сохраняет `createMiddleware` для Next.js 15 и старше. Intlayer экспортирует `intlayerProxy`.

</Question>

</FAQ>

## Что почитать дальше

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Обзор i18n-бенчмарков по всем фреймворкам](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)
- [Настройка Intlayer в Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/i18next_vs_intlayer.md)
- [Как выбрать i18n-библиотеку для React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/how_to_pick_react_i18n_library.md)
- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)
