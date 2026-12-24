---
createdAt: 2025-03-25
updatedAt: 2026-12-23
priority: 9
title: "i18n в TanStack Start + Solid (1 & 2): полное руководство"
description: "Настройка Intlayer в TanStack Start с Solid: параметр локали в маршрутах, реактивный переведённый контент, локализованные head-метаданные и hreflang."
keywords:
  - Интернационализация
  - Документация
  - Intlayer
  - Tanstack Start
  - Solid
  - i18n
  - TypeScript
  - Маршрутизация локалей
  - Sitemap
slugs:
  - doc
  - environment
  - tanstack-start
  - solid
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-solid-template
applicationShowcase: https://tanstack-start-solid.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Настоящий статус 404 для неизвестных префиксов и путей. Правила контента вместо `contentDir` и `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Чтение метаданных через `await getIntlayer`, заменяющий устаревший `getIntlayerAsync`. Использование `localize` для локализованных ссылок и навигации"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Добавлены вкладки Solid 2 / Solid 1 в примеры кода"
  - version: 9.8.2
    date: 2026-11-18
    changes: "Описание поддержки Solid 1 и Solid 2. Сохранение относительных путей и редьюсеров params в LocalizedLink, игнорирование кликов с клавишами-модификаторами в переключателе языка"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Сравнение статического, динамического и кэшированного динамического разрешения словарей метаданных в функциях head маршрутов"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Обновление использования API useIntlayer в Solid для прямого доступа к свойствам"
  - version: 8.5.1
    date: 2026-03-25
    changes: "Добавлено для Tanstack Start Solid.js"
author: aymericzip
---

# Переведите ваш сайт на Tanstack Start с Solid.js, используя Intlayer

## Содержание

<TOC/>

Добавьте Intlayer в приложение на TanStack Start + Solid.js: отдельный URL для каждого языка (`/about`, `/fr/about`), переведённые страницы и метаданные, переключатель языка и локализованный sitemap. Контент типизирован с помощью TypeScript.

## Почему Intlayer лучше альтернатив?

Чем Intlayer отличается от `react-i18next` и `i18next`:

<AccordionGroup>
<Accordion header="Полное покрытие TanStack Start">

Intlayer оптимизирован для идеальной работы с TanStack Start и Solid, предлагая **многоязычную маршрутизацию**, **карту сайта** и все функции, необходимые для масштабирования интернационализации (i18n).

</Accordion>
<Accordion header="Размер бандла">

Страница загружает только контент, который используют её компоненты, а не целый файл JSON. Это уменьшает размер бандла и страниц. В [бенчмарке Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/solid.md) `solid-i18next` примерно в 3,5 раза тяжелее `solid-intlayer`, а `@tolgee/web` примерно в 3,0 раза.

</Accordion>
<Accordion header="Удобство обслуживания">

Определение области содержимого вашего приложения **облегчает обслуживание** крупномасштабных приложений. Вы можете дублировать или удалить отдельную папку функций, не утруждав себя мысленным бременем проверки всей кодовой базы контента. Кроме того, Intlayer **полностью типизирован**, что обеспечивает точность вашего контента.

</Accordion>
<Accordion header="Агент ИИ">

Совместное размещение контента **уменьшает контекст, необходимый** для моделей большого языка (LLM). Intlayer также поставляется с набором инструментов, таких как **CLI** для проверки отсутствия переводов,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)**, и **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**, чтобы сделать работу разработчика (DX) еще более удобной для агентов ИИ.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Accordion>
<Accordion header="Автоматизация">

`intlayer fill` переводит недостающий контент, в том числе в CI/CD, с помощью выбранной вами LLM: вы платите только своему провайдеру ИИ. Компилятор извлекает текст из компонентов, а Intlayer Studio переводит в фоне:

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Производительность">

Подключение больших файлов JSON к компонентам может привести к проблемам с производительностью и реактивностью. Intlayer оптимизирует загрузку контента во время сборки (build time).

</Accordion>
<Accordion header="Масштабирование с помощью не-разработчиками">

Intlayer предлагает больше, чем просто решение i18n. Он предоставляет **автономный [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)** и **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)**, чтобы помочь вам управлять многоязычным контентом в **реальном времени**, упрощая сотрудничество с переводчиками, копирайтерами и другими членами команды. Контент может храниться локально и/или удаленно.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Пошаговое руководство по настройке Intlayer в приложении Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Видео" value="video">

<iframe title="Лучшее решение i18n для Tanstack Start? Откройте для себя Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-solid-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо CodeSandbox - Как интернационализировать ваше приложение с помощью Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://tanstack-start-solid.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо - intlayer-tanstack-start-solid-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

