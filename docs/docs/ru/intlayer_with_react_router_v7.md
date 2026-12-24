---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - Полное руководство по переводу вашего приложения"
description: "Настройка Intlayer в React Router v7: локализованные сегменты маршрутов, переведённые loaders и компоненты, hreflang и многоязычная карта сайта."
keywords:
  - Интернационализация
  - Документация
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - Маршрутизация по локали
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
    changes: "Правила контента вместо `contentDir` и `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Использование `localize` для локализованных ссылок и навигации"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Обновление использования API useIntlayer в Solid для прямого доступа к свойствам"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Добавить команду init"
  - version: 7.5.6
    date: 2025-12-27
    changes: "Обновить Layout и обработать 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "Обновлена документация"
  - version: 5.8.2
    date: 2025-09-04
    changes: "Добавлено для React Router v7"
author: aymericzip
---

# Переведите ваш React Router v7 с Intlayer

Добавьте Intlayer в приложение React Router v7: отдельный URL для каждого языка (`/about`, `/fr/about`), переведённые страницы и метаданные, а также переключатель языка.

Каждый шаг охватывает маршрутизацию на основе конфигурации (`routes.ts`) и файловую маршрутизацию (`@react-router/fs-routes`).

## Содержание

<TOC/>

## Почему Intlayer лучше альтернатив?

Чем Intlayer отличается от `react-i18next` и `i18next`:

<AccordionGroup>
<Accordion header="Полное покрытие React Router">

React Router отвечает за URL, а не за текст: для него нужна библиотека i18n. В Intlayer локаль представляет собой обычный сегмент `/:locale?`, а одни и те же функции локализуют ссылки, `meta` и sitemap. Текст маршрута лежит в файле рядом с ним, поэтому вы перемещаете или удаляете их вместе.

</Accordion>
<Accordion header="Размер бандла">

Страница загружает только контент, который используют её компоненты, а не целый файл JSON.

</Accordion>
<Accordion header="Удобство обслуживания">

Каждая функция хранит контент в своей папке. Скопируйте или удалите папку, и переводы последуют за ней. Контент типизирован: неверный ключ виден как ошибка типа.

</Accordion>
<Accordion header="Агент ИИ">

Агент находит компонент и его текст рядом, поэтому ему нужно меньше контекста. CLI проверяет, каких переводов не хватает, а эти инструменты дают агенту документацию и команды:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Accordion>
<Accordion header="Автоматизация">

`intlayer fill` переводит недостающий контент, в том числе в CI/CD, с помощью выбранной вами LLM: вы платите только своему провайдеру ИИ. Компилятор извлекает текст из компонентов, а Intlayer Studio переводит в фоне:

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Производительность">

Большие файлы JSON, подключённые к компонентам, могут замедлять загрузку и повторные рендеры. Intlayer подготавливает контент во время сборки.

</Accordion>
<Accordion header="Масштабирование с помощью не-разработчиками">

Переводчики и копирайтеры редактируют текст в визуальном редакторе, который можно разместить у себя, или в Intlayer Studio. Контент может храниться в репозитории, удалённо или и там, и там.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Размер библиотеки в TanStack Start (React), gzip: 4,8 КиБ у react-intlayer, 3,7 у lingui, 13,0 у use-intl и 20,0 у react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Измерено в TanStack Start с тем же пакетом `react-intlayer` ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)). Сравнение по функциям есть в статье [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md).

