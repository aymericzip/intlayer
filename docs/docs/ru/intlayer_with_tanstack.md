---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Полное руководство по переводу вашего приложения"
description: "Настройка Intlayer в TanStack Start: параметр локали в маршрутах, совместимый с SSR переведённый контент, локализованные head-метаданные, hreflang и sitemap."
keywords:
  - Интернационализация
  - Документация
  - Intlayer
  - Tanstack Start
  - React
  - i18n
  - TypeScript
  - Маршрутизация по локали
  - Sitemap
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Настоящий статус 404 для неизвестных префиксов и путей. Правила контента вместо `contentDir` и `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Чтение метаданных через `await getIntlayer`, заменяющий устаревший `getIntlayerAsync`. Использование `localize` для локализованных ссылок и навигации"
  - version: 9.8.2
    date: 2026-11-17
    changes: "Сохранение относительных путей и редьюсеров params в LocalizedLink, игнорирование кликов с клавишами-модификаторами в переключателе языка"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Сравнение статического, динамического и кэшированного динамического разрешения словарей метаданных в функциях head маршрутов"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Обновление использования API useIntlayer в Solid для прямого доступа к свойствам"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Добавить команду init"
  - version: 7.4.0
    date: 2025-12-11
    changes: "Внедрена validatePrefix и добавлен шаг 14: Обработка страниц 404 с локализованными маршрутами."
  - version: 7.3.9
    date: 2025-12-05
    changes: "Добавлен шаг 13: Получение текущей локали в ваших server actions (опционально)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "Добавить шаг 13: Адаптация Nitro"
  - version: 7.1.0
    date: 2025-11-17
    changes: "Исправлено значение префикса по умолчанию путем добавления функции getPrefix useLocalizedNavigate, LocaleSwitcher и LocalizedLink."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Обновление документации"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Добавлено для Tanstack Start"
author: aymericzip
---

# Переведите ваш Tanstack Start с Intlayer

## Содержание

<TOC/>

Добавьте Intlayer в приложение на TanStack Start: отдельный URL для каждого языка (`/about`, `/fr/about`), переведённые страницы и метаданные, переключатель языка и локализованный sitemap.

## Почему Intlayer лучше альтернатив?

Чем Intlayer отличается от `react-i18next`, `use-intl` и `paraglide`:

<AccordionGroup>
<Accordion header="Полное покрытие TanStack Start">

Локализованный роутинг, cookie локали, переведённые метаданные, sitemap и загрузка контента по языкам работают с TanStack Start, включая серверный рендеринг и пре-рендеринг.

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

Измерено на TanStack Start ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)). Сравнение по функциям: [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md).

## Пошаговое руководство по настройке Intlayer в приложении Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Видео" value="video">

<iframe title="Лучшее решение i18n для Tanstack Start? Откройте для себя Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Как интернационализировать ваше приложение с помощью Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

См. [Шаблон приложения](https://github.com/aymericzip/intlayer-tanstack-start-template) на GitHub.

Начните с существующего приложения TanStack Start или создайте его по [руководству по быстрому старту TanStack Start](https://tanstack.com/start/latest/docs/framework/react/quick-start).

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
- оборачивает корневой документ в `IntlayerProvider`, перенося маршруты в `{-$locale}`, если локаль входит в URL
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

### Архитектура

Локализованные маршруты лежат под сегментом `{-$locale}`, поэтому у каждого языка свой URL:

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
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

> В этом же файле задаются режим маршрутизации, переведённые URL, имя cookie и остальные параметры:

- [документации по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Step>
<Step number={4} title="Интеграция Intlayer в вашу конфигурацию Vite">

Добавьте плагин `intlayer()`:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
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
    viteReact(),
  ],
});

export default config;
```

> Он компилирует файлы контента и следит за ними во время разработки.

</Step>
<Step number={5} title="Создайте корневой макет">

`useParams` читает локаль из URL: она задаёт `lang` и `dir` у `<html>` и передаётся в `IntlayerProvider`:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Создайте макет локали">

