---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Полное руководство по переводу вашего приложения"
description: "Настройка Intlayer в Remix 3: определение локали в middleware роутера, переведённые обработчики маршрутов и представления, локализованные URL."
keywords:
  - Интернационализация
  - Документация
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Веб-стандарты
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Локализованные ссылки: `localizeHref`, `localize(redirect)` и JSX runtime `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Использование middleware и хуков remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Начальная документация для Remix 3"
author: aymericzip
---

# Перевод вашего сайта Remix 3 с помощью Intlayer

Настройте i18n в приложении **Remix 3** с помощью **Intlayer**: маршрутизация по локалям, типобезопасные декларации контента и JSX-компоненты с серверным рендерингом на Node.js, Bun, Deno и Cloudflare Workers.

## Что такое Remix 3?

**Remix 3** — это **компонуемый веб-фреймворк, не зависящий от runtime и целиком построенный на веб-стандартах**. Он не привязан к бандлеру или проприетарному серверному API и поставляется в виде пакетов с одной задачей:

- **`remix/fetch-router`** (или `remix/router`): Легковесная, совместимая со стандартами маршрутизация на базе Fetch API (`Request` и `Response`).
- **`remix/component`**: Модель JSX-компонентов (`jsxImportSource: "remix/component"`). Компонент представляет собой setup-функцию, возвращающую функцию рендеринга. Это похоже на React, но состояние сохраняется в обычных JavaScript-замыканиях.
- **`remix/middleware/render`**: Устанавливает `context.render(<Page />)` для каждого запроса, передавая дерево JSX в потоковый HTML-ответ `Response`.
- **`remix/node-fetch-server`**: Серверные адаптеры для Node.js с нативной поддержкой Bun, Deno и edge-сред.
- **`remix/cookie`**: Криптографически безопасный парсинг и сериализация файлов cookie.

**`remix-intlayer`** добавляет middleware локали и хуки `useIntlayer` / `useDictionary` / `useLocale` из `react-intlayer`, привязанные к контексту запроса Remix. С **Intlayer** вы получаете безопасность типов во время компиляции, автоматические переводы с помощью ИИ, серверный рендеринг без накладных расходов и маршрутизацию по локалям.

## Содержание

<TOC/>

## Почему стоит выбрать Intlayer?

По сравнению с `i18next` или самописными загрузчиками переводов Intlayer предлагает:

<AccordionGroup>
<Accordion header="Полная поддержка Remix 3 и веб-стандартов">

`remix-intlayer` подключается к Fetch-роутеру Remix 3 как middleware на веб-стандартах (`Request`, `Response`, `Headers`, `URL`). Оно читает локаль из пути URL, cookie или заголовка `Accept-Language` и передаёт её обработчикам, представлениям и компонентам `remix/component`, так что её не нужно прокидывать вручную и вы не привязаны к конкретному runtime.

</Accordion>
<Accordion header="Типобезопасные объявления контента">

Никаких свободных JSON-ключей и падений из-за отсутствующих ключей во время выполнения. TypeScript проверяет все объявленные локали и предупреждает при сборке, если перевод отсутствует или некорректен.

![Ошибка TypeScript в home.content.ts: отсутствует перевод en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Нулевой оверхед бандла на сервере">

Remix 3 рендерит JSX на сервере и передаёт HTML потоком, поэтому в вывод попадает только текст запрошенной локали. Бандл гидратации и каталог переводов не нужны, пока компонент не помечен как `clientEntry`.

</Accordion>
<Accordion header="Готовность к ИИ-агентам и автоматизации">

Декларации контента (`.content.ts`) лежат рядом с логикой маршрутов, что уменьшает контекст, нужный большой языковой модели (LLM). `intlayer fill` и `intlayer test` автоматизируют переводы в CI/CD по стоимости вашего ИИ-провайдера.

</Accordion>
<Accordion header="Визуальный редактор и Intlayer Studio">

Автономный [Визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) и [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) позволяют редакторам без технических навыков, переводчикам и копирайтерам обновлять контент без повторного развертывания кода.

![Визуальный редактор: выбранный в приложении текст и его значения на английском, французском и испанском в боковой панели](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Пошаговое руководство

<Tabs defaultTab="code">
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо CodeSandbox - Как интернационализировать приложение с Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо шаблона Intlayer Remix 3"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Посмотрите [Шаблон приложения](https://github.com/aymericzip/intlayer-remix-3-template) на GitHub.

<Steps>
<Step number={1} title="Установка зависимостей">

Установите `intlayer`, `remix-intlayer` и `remix` (версия 3) с помощью предпочитаемого пакетного менеджера:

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

- **`intlayer`**: Основной движок интернационализации, обеспечивающий управление конфигурацией, декларацию словарей (`t()`, `Dictionary`), утилиты CLI и рантайм-интерпретатор.
- **`remix-intlayer`**: Интеграция с Remix 3: middleware роутера `intlayer()`, разрешающее локаль каждого запроса, и хуки `useIntlayer`, `useDictionary` и `useLocale`, считывающие ее ниже по цепочке.
- **`remix`**: Единый пакет фреймворка Remix 3, экспортирующий `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` и `remix/node-fetch-server`.

</Step>
<Step number={2} title="Настройка Intlayer">

### Архитектура

`intlayer()` регистрируется в `createRouter()` перед `render()`. Он убирает префикс локали до сопоставления маршрутов, поэтому `src/routes.ts` объявляет каждый маршрут один раз, без сегмента `:locale`. Остальная часть запроса выполняется в области `AsyncLocalStorage`, и `useIntlayer` / `useLocale` читают локаль без аргументов. Декларации контента лежат рядом с представлениями в `src/`:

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

### Конфигурация

Создайте файл `intlayer.config.ts` в корне проекта для объявления поддерживаемых языков и параметров интернационализации:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.RUSSIAN,
    ],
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
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.RUSSIAN,
    ],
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
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.RUSSIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Дополнительные параметры конфигурации описаны в [документации по настройке](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [документации по настройке](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Step>
<Step number={3} title="Объявление многоязычного контента">

Объявите локализованный контент в файле `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      ru: "Добро пожаловать в Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      ru: "Модульное приложение на веб-стандартах со встроенной интернационализацией.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      ru: "Сменить язык:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer также поддерживает форматы JSON, YAML и CommonJS. См. [Документацию по объявлению контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md).