## Пошаговое руководство по настройке Intlayer в приложении React Router v7

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Код (на основе конфигурации)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Код (маршруты на основе файловой системы)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо (на основе конфигурации)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Смотрите [шаблон конфигурационной маршрутизации](https://github.com/aymericzip/intlayer-react-router-v7-template) или [шаблон файловой маршрутизации](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) на GitHub.

<Steps>
<Step number={1} title="Быстрая настройка с `intlayer init`">

Запустите команду `init` в корне вашего проекта:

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

Она определяет ваш фреймворк и пакетный менеджер, а затем:

- устанавливает пакеты Intlayer для вашего стека
- создаёт файл конфигурации `intlayer.config.ts`
- добавляет типы Intlayer в `tsconfig.json` и `.intlayer` в `.gitignore`
- добавляет плагин `intlayer()` в `vite.config.ts`
- подключает плагины Intlayer для линтера и Prettier, если в проекте используются ESLint, oxlint или Prettier

С флагом `--interactive` она также спрашивает, как локаль отображается в ваших URL и как вы объявляете контент, а затем предлагает дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно. Все опции и подкоманды описаны в [справке по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md).

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаги 2–4 уже выполнены: проверьте созданные файлы и добавьте свои локали в `intlayer.config.ts`, затем переходите к шагу 5.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите пакеты с помощью вашего пакетного менеджера:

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

  Конфигурация, [файлы контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md), перевод и [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

- **react-intlayer**
  Provider и хуки для React.

- **vite-intlayer**
  Плагин Vite, который также определяет язык посетителя и перенаправляет его.

</Step>
<Step number={3} title="Конфигурация вашего проекта">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

### Архитектура

Маршруты объявлены в `app/routes.ts` с необязательным сегментом `/:locale?`:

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

### Конфигурация

Объявите языки вашего приложения:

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

### Архитектура

`flatRoutes` читает маршруты из имён файлов: точка разделяет два сегмента URL, а `($locale)` обозначает необязательную локаль:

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
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Конфигурация

Объявите языки вашего приложения:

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

> В этом же файле задаются режим маршрутизации, переведённые URL, имя cookie и остальные параметры:

- [документации по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Step>
<Step number={4} title="Интеграция Intlayer в вашу конфигурацию Vite">

Добавьте плагин `intlayer()`:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> Он компилирует файлы контента и следит за ними во время разработки.

</Step>
<Step number={5} title="Настройка маршрутов React Router v7">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

Начинайте каждый маршрут с необязательного сегмента `/:locale?`:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // Локализованная главная страница
  route("/:locale?/about", "routes/about/page.tsx"), // Локализованная страница "О нас"
] satisfies RouteConfig;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

Пусть `flatRoutes` читает имена файлов:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignore content declaration files from being treated as routes
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> `ignoredRouteFiles` не даёт файлам контента стать маршрутами.

</Tab>
</Tabs>

</Step>
<Step number={6} title="Создайте компоненты Layout">

Корневой loader читает локаль из URL, а `Layout` передаёт её в `IntlayerProvider`.

#### Корневой Layout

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
<Step number={7} title="Объявите ваш контент">

Объявите текст страницы в файле рядом с ней, на каждом языке:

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
      en: "Узнайте о нас",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      en: "Главная",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> Файлы контента могут лежать в любом месте проекта: [правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) задают, где Intlayer их ищет.

> При файловой маршрутизации назовите этот файл `app/routes/($locale)._index.content.ts`.

> Для получения дополнительной информации обратитесь к [документации по объявлениям контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md).

- [документации по объявлениям контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)

</Step>
<Step number={8} title="Создайте компоненты с поддержкой локали">

Выберите один из трёх подходов: небольшой компонент (самый лёгкий), `localize()` (сохраняет типы роутера) или опция `navigation` плагина (без изменения импортов, для существующих приложений).

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

Компонент, который локализует адрес назначения с помощью `localizeHref`:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- Внешние ссылки, относительные пути (`#faq`, `../`) и файлы (`/logo.png`) остаются без изменений.

В коде локализуйте адрес назначения так же. С хуком ниже `navigate("/about")` ведёт на `/fr/about`:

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

Оберните `Link` (`react-router`) в `localize`: пропсы и типы сохраняются, а внутренние URL локализуются для текущей локали. Франкоязычный пользователь, кликнувший по `/about`, попадёт на `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- Внешние ссылки, относительные пути (`#faq`, `../`) и файлы (`/logo.png`) остаются без изменений.
- Передайте `locale`, чтобы сослаться на другую локаль: `<LocalizedLink to="/about" locale="es">` ведёт на `/es/about`.

`localize` также оборачивает хуки навигации. С хуком ниже `navigate("/about")` ведёт на `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Плагин" value="plugin">

Опция `navigation` локализует `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) во время сборки, только в вашем коде: импорты не меняются, а `<Link to="/about">` ведёт на `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

С плагином ссылки следуют текущей локали. Для ссылки на другой язык, например в переключателе языка, используйте `localize()` и его проп `locale` (предыдущая вкладка).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="Использование Intlayer на ваших страницах">

Читайте контент через `useIntlayer` в компоненте и через `getIntlayer` в `meta`. Благодаря `validatePrefix` loader возвращает 404 для языка, который вы не поддерживаете, например `/xx`.

#### Локализованная главная страница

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

> Чтобы узнать больше о хуке `useIntlayer`, обратитесь к [документации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md).

- [Документация по хуку useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md)

> Если приложение уже существует, компилятор и команда `extract` извлекут текст из компонентов (шаг 13):

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [командой extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

</Step>
<Step number={10} title="Создайте компонент переключателя локали">

Каждая ссылка открывает текущую страницу на другом языке, а `setLocale` сохраняет выбор до следующего визита. Компонент читает файл контента `locale-switcher` с одним полем, `localeSwitcherLabel`:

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
              {/* Локаль - например, FR */}
              {localeItem}
            </span>
            <span>
              {/* Язык на текущей локали - например, Francés при установленной локали Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Язык на его собственной локали - например, Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Язык на английском - например, French */}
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
              {/* Локаль - например, FR */}
              {localeItem}
            </span>
            <span>
              {/* Язык на текущей локали - например, Francés при установленной локали Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Язык на его собственной локали - например, Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Язык на английском - например, French */}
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

> Чтобы узнать больше о хуке `useLocale`, обратитесь к [документации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md).

- [Документация по хуку useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Добавление управления атрибутами HTML">

Этот хук обновляет `lang` и `dir` в теге `<html>` при смене языка. `dir` важен для языков с письмом справа налево, например арабского:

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

Вызовите его в компоненте `App` в `app/root.tsx`:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="Добавить middleware">

Начиная с v9, плагин `intlayer()` включает прокси. Для URL без локали он читает cookie локали, затем языки браузера и перенаправляет на нужный язык. Используйте `ignore`, чтобы не затрагивать маршруты API.

> `react-router-serve` не запускает прокси: локализованные URL продолжают работать, но посетители не перенаправляются. Чтобы перенаправлять посетителей и в продакшене, используйте сборку Nitro: она включает прокси. На собственном сервере Node.js подключите [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/vite-intlayer/intlayerProxy.md) из `vite-intlayer` как middleware и перенесите пакет в `dependencies`.

> Чтобы отключить его, установите `routing.enableProxy` в `false` в `intlayer.config.ts`.

- [примечания к выпуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v9.md)

```typescript {9,10,11} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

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
<Step number={13} title="Извлечение содержимого ваших компонентов" isOptional={true}>

В существующем приложении не нужно переносить текст вручную.

`intlayer extract` извлекает его из компонентов и создаёт файл `.content` рядом с каждым из них. Компилятор делает то же самое при каждой сборке.

- [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [экстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

Параметры находятся в разделе `compiler` файла `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Остальная часть вашей конфигурации
  compiler: {
    /**
     * Указывает, должен ли быть включен компилятор.
     */
    enabled: true,

    /**
     * Указывает, должны ли компоненты сохраняться после преобразования. Таким образом, компилятор можно запустить только один раз для преобразования приложения, а затем удалить.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Команда извлечения'>

Запустите экстрактор для преобразования компонентов и извлечения содержимого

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
 <Tab value='Компилятор Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Компилятор входит в плагин `intlayer()`: добавлять ничего не нужно.

 </Tab>
 <Tab value='intlayer < 9'>

Обновите ваш `vite.config.ts`, чтобы включить плагин `intlayerCompiler`:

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

Затем соберите приложение или запустите его в режиме разработки:

```bash packageManager="npm"
npm run build # Или npm run dev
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

## Настройка TypeScript

Подключите сгенерированные типы, чтобы получить автодополнение и ошибки типов для контента.

`intlayer init` делает это за вас:

```json5 fileName="tsconfig.json"
{
  // ... your existing configurations
  include: [
    // ... your existing includes
    ".intlayer/**/*.ts", // Include the auto-generated types
  ],
}
```

## Конфигурация Git

Папка `.intlayer` генерируется из файлов контента, поэтому не добавляйте её в Git.

`intlayer init` делает это за вас:

```plaintext fileName=".gitignore"
# Игнорировать файлы, сгенерированные Intlayer
.intlayer
```

## Расширение VS Code

Установите расширение Intlayer для VS Code:

- [Установить из VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 на useIntlayer в Home.tsx открывает файл контента home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Это расширение предоставляет:

- **Автодополнение** ключей переводов.
- **Обнаружение ошибок в реальном времени** для отсутствующих переводов.
- **Встроенный предварительный просмотр (inline preview)** переведенного контента.
- **Быстрые действия (quick actions)** для удобного создания и обновления переводов.

Расширение также извлекает текст компонента и запускает `build`, `fill` и `test` из отдельной вкладки. В других редакторах навигацию и автодополнение даёт [LSP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md).

- [Документация расширения Intlayer для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

## Что дальше

Переводчики могут редактировать текст прямо в работающем приложении или вне кода, в Intlayer Studio:

![Визуальный редактор: выбранный в приложении текст и его значения на английском, французском и испанском в боковой панели](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

## Ссылки на документацию

- [Документация Intlayer](https://intlayer.org)
- [Документация React Router v7](https://reactrouter.com/)
- [Хук useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md)
- [Хук useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md)
- [Объявление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)
- [Конфигурация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

Теперь у вашего приложения React Router v7 есть отдельный URL для каждого языка, типизированный контент и переключатель языка.

## Часто задаваемые вопросы

<FAQ>

<Question title="Какие существуют решения для интернационализации приложения React Router v7?">

React Router v7 не поставляется со слоем сообщений, поэтому вы соединяете его с библиотекой i18n:

- **`react-i18next` / `i18next`**: Зрелые, но по умолчанию без типов и загружаются целыми namespace.
- **`react-intl`** и **`Lingui`**: Бандлы легче и есть частичная типизация, но каталоги остаются централизованными.
- **`Intlayer`**: Типизация, tree shaking и инструменты редактирования используют одни и те же файлы контента.

См. [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md) и [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md).

- [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)

</Question>
<Question title="Насколько i18n увеличивает размер бандла моего React Router?">

В TanStack Start библиотека весит 4,8 КБ (gzip) против 13,0 КБ у `use-intl` и 20,0 КБ у `react-i18next` ([бенчмарк TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)). Остальное составляет ваш текст: загружайте по одному языку с помощью [динамических словарей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md) и удаляйте неиспользуемые поля опцией `purge` ([оптимизация бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)).

- [динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)

</Question>
<Question title="Могу ли я мигрировать с `react-i18next` или `react-intl`, не переписывая свои компоненты?">

Да. [Compat-адаптеры](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) предоставляют тот же API, что и `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` и `Lingui`, но читают словари Intlayer. Ваши компоненты остаются без изменений. Чтобы постепенно перейти на `useIntlayer`, следуйте [руководствам по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration.md).

- [руководства по миграции с react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-i18next_to_intlayer.md)
- [руководства по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)
- [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Могу ли я сохранить свои существующие файлы переводов JSON?">

Да. Укажите свои файлы JSON или gettext PO в [правиле контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), и Intlayer будет читать и записывать их на месте. В v9 используйте плагины [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) и [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md). Файлы `.content` тоже можно разделить [по языкам](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md).

- [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)
- [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md)
- [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)

</Question>
<Question title="Должен ли я переносить свой контент ключ за ключом?">

Нет. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md) извлекает текст из ваших компонентов и создаёт файл `.content` рядом с каждым.

[Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) делает то же самое при каждой сборке.

- [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)

Текст, который существует только в рантайме, например сообщения API, по-прежнему нужно объявлять.

- [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

</Question>
<Question title="Какие инструменты для редактора и ИИ-агентов доступны?">

Пять компонентов, все опциональные:

- **[Расширение для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)**: открывает файл контента по ключу `useIntlayer`, извлекает текст компонента и запускает `build`, `fill` и `test`.
- **[LSP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**: та же навигация в других редакторах, с предпросмотром и автодополнением ключей.
- **[MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)**: позволяет ИИ-ассистенту читать актуальную документацию и запускать команды вроде `intlayer fill`.
- **[Навыки агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**: объясняют ИИ-агенту вашу настройку маршрутизации и типы контента.
- **[Плагин ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/eslint.md)**: правило `no-raw-text` отмечает жёстко прописанный текст.

</Question>
<Question title="Как добавить сегмент локали в мои маршруты?">

Начните маршрут с `/:locale?` или, при файловой маршрутизации, назовите файл `($locale).about.tsx` (шаг 5). В loader функция `validatePrefix` позволяет вернуть 404 для языка, который вы не поддерживаете (шаг 9).

</Question>
<Question title="Должен ли я помещать локаль в URL?">

Нет. `routing.mode` принимает `"prefix-no-default"` (по умолчанию: `/about` и `/fr/about`), `"prefix-all"`, `"no-prefix"` и `"search-params"`. У каждого языка может быть и [свой домен](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/custom_domains.md). В любом случае `getMultilingualUrls` строит ссылки `hreflang`. См. [конфигурацию](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Question>
<Question title="Работает ли это с React Router в режиме фреймворка, с SSR и загрузчиками?">

Да. Контент уже есть в HTML, который отправляет сервер. В loader или action передайте `params.locale` в `getIntlayer`, как это делает `meta` на шаге 9. При навигации на клиенте `LocalizedLink` сохраняет язык.

</Question>
<Question title="Как добавить теги hreflang для SEO?">

Постройте URL с помощью `getMultilingualUrls` и верните их из функции `meta` маршрута вместе с записью `x-default`. Для карты сайта `generateSitemap` записывает те же ссылки. Объявите её маршрут через `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="Как создать переключатель языка, который остаётся на текущей странице?">

Уберите локаль из текущего пути с помощью `getPathWithoutLocale`, затем передайте путь в `getLocalizedUrl` (шаг 10). Чтобы сохранить параметры запроса, добавьте к пути `search` из `useLocation`. Чтобы сохранить позицию прокрутки, добавьте `preventScrollReset` к `Link`.

</Question>
<Question title="Как автоматически перевести приложение с помощью ИИ?">

Запустите [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md). Команда переводит недостающий контент через вашего ИИ-провайдера и ваш API-ключ. В [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md) добавьте `--git-diff`, чтобы переводить только то, что изменилось в ветке.

- [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md)
- [интеграцию CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md)

</Question>
<Question title="Поддерживает ли Intlayer множественное число, род и форматированный текст?">

Да: [формы множественного числа](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md), [контент на основе рода](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/gender.md), условия, [вставки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md) и [форматтеры](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/formatters.md) для чисел, дат и валют.

- [формы множественного числа](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md)
- [контент на основе рода](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/gender.md)
- [вставки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)
- [форматтеры](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/formatters.md)

</Question>
<Question title="Как переводчики могут редактировать контент, не касаясь кода?">

В [визуальном редакторе](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) они кликают по тексту в работающем приложении, и изменение записывается в ваши файлы контента. В [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) контентом управляют вне кода, а [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md) обновляет приложение без деплоя.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Question>
<Question title="Каковы затраты ресурсов на визуальный редактор? Не является ли он избыточным, если он мне не нужен?">

Никаких, если вы не включаете [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md).

- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)

После включения он добавляет около 5 КБ, которые загружаются, только когда редактор активен. Сам интерфейс работает в отдельном приложении.

</Question>
<Question title="Является ли Intlayer бесплатным и с открытым исходным кодом?">

Да, под лицензией Apache 2.0, включая коммерческие проекты. Это касается библиотеки, CLI, компилятора и визуального редактора. Облачная версия Intlayer Studio остаётся опциональным платным сервисом, и её можно [разместить у себя](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md).

- [разместить самостоятельно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

</Question>

</FAQ>