Создайте макет, который обрабатывает префикс локали и выполняет валидацию.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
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

> Здесь `{-$locale}`, это динамический параметр маршрута, который заменяется текущей локалью. Эта нотация делает слот необязательным, позволяя ему работать с такими режимами маршрутизации, как `'prefix-no-default'` и т. д.

> Имейте в виду, что этот слот может вызвать проблемы, если вы используете несколько динамических сегментов в одном маршруте (например, `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Для режима `'prefix-all'` вы можете предпочесть переключить слот на `$locale`.
> Для режимов `'no-prefix'` или `'search-params'` вы можете полностью удалить слот.

</Step>
<Step number={7} title="Объявите ваш контент">

Создавайте и управляйте объявлениями контента для хранения переводов:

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

> Для получения дополнительной информации обратитесь к [документации по объявлениям контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md).

- [документации по объявлениям контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)

</Step>
<Step number={8} title="Создание компонентов и хуков с поддержкой локализации">

Выберите один из трёх подходов: небольшой компонент (самый лёгкий), `localize()` (сохраняет типы роутера) или опция `navigation` плагина (без изменения импортов, для существующих приложений).

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

Компонент, который добавляет сегмент `{-$locale}` и задаёт параметр `locale`:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

В коде локализуйте адрес назначения так же. С хуком ниже `navigate({ to: "/about" })` ведёт на `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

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
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Оберните `Link` и `navigate` из TanStack Router в `localize`, чтобы они вели на страницы текущей локали:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` сохраняет типы TanStack, а `prefix` позволяет `to` принимать ваши маршруты с сегментом `{-$locale}` или без него: подсказываются и `to="/about"`, и `to="/{-$locale}/about"`, а неизвестный маршрут даёт ошибку типов. Intlayer добавляет префикс и задаёт параметр `locale`: `/fr/about` на французском, `/about` в локали по умолчанию.

- Передайте `locale`, чтобы сослаться на другую локаль: `<LocalizedLink to="/about" locale="es" />` ведёт на `/es/about`, а `navigate({ to: "/about", locale: "es" })` переходит туда.
- Путь, вычисляемый во время выполнения, например `to={pathWithoutLocale}` в переключателе языка, принимается и локализуется.
- `prefix` задаёт сегмент, содержащий локаль в ваших маршрутах: `"$locale"` для обязательного сегмента (режим `prefix-all`). В режимах `no-prefix` и `search-params` он игнорируется: пути не меняются, а `search-params` добавляет `?locale=`.
- С `prefix` параметры `params` и `search` не проверяются относительно назначения. Чтобы сохранить проверки TanStack, используйте `localize(Link)` без `prefix` и пишите шаблон маршрута: `to="/{-$locale}/about"`.
- Относительные назначения (`.`, `..`), другие сайты и файлы остаются без изменений.

> `localize` работает с любым компонентом или хуком роутера (`Link` и `NavLink` из React Router, `Link` и `useRouter` из Next.js...) и есть в каждом пакете фреймворка Intlayer. Чтобы локализовать иначе, передайте mapper: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Плагин" value="plugin">

Опция `navigation` локализует `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) во время сборки, только в вашем коде: импорты не меняются, а `<Link to="/{-$locale}/about">` ведёт на `/fr/about`.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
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

> Используйте **`useIntlayer`** по умолчанию: это рекомендуемый способ читать контент внутри компонентов, и компилятор разрешает его в отрисовываемую локаль. Обращайтесь к `getIntlayer` только вне дерева React: в `head` маршрутов, загрузчиках и серверных функциях.

Получайте доступ к вашим словарям контента по всему приложению:

#### Локализованная домашняя страница

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> Если вы хотите использовать ваш контент в атрибуте `string`, таком как `alt`, `title`, `href`, `aria-label` и т. д., вы можете использовать значение функции, например:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Чтобы узнать больше о хуке `useIntlayer`, обратитесь к [документации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md).