- [Документацию по объявлению контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)

![F12 на useIntlayer в Home.tsx открывает файл контента home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Сборка словарей Intlayer">

Скомпилируйте объявления словарей для генерации типов TypeScript и реестров среды выполнения:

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

Эта команда компилирует контент в каталог `.intlayer`, обеспечивая автодополнение TypeScript и быстрый поиск по словарям.

</Step>
<Step number={5} title="Добавление middleware Intlayer">

Remix 3 предоставляет компонуемый конвейер middleware через `createRouter({ middleware: [...] })`.

`remix-intlayer` поставляет middleware `intlayer()`, аналог прокси `next-intlayer` и `vite-intlayer` для Remix. Для каждого входящего запроса оно:

1. **Маршрутизирует локаль** согласно `routing.mode` (по умолчанию `prefix-no-default`). URL без префикса локали перенаправляется на локализованный URL определённой локали (cookie хранения `INTLAYER_LOCALE` или пользовательский заголовок `x-intlayer-locale`, затем стандартное согласование `Accept-Language`, затем ваша `defaultLocale`), если этой локали нужен префикс. URL с префиксом, например `/fr/about`, обслуживается **маршрутом `/about`** на французском, `/en/about` перенаправляется на `/about`, а правила `routing.rewrite` применяются в обе стороны (`/fr/about` → `/fr/a-propos`). В режиме `search-params` локаль передаётся в URL как `?locale=`. Статические файлы и, при настроенном `routing.domains`, домены локалей обрабатываются так же, как в других интеграциях.
2. **Определяет локаль** в контексте запроса Remix как `context.intlayer` (или `context.get(Intlayer)`), с полями `locale`, `defaultLocale` и `availableLocales`.
3. **Сохраняет локаль** через настроенные cookie / заголовок, чтобы следующие запросы определяли ту же локаль.

Поэтому маршруты объявляются один раз, без сегмента `:locale`, в любом режиме маршрутизации. Остальная часть запроса выполняется в области `AsyncLocalStorage`, привязанной к контексту запроса, так что хуки читают локаль без аргументов в обработчиках маршрутов, представлениях и компонентах `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// В любом месте ниже по цепочке от middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` или `useIntlayer("faq", { item: 2 })` переопределяют локаль запроса для одного вызова, а `useDictionary(homeContent)` считывает импортированный словарь вместо ключа. Вне контекста запроса хуки возвращаются к локали по умолчанию.

> Middleware также подготавливает словари Intlayer при запуске сервера, благодаря чему отсутствие `intlayer build` не оставит реестр пустым.

> Установите `routing.enableProxy: false` в `intlayer.config.ts`, чтобы оставить только определение локали и управлять маршрутизацией самостоятельно. `intlayer({ ignore })` не трогает совпадающие запросы (например, префикс API), а `intlayer({ isDevServer })` определяет, управляет ли сохранённая локаль редиректами в автоматическом режиме `enableProxy` по умолчанию.

</Step>
<Step number={6} title="Определение типобезопасных маршрутов">

Определите маршруты приложения с помощью `route()` из `remix/routes`. Объявляйте их один раз, без сегмента локали. Middleware обслуживает по ним все языки:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` даёт типобезопасную генерацию URL во всём приложении, а `getLocalizedPath` применяет к ним режим маршрутизации:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Рендеринг локализованных страниц с JSX">

Remix 3 рендерит пользовательский интерфейс с помощью JSX-компонентов из `remix/component`. Компонент представляет собой **setup-функцию**, которая принимает `Handle` и возвращает **функцию рендеринга**. Setup выполняется один раз для каждого экземпляра, рендеринг запускается при каждом обновлении, а props считываются через `handle.props`.

Начните с общей оболочки `Document`, которая задает атрибуты `<html lang="..." dir="...">` на основе локали, разрешенной middleware:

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

Затем создайте главную страницу. Она читает локализованный словарь с помощью `useIntlayer` и отображает переключатель языков на основе пропа `pathname`, который роутер передаёт на шаге 8:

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

> JSX в Remix это не React: `class` пишется как есть (`className` также поддерживается), а повторные рендеры вызываются явно через `handle.update()`. Интерполированные значения экранируются автоматически. Хуки Intlayer представляют собой простые функции, считывающие область запроса, поэтому их можно вызывать как из функции setup, так и из функции рендеринга.

</Step>
<Step number={8} title="Подключение роутера и сервера">

Добавьте middleware `render()` из `remix/middleware/render` рядом с middleware Intlayer. Оно добавляет `context.render(node, init)` к каждому запросу, передавая дерево JSX в HTML `Response` (добавляя в начало `<!DOCTYPE html>` и устанавливая заголовок `Content-Type`):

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

> `context.render` принимает необязательный `ResponseInit` в качестве второго аргумента, например `context.render(<NotFoundPage />, { status: 404 })`. Разрешенная локаль остается доступной из обработчика как `context.intlayer.locale`, например для формирования ответа `Response.json`.

Наконец, экспортируйте роутер через стандартный обработчик `fetch`. Один и тот же роутер работает на Node.js, Bun, Deno и Cloudflare Workers:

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
    console.log(`Сервер запущен по адресу http://localhost:${PORT}`);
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
<Step number={9} title="Интернационализированные ссылки" isOptional={true}>

Middleware перенаправляет французских посетителей с `/about` на `/fr/about`. Ссылайтесь сразу на локализованный URL: так вы избегаете редиректа, а поисковые системы видят правильный URL. Этот компонент локализует свой `href` для локали запроса:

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

Внешние ссылки, относительные пути (`#faq`, `../`) и файлы (`/logo.png`) остаются без изменений.

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

В обработчике маршрута локализуйте редирект так же. С функцией ниже `localizedRedirect("/about")` перенаправляет на `/fr/about`:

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

В обработчике маршрута оберните `redirect` (`remix/response/redirect`) в `localize`: `localizedRedirect("/about")` перенаправляет на `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Передайте `locale`, чтобы перенаправить на другой язык: `localize(redirect, { locale: "es" })("/about")` перенаправляет на `/es/about`.

  </Tab>
  <Tab label="Плагин" value="plugin">

Используйте `remix-intlayer` как источник импорта JSX вместо `remix/component`: элементы `<a>` ваших представлений локализуются при рендеринге, без `LocalizedLink`, а `<a href="/about">` ведёт на `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

С плагином ссылки следуют локали запроса. Ссылка на другой язык, например в переключателе языка, указывает его через `hreflang`: `<a href="/about" hreflang="es">` ведёт на `/es/about`. Для редиректов используйте `localize(redirect)` (предыдущая вкладка).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Аудит и автоматическое заполнение переводов">

Intlayer предоставляет CLI для поиска недостающих переводов и их автоматического заполнения с помощью ИИ:

```bash packageManager="npm"
# Проверка отсутствующих переводов
npx intlayer test

# Автозаполнение недостающих переводов через ИИ
npx intlayer fill
```

```bash packageManager="pnpm"
# Проверка отсутствующих переводов
pnpm dlx intlayer test

# Автозаполнение недостающих переводов через ИИ
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Проверка отсутствующих переводов
yarn dlx intlayer test

# Автозаполнение недостающих переводов через ИИ
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Проверка отсутствующих переводов
bun x intlayer test

# Автозаполнение недостающих переводов через ИИ
bun x intlayer fill
```

</Step>
</Steps>

## Конфигурация TypeScript

Настройте JSX на среду выполнения `remix/component` и убедитесь, что ваш `tsconfig.json` включает сгенерированные типы `.intlayer`:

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

> `jsxImportSource: "remix/component"` указывает, что `<HomePage />` разрешается в функцию `createElement` из Remix, а не из React.

## Заключение

Remix 3 и Intlayer дают лёгкий, полностью типизированный, переносимый между runtime стек на открытых веб-стандартах, от локализованных маркетинговых страниц до глобально распределённых сервисов с рендерингом на edge.

## Часто задаваемые вопросы

<FAQ>

<Question title="Как определить язык пользователя в Remix 3?">

Зарегистрируйте `intlayer()` в `createRouter()` перед `render()`. В режиме маршрутизации по умолчанию сначала используется префикс URL. Если его нет, читается сохранённая локаль (cookie `INTLAYER_LOCALE` или заголовок `x-intlayer-locale`), затем `Accept-Language`, затем ваш `defaultLocale`. Результат читается через `useLocale()` в любом месте запроса или как `context.intlayer.locale` в обработчике.

</Question>

<Question title="Как добавить теги hreflang в приложение Remix 3?">

Выведите по одному `<link rel="alternate">` на локаль в `<head>` компонента документа. `getMultilingualUrls` из `intlayer` возвращает локализованный URL пути для каждой объявленной локали:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Добавляйте к каждому URL origin вашего сайта, поскольку поисковики ожидают абсолютные ссылки `hreflang`.

</Question>

<Question title="Работает ли Intlayer с Remix 3 на Cloudflare Workers или Bun?">

Да. `remix-intlayer` - это middleware для Fetch router, поэтому один и тот же router работает на Node.js, Bun, Deno и Cloudflare Workers. Локаль запроса хранится в `AsyncLocalStorage` из `node:async_hooks`. В Cloudflare Workers включите флаг совместимости `nodejs_compat` в конфигурации Wrangler, чтобы этот модуль был доступен.

</Question>

</FAQ>