См. [Шаблон приложения](https://github.com/aymericzip/intlayer-tanstack-start-solid-template) на GitHub.

Начните с существующего приложения TanStack Start или создайте его по [руководству по быстрому старту TanStack Start](https://tanstack.com/start/latest/docs/framework/solid/quick-start). Для Solid 2 TanStack Start публикуется под тегом `rc`: установите `@tanstack/solid-start@rc` и `@tanstack/solid-router@rc`.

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
- добавляет плагин `intlayer()` в `vite.config.ts` и не даёт TanStack Router считать файлы `.content` маршрутами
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
npm install intlayer solid-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer solid-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer solid-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer solid-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Основной пакет, предоставляющий инструменты интернационализации для управления конфигурацией, перевода, [декларации контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md), транспиляции и [команд CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

- **solid-intlayer**
  Пакет, интегрирующий Intlayer в приложение Solid. Он предоставляет провайдеры контекста и хуки для интернационализации Solid.

> `solid-intlayer` поддерживает Solid 1.9 и Solid 2 в одном пакете и с одним API. Он определяет установленную версию `solid-js` во время выполнения, а Vite-плагин Solid компилирует его компоненты с runtime Solid вашего приложения (через условие экспорта `solid`). Настраивать ничего не нужно.

- **vite-intlayer**
  Включает плагин Vite для интеграции Intlayer с [сборщиком Vite](https://vite.dev/guide/why.html#why-bundle-for-production), а также промежуточное ПО (middleware) для определения предпочтительной локали пользователя, управления куки и обработки перенаправлений URL.

</Step>
<Step number={3} title="Конфигурация вашего проекта">

### Архитектура

В этой архитектуре все локализованные маршруты вложены в сегмент маршрута `{-$locale}` в Solid. Такой подход гарантирует, что каждый язык имеет выделенный URL-адрес, обеспечивая при этом автоматическое добавление префикса локали, валидацию и SEO-оптимизацию.

```bash
.
├── src
│   ├── components
│   │   ├── Header.content.ts
│   │   ├── Header.tsx
│   │   ├── LocaleSwitcher.content.ts
│   │   ├── LocaleSwitcher.tsx
│   │   └── LocalizedLink.tsx
│   ├── contents
│   │   └── page.content.ts
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── $.tsx                 # Catch-all: 404 for unknown paths
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Конфигурация

Объявите языки вашего приложения:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> Через этот файл конфигурации вы можете настроить локализованные URL-адреса, перенаправление middleware, имена куки, местоположение и расширение ваших деклараций контента, отключить логи Intlayer в консоли и многое другое. Полный список доступных параметров см. в [документации по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [документации по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Step>
<Step number={4} title="Интеграция Intlayer в конфигурацию Vite">

Добавьте плагин intlayer в вашу конфигурацию:

```typescript fileName="vite.config.ts"
import { intlayer } from "vite-intlayer";
import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solidPlugin from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid

export default defineConfig({
  plugins: [
    devtools(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solidPlugin({ ssr: true }),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> Плагин Vite `intlayer()` используется для интеграции Intlayer с Vite. Он обеспечивает сборку файлов декларации контента и отслеживает их изменения в режиме разработки. Он определяет переменные окружения Intlayer внутри приложения Vite. Кроме того, он предоставляет псевдонимы (aliases) для оптимизации производительности.

</Step>
<Step number={5} title="Создание корневого макета">

`useParams` читает локаль из URL: она задаёт `lang` и `dir` у `<html>` и передаётся в `IntlayerProvider`:

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

```tsx fileName="src/routes/__root.tsx"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  getRouteApi,
} from "@tanstack/solid-router";
import { Loading, type ParentComponent } from "solid-js";
import { IntlayerProvider } from "solid-intlayer";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";

const localeRoute = getRouteApi("/{-$locale}");

const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>
          <Loading>{props.children}</Loading>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRouteWithContext()({
  shellComponent: RootComponent,
});
```

> В Solid 2 `<HeadContent />` также рендерит скрипт гидратации, а `<Loading>` заменяет `<Suspense>`.

</Tab>
<Tab label="Solid 1" value="solid-1">

```tsx fileName="src/routes/__root.tsx"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  getRouteApi,
} from "@tanstack/solid-router";
import { HydrationScript } from "solid-js/web";
import { Suspense, type ParentComponent } from "solid-js";
import { IntlayerProvider } from "solid-intlayer";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";

const localeRoute = getRouteApi("/{-$locale}");

const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HydrationScript />
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>
          <Suspense>{props.children}</Suspense>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRouteWithContext()({
  shellComponent: RootComponent,
});
```

</Tab>
</Tabs>

</Step>
<Step number={6} title="Создание макета локали">

Создайте макет, который обрабатывает префикс локали и выполняет валидацию. Этот макет гарантирует, что будут обрабатываться только допустимые локали.

> Этот шаг является необязательным, если вам не нужно проверять префикс локали на уровне маршрута.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/solid-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Не объявленная локаль (`/xx`, `/concept`): ответить 404 на месте, без перенаправления
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Здесь `{-$locale}` - это динамический параметр маршрута, который заменяется текущей локалью. Такая нотация делает сегмент необязательным, позволяя ему работать с такими режимами маршрутизации, как `'prefix-no-default'` и т.д.

> Имейте в виду, что этот сегмент может вызвать проблемы, если вы используете несколько динамических сегментов в одном маршруте (например, `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Для режима `'prefix-all'` вы можете предпочесть заменить сегмент на `$locale`.
> Для режима `'no-prefix'` или `'search-params'` вы можете полностью удалить сегмент.

</Step>
<Step number={7} title="Декларация вашего контента">

Создавайте и управляйте декларациями контента для хранения переводов:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> Ваши декларации контента можно определять в любом месте приложения: читаются все файлы `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` проекта. Чтобы ограничить, где они ищутся, используйте [правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md).

> Подробнее см. в [документации по декларации контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md).

- [документации по декларации контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)

</Step>
<Step number={8} title="Использование локально-зависимых компонентов и хуков">

Выберите один из трёх подходов: небольшой компонент (самый лёгкий), `localize()` (сохраняет типы роутера) или опция `navigation` плагина (без изменения импортов, для существующих приложений).

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

Компонент, который добавляет сегмент `{-$locale}` и задаёт параметр `locale`:

```tsx fileName="src/components/LocalizedLink.tsx"
import { Link, type LinkComponentProps } from "@tanstack/solid-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "solid-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = (props: LocalizedLinkProps) => {
  const { locale } = useLocale();
  const localePrefix = () => getPrefix(props.locale ?? locale()).localePrefix;

  return (
    <Link
      {...props}
      to={`/{-$locale}${props.to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix() } as LinkComponentProps["params"]}
    />
  );
};
```

В коде локализуйте адрес назначения так же. С хуком ниже `navigate({ to: "/about" })` ведёт на `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/solid-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "solid-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale()).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Оберните `Link` и `navigate` из TanStack Router в `localize`, чтобы они вели на страницы текущей локали:

```tsx fileName="src/components/LocalizedLink.tsx"
import { Link } from "@tanstack/solid-router";
import { localize } from "solid-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/solid-router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

`localize` сохраняет типы TanStack, а `prefix` позволяет `to` принимать ваши маршруты с сегментом `{-$locale}` или без него: подсказываются и `to="/about"`, и `to="/{-$locale}/about"`, а неизвестный маршрут даёт ошибку типов. Intlayer добавляет префикс и задаёт параметр `locale`: `/fr/about` на французском, `/about` в локали по умолчанию.

`useLocalizedNavigate` сохраняет типы TanStack: пишите маршрут с его сегментом, `navigate({ to: "/{-$locale}/about" })`, а Intlayer задаст параметр `locale`.

- Передайте `locale`, чтобы сослаться на другую локаль: `<LocalizedLink to="/about" locale="es" />` ведёт на `/es/about`.
- Путь, вычисляемый во время выполнения, например `to={pathWithoutLocale()}` в переключателе языка, принимается и локализуется.
- `prefix` задаёт сегмент, содержащий локаль в ваших маршрутах: `"$locale"` для обязательного сегмента (режим `prefix-all`). В режимах `no-prefix` и `search-params` он игнорируется: пути не меняются, а `search-params` добавляет `?locale=`.
- С `prefix` параметры `params` и `search` не проверяются относительно назначения. Чтобы сохранить проверки TanStack, используйте `localize(Link)` без `prefix` и пишите шаблон маршрута: `to="/{-$locale}/about"`.
- Относительные назначения (`.`, `..`), другие сайты и файлы остаются без изменений.

  </Tab>
  <Tab label="Плагин" value="plugin">

Опция `navigation` локализует `Link`, `Navigate`, `useNavigate` (`@tanstack/solid-router`) во время сборки, только в вашем коде: импорты не меняются, а `<Link to="/{-$locale}/about">` ведёт на `/fr/about`.

```ts fileName="vite.config.ts"
import solidPlugin from "@solidjs/vite-plugin";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    tanstackStart(),
    solidPlugin({ ssr: true }),
    intlayer({
      navigation: tanstackRouterNavigation({
        framework: "solid",
        prefix: "{-$locale}",
      }),
    }),
  ],
});
```

`prefix` задаёт сегмент, содержащий локаль в ваших маршрутах: `{-$locale}` в этом руководстве, `$locale` для обязательного сегмента (режим `prefix-all`). При запуске Intlayer предупреждает, если ваши маршруты не соответствуют ему или вашему `routing.mode`.

С плагином ссылки следуют текущей локали. Для ссылки на другой язык, например в переключателе языка, используйте `localize()` и его проп `locale` (предыдущая вкладка).

  </Tab>
</Tabs>

#### Какой подход выбрать?

|                    | Компонент                                     | `localize()`                                                        | Плагин                                  |
| ------------------ | --------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------- |
| Вес                | самый лёгкий                                  | небольшой оверхед в runtime, чуть больший бандл                     | лёгкий runtime, подключается при сборке |
| Типобезопасность   | настолько строгая, насколько строги ваши типы | маршруты проверяются, `params` и `search` с `prefix` не проверяются | `{-$locale}` обязателен в каждом `to`   |
| Кастомизация       | полная, код в ваших руках                     | через mapper                                                        | только опции пресета                    |
| Импорты для замены | каждый `Link` и `useNavigate`                 | каждый `Link` и `useNavigate`                                       | нет                                     |
| Подходит для       | полного контроля                              | чистого кода с типами TanStack                                      | миграции существующей кодовой базы      |

</Step>
<Step number={9} title="Использование Intlayer на ваших страницах">

> Используйте **`useIntlayer`** по умолчанию: это рекомендуемый способ читать контент внутри компонентов, и компилятор разрешает его в отрисовываемую локаль. Обращайтесь к `getIntlayer` только вне дерева Solid: в `head` маршрутов, загрузчиках и серверных функциях.

Получайте доступ к вашим словарям контента во всем приложении:

#### Локализованная домашняя страница

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import { useIntlayer } from "solid-intlayer";
import { LocalizedLink } from "@/components/LocalizedLink";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");

  return (
    <main>
      <h1>{content.meta.title}</h1>
      <p>{content.meta.description}</p>
      <div>
        <LocalizedLink to="/">{content.links.home}</LocalizedLink>
        <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
      </div>
    </main>
  );
}
```

> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> В Solid `useIntlayer` возвращает реактивный контент (например, `content`). Вы можете обращаться к его свойствам напрямую.
>
> Чтобы узнать больше о хуке `useIntlayer`, обратитесь к [документации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useIntlayer.md).

- [Документация хука useIntlayer | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Создание компонента переключения локали">

Создайте компонент, позволяющий пользователям менять языки:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { useLocation } from "@tanstack/solid-router";
import { getLocaleName, getPathWithoutLocale } from "intlayer";
import { For } from "solid-js";
import { useLocale } from "solid-intlayer";
import { LocalizedLink } from "./LocalizedLink";

export const LocaleSwitcher = () => {
  const location = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = () => getPathWithoutLocale(location().pathname);

  return (
    <div class="flex flex-row gap-2">
      <For each={availableLocales}>
        {(localeEl) => (
          <LocalizedLink
            aria-current={localeEl === locale() ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale()}
          >
            {getLocaleName(localeEl)}
          </LocalizedLink>
        )}
      </For>
    </div>
  );
};

export default LocaleSwitcher;
```

> В Solid `locale` из `useLocale` - это **аксессор сигнала**. Используйте `locale()` (со скобками) для реактивного чтения текущего значения.
>
> Чтобы узнать больше о хуке `useLocale`, обратитесь к [документации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useLocale.md).

- [Документация хука useLocale | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useLocale.md)

</Step>
<Step number={11} title="Управление HTML-атрибутами">

Как в шаге 5, корневой компонент читает локаль из URL и задаёт `lang` и `dir` у `<html>`, на сервере и на клиенте:

```tsx fileName="src/routes/__root.tsx"
const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
};
```

</Step>
<Step number={12} title="Добавление промежуточного ПО">

Начиная с v9, плагин `intlayer()` включает прокси. Для URL без локали он читает cookie локали, затем языки браузера и перенаправляет на нужный язык. Используйте `ignore`, чтобы не затрагивать маршруты API. Прокси читает локаль из URL и устанавливает cookie локали. Если локаль не определена, происходит перенаправление на локаль по умолчанию.

> Обратите внимание, что для использования `intlayerProxy` в режиме production вам необходимо перенести пакет `vite-intlayer` из `devDependencies` в `dependencies`.

> Чтобы отключить его, установите `routing.enableProxy` в `false` в `intlayer.config.ts`. Регистрировать `intlayerProxy()` отдельно необязательно: эта возможность сохранена для обратной совместимости и для конфигураций, где нужно управлять порядком плагинов.

- [примечания к выпуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solid from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solid({ ssr: true }),
  ],
});
```

</Step>
<Step number={13} title="Интернационализация ваших метаданных">

<Tabs>

<Tab label="Статическое разрешение" value="static">

`getIntlayer` разрешается синхронно по **объединённому** словарю, то есть тому, который содержит все объявленные локали. `head` остаётся синхронным, ничего не ожидается, но весь многоязычный словарь попадает в чанк маршрута, отправляемый в браузер.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // The path for this route

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Canonical link: Points to the current localized page
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Tell Google about all localized versions
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: For users in unmatched languages
        // Define the default fallback locale (usually your primary language)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Подходит для небольших словарей метаданных, малого числа локалей или на этапе прототипирования.

</Tab>

<Tab label="Динамическое разрешение" value="dynamic">

С `await` функция `getIntlayer` (доступна начиная с **v9.11**) загружает чанк словаря для конкретной локали вместо объединённого словаря, если его `importMode` равен `dynamic` или `fetch`. Поэтому страница отдаёт только ту локаль, которую рендерит.

Разрешите словарь в `loader` маршрута и прочитайте его обратно из `loaderData` в `head`. Loaders совпадающих маршрутов выполняются параллельно, и `staleTime: Infinity` говорит TanStack Router, что результат никогда не устаревает, поэтому chunk для конкретной локали разрешается один раз и впоследствии подается из кеша маршрутизатора, оставляя `head` синхронным.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Resolved in parallel with the other matched routes, off the head critical path
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // The dictionary never changes for a given locale: resolve the chunk once
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // The path for this route

    return {
      links: [
        // Canonical link: Points to the current localized page
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Tell Google about all localized versions
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: For users in unmatched languages
        // Define the default fallback locale (usually your primary language)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` может быть вызван до того, как загрузчик завершится, поэтому `loaderData` типизирован как возможно `undefined`. Сохраните опциональную цепочку либо возвращайте запасной заголовок.

Вы сохраняете chunk для конкретной локали без его стоимости на критическом пути head. Цена это опыт разработчика: содержимое должно быть явно передано из loader в `head` через `loaderData`.

> Почему не вызвать `await getIntlayer` прямо в `head`? `head` выполняется заново при каждом совпадении маршрута, что порождает лишние запросы, и загружает чанк на критическом пути рендера документа, что ухудшает **LCP**.

</Tab>

</Tabs>

#### Какое разрешение выбрать?

|                     | Статическое разрешение | Динамическое разрешение                  |
| ------------------- | ---------------------- | ---------------------------------------- |
| API                 | `getIntlayer`          | `await getIntlayer` в `loader` (v9.11+)  |
| Сигнатура `head`    | синхронная             | синхронная, читает `loaderData`          |
| Отправляемые локали | все объявленные локали | только запрошенная локаль                |
| Клиентские переходы | разрешать нечего       | отдаётся из кэша роутера                 |
| DX                  | самый простой          | контент прокидывается через `loaderData` |

</Step>
<Step number={14} title="Получение локали в ваших серверных действиях">

В серверных функциях и API-эндпоинтах `getLocale` из `intlayer` определяет локаль запроса.

Вот пример использования серверных функций TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/solid-start";
import { getRequestHeader } from "@tanstack/solid-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Получение куки из запроса (по умолчанию: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Получение заголовка из запроса (по умолчанию: 'x-intlayer-locale')
    // Запасной вариант с использованием согласования Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Получение контента с помощью getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Управление страницами 404">

Когда пользователь посещает несуществующую страницу, вы можете отобразить кастомную страницу 404. Префикс локали может влиять на то, как срабатывает страница "Запрашиваемый ресурс не найден".

#### Понимание обработки 404 в TanStack Router с префиксами локалей

Локализованным маршрутам нужны три элемента:

1. **Выделенный маршрут 404**: Специальный маршрут для отображения интерфейса 404.
2. **Валидация на уровне маршрута**: Проверяет префиксы локали и отвечает 404 на неизвестные
3. **Универсальный маршрут (Catch-all)**: Перехватывает любые несовпадающие пути внутри сегмента локали.

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/solid-router";

// Создает выделенный маршрут /[locale]/404
// Используется как прямой маршрут и импортируется как компонент в другие файлы
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Экспортируется отдельно, чтобы `route.tsx` мог использовать его как `notFoundComponent`
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/solid-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad выполняется перед рендерингом маршрута (на сервере и на клиенте)
  // Это идеальное место для валидации префикса локали
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Не объявленная локаль (`/xx`, `/concept`): ответить 404 на месте, без перенаправления
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent вызывается, когда дочерний маршрут не существует
  // напр., /en/non-existent-page вызывает это внутри макета /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/solid-router";

// Маршрут $ (splat/catch-all) совпадает с любым путем, который не подошел под другие маршруты
// напр., /en/some/deeply/nested/invalid/path
// Это гарантирует, что ВСЕ несовпадающие пути внутри локали покажут страницу 404
// Без этого глубокие несовпадающие пути могли бы показать пустую страницу или ошибку
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` рендерит `notFoundComponent` layout-а и отправляет статус 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Извлечение контента из ваших компонентов" isOptional={true}>

Если у вас есть существующая кодовая база, преобразование тысяч файлов может занять много времени.

`intlayer extract` извлекает его из компонентов и создаёт файл `.content` рядом с каждым из них. Компилятор делает то же самое при каждой сборке.

- [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [экстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

Параметры находятся в разделе `compiler` файла `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Остальная часть конфига
  compiler: {
    /**
     * Указывает, должен ли компилятор быть включен.
     */
    enabled: true,

    /**
     * Указывает, должны ли компоненты сохраняться после трансформации.
     *
     * - Если `true`, компилятор перезапишет файл компонента на диске. Таким образом, трансформация станет постоянной, и компилятор пропустит ее при следующем запуске. Таким образом, компилятор может трансформировать приложение, а затем его можно удалить.
     *
     * - Если `false`, компилятор будет внедрять вызов функции `useIntlayer()` в код только в выходных файлах сборки, оставляя основную базу кода нетронутой. Трансформация будет выполняться только в памяти.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Команда extract'>

Запустите экстрактор для трансформации ваших компонентов и извлечения контента:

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
 <Tab value='Babel-компилятор'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Начиная с версии 9, `intlayerCompiler` включен в плагин `intlayer`. Поэтому вам не нужно добавлять его вручную.

 </Tab>
 <Tab value='intlayer < 9'>

Обновите ваш `vite.config.ts`, включив плагин `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { intlayer, intlayerCompiler } from "vite-intlayer";
import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
  plugins: [
    devtools(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solidPlugin({ ssr: true }),
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Соберите приложение, чтобы преобразовать ваши компоненты и извлечь контент

```bash packageManager="npm"
npm run build # Или npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Или pnpm run dev
```

```bash packageManager="yarn"
yarn build # Или yarn dev
```

```bash packageManager="bun"
bun run build # Или bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Генерация карты сайта (Sitemap)" isOptional={true}>

Intlayer поставляется со встроенным генератором карты сайта, который поможет вам легко создать карту сайта для вашего приложения. Он учитывает локализованные маршруты и добавляет необходимые метаданные для поисковых систем.

> Создаваемая Intlayer карта сайта поддерживает пространство имен `xhtml:link` (Hreflang XML Extensions). В отличие от стандартных генераторов карт сайта, которые просто перечисляют прямые URL-адреса, Intlayer автоматически создает необходимые двусторонние связи между всеми языковыми версиями страницы (например, `/about`, `/fr/about` и `/es/about`). Это гарантирует, что поисковые системы будут правильно индексировать и показывать нужную языковую версию соответствующей аудитории.

Чтобы использовать его, вам сначала нужно настроить ваш файл `vite.config.ts`, чтобы включить предварительный рендеринг (pre-rendering) для ваших локализованных маршрутов и отключить генерацию карты сайта по умолчанию в TanStack Start.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... другие импорты

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... другие плагины
    tanstackStart({
      // ... другие настройки
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Затем создайте маршрут `src/routes/sitemap[.]xml.ts`, который использует функцию `generateSitemap`:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/solid-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="Настройка TypeScript">

Intlayer использует расширение модулей (module augmentation), чтобы задействовать преимущества TypeScript и сделать вашу кодовую базу более надежной.

Убедитесь, что ваша конфигурация TypeScript включает автогенерируемые типы:

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    jsx: "preserve",
    jsxImportSource: "@solidjs/web", // Solid 1: solid-js
  },
  // ... ваши существующие настройки
  include: [
    // ... ваши существующие пути
    ".intlayer/**/*.ts", // Включение автоматически генерируемых типов
  ],
}
```

</Step>

</Steps>

### Конфигурация Git

Папка `.intlayer` генерируется из файлов контента, поэтому не добавляйте её в Git.

`intlayer init` делает это за вас:

```plaintext fileName=".gitignore"
# Игнорировать файлы, генерируемые Intlayer
.intlayer
```

## Расширение VS Code

Для улучшения процесса разработки с Intlayer вы можете установить официальное **расширение Intlayer для VS Code**.

- [Установить из VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 на useIntlayer в Home.tsx открывает файл контента home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Это расширение предоставляет:

- **Автодополнение** для ключей перевода.
- **Обнаружение ошибок в реальном времени** для отсутствующих переводов.
- **Встроенная предварительный просмотр** переведенного контента.
- **Быстрые действия** для легкого создания и обновления переводов.

Для получения дополнительной информации о том, как использовать расширение, обратитесь к [документации расширения Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md).

- [документации расширения Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

## Что дальше?

Переводчики могут редактировать текст прямо в работающем приложении или вне кода, в Intlayer Studio:

![Визуальный редактор: выбранный в приложении текст и его значения на английском, французском и испанском в боковой панели](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

## Ссылки на документацию

- [Документация Intlayer](https://intlayer.org)
- [Документация Tanstack Start](https://tanstack.com/start/latest)
- [Хук useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useIntlayer.md)
- [Хук useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useLocale.md)
- [Декларация контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)
- [Конфигурация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Поддерживает ли Intlayer Solid 2?">

Да. `solid-intlayer` работает с Solid 1.9 и Solid 2 из одного пакета, с тем же API (`IntlayerProvider`, `useIntlayer`, `useLocale` и т. д.). Он определяет установленную версию `solid-js` во время выполнения и использует соответствующие примитивы, например `<Suspense>` в Solid 1 и `<Loading>` в Solid 2 для динамических словарей. Версию Solid определяет ваш фреймворк, а Intlayer под неё подстраивается. Полная настройка на Solid 2 доступна в [примере Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app).

- [пример Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="Какие существуют решения для интернационализации приложения TanStack Start и Solid?">

TanStack Start не поставляется со слоем i18n, а варианты в экосистеме Solid скудны:

- **`@solid-primitives/i18n`**: плоский словарь, который вы собираете и подключаете к маршрутизатору сами.
- **`i18next`** с обёрткой для Solid: зрелые каталоги, но без интеграции с маршрутизатором TanStack, функцией `head` или этапом пре-рендеринга.
- **`Paraglide`**: компилируемые сообщения, сосредоточен только на слое сообщений.
- **`Intlayer`**: контент рядом с каждым компонентом или [централизованно](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md), компиляция при сборке, типизированные ключи, локализованный роутинг, sitemap, AI-перевод, визуальный редактор и Intlayer Studio.

См. [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md) и [бенчмарк i18n для TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md).

- [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md)
- [бенчмарк i18n для TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)

</Question>
<Question title="Насколько i18n увеличивает размер бандла моего TanStack Start?">

Страница не скачивает текст, который не показывает: компилятор заменяет вызовы `useIntlayer` на записи, которые использует компонент, а [динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md) разделяют их по языкам. Это намного меньше, чем при настройке на основе пространств имён: разметка серверного рендеринга получает контент на сервере, а неиспользуемые ключи и языки отбрасываются. В статических конфигурациях [бенчмарка Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/solid.md) бандл страницы в среднем весит ~35,4 КБ с Intlayer против ~91,8 КБ с Tolgee. См. [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md) и [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md).

- [динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)

</Question>
<Question title="Могу ли я мигрировать с `@solid-primitives/i18n` или `i18next`, не переписывая свои компоненты?">

В значительной степени. Следуйте [руководству по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md), чтобы перенести контент. Вы также можете мигрировать постепенно: [плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) сохраняет ваши существующие каталоги JSON как источник истины и генерирует из них словари Intlayer, поэтому оба слоя остаются синхронизированными, пока вы переносите компоненты по одному.

- [руководству по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)
- [плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)

</Question>
<Question title="Могу ли я сохранить свои существующие файлы переводов JSON?">

Да. [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) сохраняет ваши файлы `/messages/{locale}/{namespace}.json` как источник истины и генерирует из них словари Intlayer, в обоих направлениях. [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md) делает то же самое для каталогов gettext, а [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md) позволяют разделить контент по языкам вместо группировки локалей в одном файле.

- [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)
- [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md)
- [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)

</Question>
<Question title="Должен ли я переносить свой контент ключ за ключом?">

Нет. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md) извлекает текст из ваших компонентов и создаёт файл `.content` рядом с каждым. Вы проверяете diff, а не копируете строки в каталог по одной. Это разобрано в шаге 16 этого руководства.

[Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) делает то же самое при каждой сборке. Он сканирует исходники JSX, TSX, Vue и Svelte при каждом изменении, генерирует словари и синхронизирует их через hot module replacement, так что ключи не нужно поддерживать вручную.

- [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)

Оба используют статический анализ: текст, который существует только во время выполнения (коды ошибок API, поля CMS), всё равно нужно объявлять. В большой кодовой базе компилятору также нужно несколько аннотаций, чтобы отличать видимый текст от логики вроде `className="active"`. С [командой extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md) вы проверяете результат сами.

- [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

</Question>
<Question title="Какие инструменты для редактора и ИИ-агентов доступны?">

Пять компонентов, все опциональные:

- **[Расширение для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)**: переход от ключа `useIntlayer` к файлу контента, который его объявляет, извлечение контента из компонента и запуск build, fill, test, push и pull из палитры команд или отдельной вкладки Intlayer.
- **[LSP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**: та же осведомлённость в любом редакторе, который говорит на LSP, с переходом к определению, поиском всех ссылок, предпросмотром переведённого значения при наведении, автодополнением ключей и полей и предупреждением, когда ключ нигде не объявлен. Он также разрешает вызовы `i18next`, `react-i18next`, `next-intl` и `use-intl`, что помогает при миграции.
- **[MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)**: предоставляет документацию и CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code и ChatGPT, чтобы ассистент отвечал по актуальной документации, а не гадал, и мог сам запускать команды вроде `intlayer fill`.
- **[Навыки агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**: сфокусированные навыки, такие как `intlayer-config`, `intlayer-cli` и `intlayer-content`, плюс по одному на фреймворк, которые обучают агента вашей настройке маршрутизации и типам узлов контента.
- **[Плагин ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/eslint.md)**: `no-raw-text` помечает жёстко закодированные строки, с дополнительными правилами для статических ключей словаря и неиспользуемого контента.

</Question>
<Question title="Поддерживает ли Intlayer серверный рендеринг и пре-рендеринг здесь?">

Да. Контент разрешается во время SSR, а шаг 17 охватывает конфигурацию пре-рендеринга, которая выдаёт один статический документ на каждый локализованный маршрут, плюс локализованную карту сайта, сгенерированную из той же таблицы маршрутов.

</Question>
<Question title="Приводит ли смена локали к повторному рендерингу всего моего приложения?">

Нет. Контент подкреплён сигналами Solid, поэтому переключение языка обновляет только те узлы DOM, которые читают изменённые значения.

</Question>
<Question title="Как добавить теги hreflang и локализованную карту сайта?">

Используйте встроенную функцию `generateSitemap` в маршруте `src/routes/sitemap[.]xml.ts`. Она выдаёт пространство имён `xhtml:link`, поэтому каждая языковая версия страницы двунаправленно ссылается на остальные. Локализованные метаданные `head` рассматриваются в шаге 13.

</Question>
<Question title="Как обрабатывать страницы 404 на локализованных маршрутах?">

Шаг 15 охватывает это. `validatePrefix` сообщает, является ли сегмент локали в URL объявленной локалью, поэтому `/xx/about` возвращает настоящий 404 вместо того, чтобы индексироваться как дублирующая страница.

</Question>
<Question title="Должен ли я помещать локаль в URL?">

Нет. `routing.mode` принимает `"prefix-no-default"` (по умолчанию), `"prefix-all"`, `"no-prefix"` и `"search-params"`, а `routing.domains` сопоставляет каждую локаль с её собственным доменом. См. [справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Question>
<Question title="Как создать переключатель локали, который сохраняет текущий маршрут?">

Шаг 10 показывает компонент. `useLocale` предоставляет активную локаль, доступные локали и сеттер, который сохраняет выбор, а `LocalizedLink` с пропом `locale` ведёт на текущий путь на целевом языке, поэтому пользователь остаётся на той же странице.

</Question>
<Question title="Как автоматически перевести приложение с помощью ИИ?">

Запустите `npx intlayer fill`. Она заполняет недостающие переводы с помощью выбранной вами LLM, используя ваш собственный провайдер и API-ключ, а `--git-diff` ограничивает запуск контентом, изменённым в ветке. См. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md) и [интеграцию CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md).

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

Через [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md), который работает на вашей собственной инфраструктуре и позволяет любому редактировать текст на месте в работающем приложении, или [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md), которая выносит контент вовне, чтобы он мог меняться без развёртывания.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Question>
<Question title="Каковы затраты ресурсов на визуальный редактор? Не является ли он избыточным, если он мне не нужен?">

[Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) имеет **нулевую стоимость** для вашего приложения, если он не настроен. Дополнительная логика загружается только в том случае, если она явно включена и необходима.

- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)

Даже если он включен, влияние крайне незначительно (+5 кБ, загружается динамически только при активации), поскольку основная логика обрабатывается серверным редактором на [studio.intlayer.org](https://studio.intlayer.org) или через пакет `intlayer-editor`. Если вам нужно простое решение для перевода без визуального редактирования, Intlayer не создает никаких накладных расходов для вашего приложения.

</Question>
<Question title="Является ли Intlayer бесплатным и с открытым исходным кодом?">

Да, по лицензии Apache 2.0, включая коммерческое использование. Размещённая Studio - это необязательный платный сервис, который также можно [разместить самостоятельно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md).

- [разместить самостоятельно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

</Question>

</FAQ>