- [Документация по хуку useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Создание компонента переключателя локали">

Создайте компонент, позволяющий пользователям изменять языки:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Локаль - например FR */}
              {localeEl}
            </span>
            <span>
              {/* Язык в текущей локали - например Francés с текущей локалью установленной в Locales.SPANISH */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Язык в его собственной локали - например Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Язык на английском - например French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> Чтобы узнать больше о хуке `useLocale`, обратитесь к [документации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md).

- [Документация по хуку useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Управление атрибутами HTML">

Как в шаге 5, корневой компонент читает локаль из URL и задаёт `lang` и `dir` у `<html>`, на сервере и на клиенте:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Добавить middleware">

Начиная с v9, плагин `intlayer()` включает прокси. Для URL без локали он читает cookie локали, затем языки браузера и перенаправляет на нужный язык. Используйте `ignore`, чтобы не затрагивать маршруты API.

> Обратите внимание, что для использования `intlayerProxy` в production вам необходимо переместить пакет `vite-intlayer` из `devDependencies` в `dependencies`.

> Чтобы отключить его, установите `routing.enableProxy` в `false` в `intlayer.config.ts`.

- [примечания к выпуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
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
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="Интернационализация ваших метаданных">

<Tabs>

<Tab label="Статическое разрешение" value="static">

`getIntlayer` разрешает синхронно против **объединённого** словаря, того, который содержит каждую объявленную локаль. `head` остаётся синхронным и ничего не ожидается, но весь многоязычный словарь вытягивается в chunk маршрута, отправляемый в браузер.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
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
    const path = "/"; // Путь для этого маршрута

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Канонический link: Указывает на текущую локализованную страницу
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Расскажите Google обо всех локализованных версиях
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Для пользователей на несоответствующих языках
        // Определите локаль по умолчанию (обычно ваш основной язык)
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

Лучше всего для небольших словарей метаданных, нескольких локалей или при прототипировании.

</Tab>

<Tab label="Динамическое разрешение" value="dynamic">

С `await` функция `getIntlayer` (**v9.11+**) загружает только чанк нужной локали, если у словаря `importMode` равен `dynamic` или `fetch`.

Получите словарь в `loader` маршрута и прочитайте его из `loaderData` в `head`. С `staleTime: Infinity` роутер получает его один раз и затем отдаёт из своего кэша.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Разрешено параллельно с другими совпадающими маршрутами, вне критического пути head
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // Словарь никогда не меняется для данной локали: разрешите chunk один раз
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // Путь для этого маршрута

    return {
      links: [
        // Канонический link: Указывает на текущую локализованную страницу
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Расскажите Google обо всех локализованных версиях
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Для пользователей на несоответствующих языках
        // Определите локаль по умолчанию (обычно ваш основной язык)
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

> `head` может быть вызван до того, как loader завершится, поэтому `loaderData` типизируется как возможно `undefined`. Сохраните опциональную цепочку или верните резервное название.

Цена этого подхода в удобстве разработки: контент передаётся из loader в `head` через `loaderData`.

> Почему не вызывать `await getIntlayer` прямо в `head`? `head` выполняется при каждом совпадении маршрута: это вызвало бы лишние запросы и задержало рендеринг документа, что ухудшает **LCP**.

</Tab>

</Tabs>

#### Какое разрешение выбрать?

|                      | Статическое разрешение        | Динамическое разрешение                  |
| -------------------- | ----------------------------- | ---------------------------------------- |
| API                  | `getIntlayer`                 | `await getIntlayer` in `loader` (v9.11+) |
| Сигнатура `head`     | синхронная                    | синхронная, считывает `loaderData`       |
| Передаваемые локали  | каждая объявленная локаль     | только запрошенная локаль                |
| Клиентские переходы  | ничего не требуется разрешать | обслуживается из кэша маршрутизатора     |
| Опыт разработки (DX) | простейший                    | контент передается через `loaderData`    |

</Step>
<Step number={14} title="Получите языковой стандарт в ваших серверных действиях">

В серверных функциях и API-эндпоинтах `getLocale` из `intlayer` определяет локаль запроса.

Вот пример использования серверных функций TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Получите cookie из запроса (по умолчанию: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Получите заголовок из запроса (по умолчанию: 'x-intlayer-locale')
    // Резервный вариант с использованием переговоров Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Получите некоторое содержимое, используя getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Управление страницами &quot;не найдено&quot;">

Префикс локали меняет то, как TanStack Router вызывает страницу «не найдено».

#### Понимание обработки 404 в TanStack Router с префиксами локали

Локализованным маршрутам нужны три элемента:

1. **Выделенный маршрут 404**: Специфический маршрут для отображения интерфейса 404
2. **Проверка на уровне маршрута**: Проверяет префиксы локали и отвечает 404 на неизвестные
3. **Маршрут catch-all**: Перехватывает все несовпадающие пути в сегменте локали

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// Это создает выделенный маршрут /[locale]/404
// Он используется как прямой маршрут и импортируется как компонент в других файлах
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
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad выполняется до рендеринга маршрута (как на сервере, так и на клиенте)
  // Это идеальное место для проверки префикса локали
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Не объявленная локаль (`/xx`, `/concept`): ответить 404 на месте, без перенаправления
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent вызывается, когда дочерний маршрут не существует
  // например, /en/несуществующая-страница запускает это в макете /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// Маршрут $ (splat/catch-all) соответствует любому пути, который не соответствует другим маршрутам
// например, /en/какой-то/глубоко/вложенный/недействительный/путь
// Это гарантирует, что ВСЕ несоответствующие пути в локали показывают страницу 404
// Без этого несоответствующие глубокие пути могут показать пустую страницу или ошибку
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` рендерит `notFoundComponent` layout-а и отправляет статус 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Извлечение содержимого ваших компонентов" isOptional={true}> isOptional={true}>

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
 <Tab value="Команда извлечения">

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
 <Tab value="Компилятор Babel">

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
<Step number={17} title="Генерация карты сайта (Sitemap)" isOptional={true}>

Функция `generateSitemap` от Intlayer строит sitemap, охватывающий ваши локализованные маршруты.

> Она добавляет записи `xhtml:link` (hreflang), которые связывают все языковые версии страницы (`/about`, `/fr/about`, `/es/about`), чтобы поисковики показывали нужную.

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
import { createFileRoute } from "@tanstack/react-router";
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

Подключите сгенерированные типы, чтобы получить автодополнение и ошибки типов для контента.

`intlayer init` делает это за вас:

```json5 fileName="tsconfig.json"
{
  // ... ваши существующие настройки
  include: [
    // ... ваши существующие включения
    ".intlayer/**/*.ts", // Включить автоматически сгенерированные типы
  ],
}
```

</Step>

</Steps>

### Конфигурация Git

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

- **Автодополнение** для ключей переводов.
- **Обнаружение ошибок в реальном времени** для отсутствующих переводов.
- **Встроенные предпросмотры** переведённого контента.
- **Быстрые действия** для удобного создания и обновления переводов.

Для получения дополнительной информации об использовании расширения см. [документацию расширения Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md).

- [документацию расширения Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)

## Дальше

Переводчики могут редактировать текст прямо в работающем приложении или вне кода, в Intlayer Studio:

![Визуальный редактор: выбранный в приложении текст и его значения на английском, французском и испанском в боковой панели](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

## Ссылки на документацию

- [Документация Intlayer](https://intlayer.org)
- [Документация Tanstack Start](https://tanstack.com/start/latest)
- [хук useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md)
- [хук useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md)
- [Объявление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)
- [Конфигурация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Какие существуют решения для интернационализации приложения TanStack Start?">

TanStack Start не поставляется с собственным слоем i18n, поэтому выбор - это библиотека:

- **`i18next` / `react-i18next`** и **`react-intl`**: независимые от фреймворка каталоги сообщений, вручную подключённые к маршрутизатору.
- **`Lingui`**: сообщения ICU с этапом компиляции.
- **`Intlayer`**: контент рядом с каждым компонентом или [централизованно](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/per-component_vs_centralized_i18n.md), компиляция при сборке, типизированные ключи, локализованный роутинг, sitemap, AI-перевод, визуальный редактор и Intlayer Studio.

В TanStack Start разница в роутинге и серверном рендеринге: Intlayer встраивается в файловый роутер, `head` и пре-рендеринг. См. [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md) и [бенчмарк i18n для TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md).

- [почему Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/interest_of_intlayer.md)
- [бенчмарк i18n для TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)

</Question>
<Question title="Насколько i18n увеличивает размер бандла моего TanStack Start?">

Страница не скачивает текст, который не показывает: компилятор заменяет вызовы `useIntlayer` на записи, которые использует компонент, а [динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md) разделяют их по языкам. Intlayer уменьшает размер бандла и страниц до 50%. См. [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md) и [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md).

- [динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)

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

Оба используют статический анализ: текст, который существует только во время выполнения (коды ошибок API, поля CMS), всё равно нужно объявлять. В большой кодовой базе компилятору также нужно несколько аннотаций, чтобы отличать видимый текст от логики вроде `className="active"`. С [командой extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md) вы проверяете результат сами.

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
<Question title="Поддерживает ли Intlayer серверный рендеринг и пре-рендеринг в TanStack Start?">

Да. Контент подставляется во время SSR, а шаг 17 пре-рендерит по статическому документу на каждый локализованный маршрут вместе с локализованным sitemap.

</Question>
<Question title="Как добавить теги hreflang и локализованную карту сайта?">

Функция `generateSitemap` в маршруте `src/routes/sitemap[.]xml.ts` добавляет записи `xhtml:link`, связывающие языковые версии каждой страницы (шаг 17). О метаданных `head` см. шаг 13.

</Question>
<Question title="Должен ли я помещать локаль в URL?">

Нет. `routing.mode` принимает `"prefix-no-default"` (по умолчанию: `/about` и `/fr/about`), `"prefix-all"`, `"no-prefix"` и `"search-params"`. У каждого языка может быть и [свой домен](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/custom_domains.md). В любом случае `getMultilingualUrls` строит ссылки `hreflang`. См. [конфигурацию](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Question>
<Question title="Как создать переключатель локали, который сохраняет текущий маршрут?">

`useLocale` возвращает текущую локаль, доступные локали и `setLocale`, который сохраняет выбор. `LocalizedLink` с пропом `locale` ведёт на текущую страницу на этом языке (шаг 10).

</Question>
<Question title="Как обрабатывать страницы 404 на локализованных маршрутах?">

Это описано в шаге 15. `validatePrefix` показывает, является ли сегмент локали объявленной локалью, поэтому `/xx/about` возвращает настоящий 404. Без этого неизвестный префикс обрабатывается как обычный, и поисковики индексируют дубликат.

</Question>
<Question title="Как автоматически перевести приложение TanStack Start с помощью ИИ?">

Запустите [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md). Команда переводит недостающий контент через вашего ИИ-провайдера и ваш API-ключ. В [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md) добавьте `--git-diff`, чтобы переводить только то, что изменилось в ветке.

- [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md)
- [интеграцию CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md)

</Question>
<Question title="Поддерживает ли Intlayer множественное число, род и форматированный текст?">

Да. Объявления контента поддерживают [формы множественного числа](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md), [контент на основе рода](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/gender.md), условия, [вставки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md) и [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md) для длинного текста, с [форматтерами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/formatters.md) для чисел, дат и валют.

- [формы множественного числа](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md)
- [контент на основе рода](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/gender.md)
- [вставки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)
- [форматтерами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/formatters.md)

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
