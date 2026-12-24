---
createdAt: 2025-03-25
updatedAt: 2026-12-23
priority: 9
title: "i18n у TanStack Start + Solid (1 & 2): повний посібник"
description: "Налаштування Intlayer у TanStack Start із Solid: параметр локалі в маршрутах, реактивний перекладений контент, локалізовані head-метадані та hreflang."
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Tanstack Start
  - Solid
  - i18n
  - TypeScript
  - Маршрутизація мов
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
    changes: "Справжній статус 404 для невідомих префіксів і шляхів. Правила контенту замість `contentDir` і `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Читання метаданих через `await getIntlayer`, що замінює застарілий `getIntlayerAsync`. Використання `localize` для локалізованих посилань і навігації"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Додано вкладки Solid 2 / Solid 1 до прикладів коду"
  - version: 9.8.2
    date: 2026-11-18
    changes: "Опис підтримки Solid 1 і Solid 2. Збереження відносних шляхів і редюсерів params у LocalizedLink, ігнорування кліків із клавішами-модифікаторами в перемикачі мови"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Порівняння статичного, динамічного та кешованого динамічного розвʼязання словників метаданих у функціях head маршрутів"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 8.5.1
    date: 2026-03-25
    changes: "Додано для Tanstack Start Solid.js"
author: aymericzip
---

# Перекладіть свій вебсайт Tanstack Start + Solid.js за допомогою Intlayer

## Зміст

<TOC/>

Додайте Intlayer у застосунок на TanStack Start + Solid.js: окремий URL для кожної мови (`/about`, `/fr/about`), перекладені сторінки та метадані, перемикач мови й локалізований sitemap. Контент типізований за допомогою TypeScript.

## Чому варто обрати Intlayer, а не альтернативи?

Чим Intlayer відрізняється від `react-i18next` та `i18next`:

<AccordionGroup>
<Accordion header="Повна підтримка TanStack Start">

Intlayer оптимізовано для ідеальної роботи з TanStack Start і Solid, пропонуючи **багатомовну маршрутизацію**, **карту сайту** та всі функції, необхідні для масштабування інтернаціоналізації (i18n).

</Accordion>
<Accordion header="Розмір бандлу">

Сторінка завантажує лише контент, який використовують її компоненти, а не цілий файл JSON. Це зменшує розмір бандла та сторінок. У [бенчмарку Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/solid.md) `solid-i18next` приблизно в 3,5 раза важчий за `solid-intlayer`, а `@tolgee/web` приблизно в 3,0 раза.

</Accordion>
<Accordion header="Підтримуваність">

Організація вмісту за окремими областями (scoping) **полегшує технічне обслуговування** великомасштабних програм. Ви можете скопіювати або видалити окрему папку функцій без розумового навантаження перегляду всієї кодової бази вмісту. Крім того, Intlayer **повністю типізований (fully typed)**, щоб забезпечити точність вашого вмісту.

</Accordion>
<Accordion header="Агент AI">

Спільне розміщення вмісту **зменшує контекст, необхідний** для великих мовних моделей (LLM). Intlayer також постачається з набором інструментів, наприклад **CLI** для перевірки відсутніх перекладів,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** і **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**, щоб зробити роботу розробника (DX) ще зручнішою для агентів ШІ.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація">

`intlayer fill` перекладає відсутній контент, зокрема в CI/CD, за допомогою обраної вами LLM: ви платите лише своєму провайдеру ШІ. Компілятор витягує текст із компонентів, а Intlayer Studio перекладає у фоні:

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення великих файлів JSON до компонентів може призвести до проблем з продуктивністю та реакцією. Intlayer оптимізує завантаження вмісту під час збірки (build time).

</Accordion>
<Accordion header="Співпраця з не-розробниками">

Більше ніж просто рішення i18n, Intlayer пропонує **власний [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)** і **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)**, щоб допомогти вам керувати своїм багатомовним вмістом у **реальному часі**, спрощуючи співпрацю з перекладачами, копірайтерами та іншими членами команди. Контент можна зберігати локально та/або віддалено.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Покроковий посібник із налаштування Intlayer у додатку Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Відео" value="video">

<iframe title="Найкраще рішення i18n для Tanstack Start? Відкрийте для себе Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-solid-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо CodeSandbox - Як інтернаціоналізувати свій додаток за допомогою Intlayer"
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

Перегляньте [Шаблон додатка](https://github.com/aymericzip/intlayer-tanstack-start-solid-template) на GitHub.

Почніть з наявного застосунку TanStack Start або створіть його за [посібником зі швидкого старту TanStack Start](https://tanstack.com/start/latest/docs/framework/solid/quick-start). Для Solid 2 TanStack Start публікується під тегом `rc`: встановіть `@tanstack/solid-start@rc` і `@tanstack/solid-router@rc`.

<Steps>
<Step number={1} title="Швидке налаштування з `intlayer init`">

Запустіть команду `init` у корені вашого проєкту:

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

Вона визначає ваш фреймворк і пакетний менеджер, а потім:

- встановлює пакети Intlayer для вашого стеку
- створює файл конфігурації `intlayer.config.ts`
- додає типи Intlayer до `tsconfig.json` і `.intlayer` до `.gitignore`
- додає плагін `intlayer()` до `vite.config.ts` і не дає TanStack Router вважати файли `.content` маршрутами
- підключає плагіни Intlayer для лінтера та Prettier, якщо проєкт використовує ESLint, oxlint або Prettier

З прапорцем `--interactive` вона також питає, як локаль відображається у ваших URL і як ви оголошуєте контент, а потім пропонує додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли й додайте свої локалі до `intlayer.config.ts`, а потім переходьте до кроку 5.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть пакети за допомогою вашого пакетного менеджера:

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

  Основний пакет, який надає інструменти інтернаціоналізації для керування конфігурацією, перекладу, [декларування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md), транспіляції та [команд CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

- **solid-intlayer**
  Пакет, що інтегрує Intlayer у додаток Solid. Він надає контекстні провайдери та хуки для інтернаціоналізації Solid.

> `solid-intlayer` підтримує Solid 1.9 і Solid 2 в одному пакеті та з тим самим API. Він визначає встановлену версію `solid-js` під час виконання, а Vite-плагін Solid компілює його компоненти з runtime Solid вашого застосунку (через умову експорту `solid`). Нічого налаштовувати не потрібно.

- **vite-intlayer**
  Включає плагін Vite для інтеграції Intlayer з [бандлером Vite](https://vite.dev/guide/why.html#why-bundle-for-production), а також проміжне програмне забезпечення (middleware) для визначення бажаної локалі користувача, керування файлами cookie та обробки перенаправлення URL-адрес.

</Step>
<Step number={3} title="Конфігурація вашого проекту">

### Архітектура

У цій архітектурі всі локалізовані маршрути вкладені в сегмент маршруту `{-$locale}` у Solid. Цей підхід гарантує, що кожна мова має власну URL-адресу, забезпечуючи автоматичне додавання префікса локалі, валідацію та SEO-оптимізацію.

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

### Конфігурація

Оголосіть мови вашого застосунку:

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

> За допомогою цього файлу конфігурації можна налаштувати локалізовані URL-адреси, перенаправлення через middleware, назви файлів cookie, розташування та розширення ваших декларацій вмісту, вимкнути логи Intlayer у консолі тощо. Повний список доступних параметрів див. у [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={4} title="Інтеграція Intlayer у вашу конфігурацію Vite">

Додайте плагін intlayer у вашу конфігурацію:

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

> Плагін Vite `intlayer()` використовується для інтеграції Intlayer з Vite. Він забезпечує збірку файлів декларації вмісту та моніторить їх у режимі розробки. Він визначає змінні середовища Intlayer у додатку Vite. Крім того, він надає псевдоніми (aliases) для зменшення накладних витрат на продуктивність.

</Step>
<Step number={5} title="Створення кореневого макета">

`useParams` читає локаль з URL: вона задає `lang` і `dir` для `<html>` та передається в `IntlayerProvider`:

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

> У Solid 2 `<HeadContent />` також рендерить скрипт гідратації, а `<Loading>` замінює `<Suspense>`.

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
<Step number={6} title="Створення макета локалі">

Створіть макет, який обробляє префікс локалі та виконує валідацію. Цей макет гарантуватиме, що обробляються лише дійсні локалі.

> Цей крок є необов'язковим, якщо вам не потрібно валідувати префікс локалі на рівні маршруту.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/solid-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Не оголошена локаль (`/xx`, `/concept`): відповісти 404 на місці, без перенаправлення
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Тут `{-$locale}` - це динамічний параметр маршруту, який замінюється поточною локаллю. Така нотація робить слот необов'язковим, дозволяючи йому працювати з такими режимами маршрутизації, як `'prefix-no-default'` тощо.

> Майте на увазі, що цей слот може спричинити проблеми, якщо ви використовуєте кілька динамічних сегментів в одному маршруті (наприклад: `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Для режиму `'prefix-all'` ви можете віддати перевагу перемиканню слота на `$locale`.
> Для режиму `'no-prefix'` або `'search-params'` ви можете повністю видалити цей слот.

</Step>
<Step number={7} title="Декларування вмісту">

Створюйте декларації вмісту та керуйте ними для зберігання перекладів:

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

> Ваші декларації контенту можна визначати в будь-якому місці застосунку: читаються всі файли `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` проєкту. Щоб обмежити, де вони шукаються, використовуйте [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md).

> Докладнішу інформацію див. у [документації з декларування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md).

- [документації з декларування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

</Step>
<Step number={8} title="Використання компонентів та хуків з урахуванням локалі">

Оберіть один із трьох підходів: невеликий компонент (найлегший), `localize()` (зберігає типи роутера) або опція `navigation` плагіна (без зміни імпортів, для наявних застосунків).

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

Компонент, який додає сегмент `{-$locale}` і задає параметр `locale`:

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

У коді локалізуйте адресу призначення так само. З хуком нижче `navigate({ to: "/about" })` веде на `/fr/about`:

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

Оберніть `Link` і `navigate` з TanStack Router у `localize`, щоб вони вели на сторінки поточної локалі:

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

`localize` зберігає типи TanStack, а `prefix` дозволяє `to` приймати ваші маршрути із сегментом `{-$locale}` або без нього: підказуються і `to="/about"`, і `to="/{-$locale}/about"`, а невідомий маршрут дає помилку типів. Intlayer додає префікс і задає параметр `locale`: `/fr/about` французькою, `/about` у локалі за замовчуванням.

`useLocalizedNavigate` зберігає типи TanStack: пишіть маршрут із його сегментом, `navigate({ to: "/{-$locale}/about" })`, а Intlayer задасть параметр `locale`.

- Передайте `locale`, щоб послатися на іншу локаль: `<LocalizedLink to="/about" locale="es" />` веде на `/es/about`.
- Шлях, обчислений під час виконання, наприклад `to={pathWithoutLocale()}` у перемикачі мови, приймається й локалізується.
- `prefix` задає сегмент, що містить локаль у ваших маршрутах: `"$locale"` для обов'язкового сегмента (режим `prefix-all`). У режимах `no-prefix` і `search-params` він ігнорується: шляхи не змінюються, а `search-params` додає `?locale=`.
- З `prefix` параметри `params` і `search` не перевіряються щодо призначення. Щоб зберегти перевірки TanStack, використовуйте `localize(Link)` без `prefix` і пишіть шаблон маршруту: `to="/{-$locale}/about"`.
- Відносні призначення (`.`, `..`), інші сайти та файли залишаються без змін.

  </Tab>
  <Tab label="Плагін" value="plugin">

Опція `navigation` локалізує `Link`, `Navigate`, `useNavigate` (`@tanstack/solid-router`) під час збірки, лише у вашому коді: імпорти не змінюються, а `<Link to="/{-$locale}/about">` веде на `/fr/about`.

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

`prefix` задає сегмент, що містить локаль у ваших маршрутах: `{-$locale}` у цьому посібнику, `$locale` для обов'язкового сегмента (режим `prefix-all`). Під час запуску Intlayer попереджає, якщо ваші маршрути не відповідають йому або вашому `routing.mode`.

З плагіном посилання слідують поточній локалі. Для посилання на іншу мову, наприклад у перемикачі мови, використовуйте `localize()` і його проп `locale` (попередня вкладка).

  </Tab>
</Tabs>

#### Який підхід обрати?

|                    | Компонент                                    | `localize()`                                                            | Плагін                                       |
| ------------------ | -------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------- |
| Вага               | найлегший                                    | невеликий оверхед у runtime, трохи більший бандл                        | легкий runtime, підключається під час збірки |
| Типобезпека        | настільки сувора, наскільки суворі ваші типи | маршрути перевіряються, `params` і `search` з `prefix` не перевіряються | `{-$locale}` обов'язковий у кожному `to`     |
| Кастомізація       | повна, код у ваших руках                     | через mapper                                                            | лише опції пресету                           |
| Імпорти для заміни | кожен `Link` і `useNavigate`                 | кожен `Link` і `useNavigate`                                            | немає                                        |
| Підходить для      | повного контролю                             | чистого коду з типами TanStack                                          | міграції наявної кодової бази                |

</Step>
<Step number={9} title="Використання Intlayer на ваших сторінках">

> Використовуйте **`useIntlayer`** за замовчуванням: це рекомендований спосіб читати контент усередині компонентів, і компілятор розвʼязує його у локаль, яка рендериться. Звертайтеся до `getIntlayer` лише поза деревом Solid: у `head` маршрутів, лоадерах і серверних функціях.

Отримуйте доступ до своїх словників вмісту в усьому додатку:

#### Локалізована домашня сторінка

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

> У Solid `useIntlayer` повертає реактивний контент (наприклад, `content`). Ви можете звертатися до його властивостей безпосередньо.
>
> Щоб дізнатися більше про хук `useIntlayer`, зверніться до [документації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/solid-intlayer/useIntlayer.md).

- [Документація хука useIntlayer | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/solid-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Створення компонента перемикання локалі">

Створіть компонент, який дозволить користувачам змінювати мову:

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

> у файлах Solid `locale` з `useLocale` є **signal accessor**. Використовуйте `locale()` (з дужками), щоб реактивно читати його поточне значення.
>
> Щоб дізнатися більше про хук `useLocale`, зверніться до [документації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/solid-intlayer/useLocale.md).

- [Документація хуку useLocale | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/solid-intlayer/useLocale.md)

</Step>
<Step number={11} title="Керування атрибутами HTML">

Як у кроці 5, кореневий компонент читає локаль з URL і задає `lang` та `dir` для `<html>`, на сервері та на клієнті:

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
<Step number={12} title="Додавання Middleware">

Починаючи з v9, плагін `intlayer()` містить проксі. Для URL без локалі він читає cookie локалі, потім мови браузера й перенаправляє на потрібну мову. Використовуйте `ignore`, щоб не зачіпати маршрути API. Проксі зчитує локаль з URL і встановлює cookie локалі. Якщо локаль не визначено, відбувається перенаправлення на локаль за замовчуванням.

> Зверніть увагу, що для використання `intlayerProxy` у продакшні вам потрібно перенести пакет `vite-intlayer` з `devDependencies` до `dependencies`.

> Щоб вимкнути його, встановіть `routing.enableProxy` у `false` в `intlayer.config.ts`. Реєструвати `intlayerProxy()` окремо необов'язково: цю можливість збережено для зворотної сумісності та для конфігурацій, де потрібно керувати порядком плагінів.

- [примітки до випуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md)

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
<Step number={13} title="Інтернаціоналізація ваших метаданих">

<Tabs>

<Tab label="Статичне розвʼязання" value="static">

`getIntlayer` розвʼязується синхронно за **обʼєднаним** словником, тобто тим, що містить усі оголошені локалі. `head` лишається синхронним і нічого не очікує, але весь багатомовний словник потрапляє до чанка маршруту, який надсилається у браузер.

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

Найкраще для невеликих словників метаданих, кількох локалей або на етапі прототипування.

</Tab>

<Tab label="Динамічне розвʼязання" value="dynamic">

З `await` функція `getIntlayer` (доступна починаючи з **v9.11**) завантажує чанк словника для конкретної локалі замість обʼєднаного словника, якщо його `importMode` дорівнює `dynamic` або `fetch`. Тож сторінка віддає лише ту локаль, яку рендерить.

Розв'яжіть словник у маршруті `loader` і прочитайте його назад із `loaderData` у `head`. Завантажувачі відповідних маршрутів запускаються паралельно, а `staleTime: Infinity` повідомляє TanStack Router, що результат ніколи не стає застарілим, тому шматок для кожної локалі розв'язується один раз і служить з кешу маршрутизатора після цього, залишаючи `head` синхронним.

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

> `head` може бути викликаний до завершення лоадера, тому `loaderData` типізовано як можливо `undefined`. Залиште опціональний ланцюжок або повертайте запасний заголовок.

Ви зберігаєте шматок для кожної локалі без сплати його вартості на критичному шляху head. Ціна - досвід розробника: вміст має бути явно потокований із завантажувача до `head` через `loaderData`.

> Чому не викликати `await getIntlayer` безпосередньо в `head`? `head` виконується знову під час кожного збігу маршруту, що створює додаткові запити, і завантажує чанк на критичному шляху рендерування документа, що погіршує **LCP**.

</Tab>

</Tabs>

#### Яке розвʼязання обрати?

|                     | Статичне розвʼязання | Динамічне розвʼязання                   |
| ------------------- | -------------------- | --------------------------------------- |
| API                 | `getIntlayer`        | `await getIntlayer` у `loader` (v9.11+) |
| Сигнатура `head`    | синхронна            | синхронна, читає `loaderData`           |
| Надіслані локалі    | усі оголошені локалі | лише запитана локаль                    |
| Клієнтські переходи | нічого розвʼязувати  | віддається з кешу роутера               |
| DX                  | найпростіший         | контент передається через `loaderData`  |

</Step>
<Step number={14} title="Отримання локалі у ваших діях на сервері">

У серверних функціях та API-ендпоінтах `getLocale` з `intlayer` визначає локаль запиту.

Ось приклад з використанням серверних функцій TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/solid-start";
import { getRequestHeader } from "@tanstack/solid-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Отримати кукі з запиту (за замовчуванням: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Отримати заголовок з запиту (за замовчуванням: 'x-intlayer-locale')
    // Запасний варіант з використанням узгодження Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Отримати якийсь вміст за допомогою getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Керування сторінками &quot;не знайдено&quot; (404)" isOptional={true}>

Коли користувач відвідує неіснуючу сторінку, ви можете відобразити власну сторінку "не знайдено", і префікс локалі може вплинути на те, як ця сторінка запускається.

#### Розуміння обробки 404 в TanStack Router з префіксами локалі

Локалізованим маршрутам потрібні три елементи:

1. **Спеціальний маршрут 404**: Окремий маршрут для відображення інтерфейсу 404
2. **Валідація на рівні маршруту**: Перевіряє префікси локалі та відповідає 404 на невідомі
3. **Catch-all маршрут**: Захоплює будь-які шляхи, що не збігаються, всередині сегмента локалі

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/solid-router";

// Це створює спеціальний маршрут /[locale]/404
// Він використовується і як прямий маршрут, і як компонент в інших файлах
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Експортується окремо, щоб `route.tsx` міг використовувати його як `notFoundComponent`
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
  // beforeLoad запускається перед рендерингом маршруту (і на сервері, і на клієнті)
  // Це ідеальне місце для валідації префікса локалі
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Не оголошена локаль (`/xx`, `/concept`): відповісти 404 на місці, без перенаправлення
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent викликається, коли дочірній маршрут не існує
  // напр.: /en/неіснуюча-сторінка запускає це всередині макета /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/solid-router";

// Маршрут $ (splat/catch-all) збігається з будь-яким шляхом, що не збігається з іншими маршрутами
// напр.: /en/якийсь/глибоко/вкладений/недійсний/шлях
// Це гарантує, що ВСІ невідповідні шляхи всередині локалі показують сторінку 404
// Без цього глибокі невідповідні шляхи могли б показувати порожню сторінку або помилку
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` рендерить `notFoundComponent` layout-а та надсилає статус 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Вилучення вмісту з ваших компонентів" isOptional={true}>

Якщо у вас є існуюча кодова база, перетворення тисяч файлів може зайняти багато часу.

`intlayer extract` витягує його з компонентів і створює файл `.content` поруч із кожним. Компілятор робить те саме під час кожної збірки.

- [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [екстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Параметри містяться в розділі `compiler` файлу `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Решта вашої конфігурації
  compiler: {
    /**
     * Вказує, чи слід увімкнути компілятор.
     */
    enabled: true,

    /**
     * Вказує, чи слід зберігати компоненти після їх трансформації.
     *
     * - Якщо `true`, компілятор перезапише файл компонента на диску. Таким чином, трансформація буде постійною, і компілятор пропустить трансформацію для наступного процесу. У такий спосіб компілятор може трансформувати додаток, після чого його можна буде видалити.
     *
     * - Якщо `false`, компілятор вставить виклик функції `useIntlayer()` у код лише у вихідних даних збірки, зберігши базову кодову базу недоторканою. Трансформація проводитиметься лише в пам'яті.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Команда extract'>

Запустіть екстрактор, щоб трансформувати ваші компоненти та вилучити вміст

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
 <Tab value='Компілятор Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Починаючи з версії 9, `intlayerCompiler` включено до плагіна `intlayer`. Тому вам не потрібно додавати його вручну.

 </Tab>
 <Tab value='intlayer < 9'>

Оновіть свій `vite.config.ts`, щоб включити плагін `intlayerCompiler`:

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

Зберіть застосунок, щоб перетворити ваші компоненти та витягти вміст

```bash packageManager="npm"
npm run build # Або rpm run dev
```

```bash packageManager="pnpm"
pnpm run build # Або pnpm run dev
```

```bash packageManager="yarn"
yarn build # Або yarn dev
```

```bash packageManager="bun"
bun run build # Або bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Попередній рендеринг і генерація Sitemap">

Intlayer поставляється з вбудованим генератором карти сайту, який допомагає легко створити карту сайту для вашого додатку. Він обробляє локалізовані маршрути та додає необхідні метаданні для пошукових систем.

> Карта сайту, згенерована Intlayer, підтримує простір імен `xhtml:link` (Hreflang XML Extensions). На відміну від стандартних генераторів карт сайту, які просто перелічують сирі URL-адреси, Intlayer автоматично створює необхідні двосторонні посилання між усіма мовними версіями сторінки (наприклад, `/about`, `/fr/about` та `/es/about`). Це гарантує, що пошукові системи коректно індексують та надають правильну мовну версію потрібній аудиторії.

Щоб це використати, вам спочатку потрібно налаштувати `vite.config.ts` для ввімкнення попередньої обробки локалізованих маршрутів і вимкнення генерування карти сайту за замовчуванням TanStack Start.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... інші імпорти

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
    // ... інші плагіни
    tanstackStart({
      // ... інша конфігурація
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

Потім створіть маршрут `src/routes/sitemap[.]xml.ts`, який використовує функцію `generateSitemap`:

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
<Step number={18} title="Конфігурація TypeScript">

Intlayer використовує розширення модулів (module augmentation), щоб отримати переваги TypeScript і зміцнити вашу кодову базу.

Переконайтеся, що ваша конфігурація TypeScript включає автоматично згенеровані типи:

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    jsx: "preserve",
    jsxImportSource: "@solidjs/web", // Solid 1: solid-js
  },
  // ... ваші існуючі налаштування
  include: [
    // ... ваші існуючі включення
    ".intlayer/**/*.ts", // Включити автоматично згенеровані типи
  ],
}
```

</Step>

</Steps>

### Конфігурація Git

Папка `.intlayer` генерується з файлів контенту, тому не додавайте її до Git.

`intlayer init` робить це за вас:

```plaintext fileName=".gitignore"
# Ігнорувати файли, згенеровані Intlayer
.intlayer
```

## Розширення VS Code

Щоб покращити свій досвід розробки з Intlayer, ви можете встановити офіційне **розширення Intlayer VS Code**.

- [Встановити з VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 на useIntlayer у Home.tsx відкриває файл контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Це розширення пропонує:

- **Автодоповнення** для ключів перекладу.
- **Виявлення помилок у реальному часі** для відсутніх перекладів.
- **Вбудований попередній перегляд (inline previews)** перекладеного вмісту.
- **Швидкі дії** для легкого створення та оновлення перекладів.

Докладніше про те, як користуватися розширенням, див. у [документації до розширення Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md).

- [документації до розширення Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

## Подальші кроки

Перекладачі можуть редагувати текст просто в запущеному застосунку або поза кодом, в Intlayer Studio:

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Посилання на документацію

- [Документація Intlayer](https://intlayer.org)
- [Документація Tanstack Start](https://tanstack.com/start/latest)
- [Хук useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/solid-intlayer/useIntlayer.md)
- [Хук useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/solid-intlayer/useLocale.md)
- [Декларування вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)
- [Конфігурація](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

## Поширені запитання

<FAQ>

<Question title="Чи підтримує Intlayer Solid 2?">

Так. `solid-intlayer` працює з Solid 1.9 і Solid 2 з одного пакета, з тим самим API (`IntlayerProvider`, `useIntlayer`, `useLocale` тощо). Він визначає встановлену версію `solid-js` під час виконання та використовує відповідні примітиви, наприклад `<Suspense>` у Solid 1 і `<Loading>` у Solid 2 для динамічних словників. Версію Solid визначає ваш фреймворк, а Intlayer підлаштовується під неї. Повне налаштування на Solid 2 доступне в [прикладі Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app).

- [приклад Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="Які є різні рішення для інтернаціоналізації додатків TanStack Start та Solid?">

TanStack Start не має шару i18n, а вибір в екосистемі Solid невеликий:

- **`@solid-primitives/i18n`**: плаский словник, який ви самі збираєте й підключаєте до маршрутизатора.
- **`i18next`** з обгорткою для Solid: зрілі каталоги, але без інтеграції з маршрутизатором TanStack, функцією `head` чи етапом пре-рендерингу.
- **`Paraglide`**: компільовані повідомлення, зосереджений лише на шарі повідомлень.
- **`Intlayer`**: контент поруч із кожним компонентом або [централізовано](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md), компіляція під час збірки, типізовані ключі, локалізований роутинг, sitemap, AI-переклад, візуальний редактор та Intlayer Studio.

Див. [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md) та [бенчмарк i18n для TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md).

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)
- [Найкраще i18n-рішення для TanStack Start: бенчмарк 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)

</Question>
<Question title="Скільки i18n додає до розміру бандла TanStack Start?">

Сторінка не завантажує текст, який не показує: компілятор замінює виклики `useIntlayer` на записи, які використовує компонент, а [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) розділяють їх за мовами. Це набагато менше, ніж у конфігурації на основі просторів імен: розмітка серверного рендерингу отримує контент на сервері, а невикористані ключі та мови відкидаються. У статичних конфігураціях [бенчмарку Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/solid.md) бандл сторінки в середньому важить ~35,4 КБ з Intlayer проти ~91,8 КБ з Tolgee. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md).

- [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [Найкраще i18n-рішення для TanStack Start: бенчмарк 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)

</Question>
<Question title="Чи можу я мігрувати з @solid-primitives/i18n або i18next без переписування компонентів?">

Здебільшого так. Скористайтеся [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md), щоб перенести контент. Можна мігрувати й поступово: [плагін синхронізації JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) залишає ваші наявні JSON-каталоги джерелом істини та генерує з них словники Intlayer, тож обидва шари лишаються синхронізованими, поки ви переносите компоненти по одному.

- [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [Плагін Sync JSON: збережіть свої i18n-файли JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші файли `/messages/{locale}/{namespace}.json` як джерело істини та генерує словники Intlayer з них в обох напрямках. [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) робить те ж саме для gettext каталогів, а [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дозволяють розділити контент за мовами замість групування локалей в один файл.

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) витягує текст із ваших компонентів і створює файл `.content` поруч із кожним. Ви переглядаєте diff, а не копіюєте рядки в каталог по одному. Це описано в кроці 16 цього посібника.

[Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час кожної збірки. Він сканує вихідні файли JSX, TSX, Vue та Svelte за кожної зміни, генерує словники та синхронізує їх через hot module replacement, тож ключі не потрібно підтримувати вручну.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

Обидва покладаються на статичний аналіз: текст, що існує лише під час виконання (коди помилок API, поля CMS), все одно треба оголошувати. У великій кодовій базі компілятору також потрібно кілька анотацій, щоб відрізняти видимий текст від логіки на кшталт `className="active"`. З [командою extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) ви перевіряєте результат самі.

- [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, вилучення рядків із компонента та запуск build, fill, test, push і pull із палітри команд або вкладки Intlayer.
- **[LSP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: та сама функціональність у будь-якому редакторі з підтримкою LSP, включно з переходом до визначення, переглядом перекладеного значення під час наведення та автодоповненням ключів. Також підтримує виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`. Він також уміє знаходити всі посилання та попереджає, коли ключ ніде не оголошено, що допомагає під час міграції.
- **[MCP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code та ChatGPT. Тож асистент відповідає за актуальною документацією, а не вгадує, і може сам запускати команди на кшталт `intlayer fill`.
- **[Навички агента (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані навички `intlayer-config`, `intlayer-cli` та `intlayer-content`. Є також окрема навичка для кожного фреймворку; вони пояснюють агенту ваше налаштування маршрутизації та типи вузлів контенту.
- **[Плагін ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: правило `no-raw-text` відстежує жорстко закодовані рядки. Інші правила перевіряють статичні ключі словників і невикористаний контент.

</Question>
<Question title="Чи забезпечує Intlayer підтримку серверного рендерингу та SSG?">

Так. Контент визначається під час SSR, а крок 17 описує конфігурацію пре-рендерингу, яка створює один статичний документ на кожен локалізований маршрут, а також локалізований sitemap з тієї самої таблиці маршрутів.

</Question>
<Question title="Чи призводить зміна мови до повторного рендерингу всього додатку?">

Ні. Сигнали Solid оновлюють лише ті текстові вузли DOM, які змінилися, без перестворення дерева компонентів.

</Question>
<Question title="Як додати теги hreflang та локалізовану карту сайту?">

Використовуйте вбудовану функцію `generateSitemap` у маршруті `src/routes/sitemap[.]xml.ts`. Вона формує простір імен `xhtml:link`, тож кожна мовна версія сторінки двосторонньо посилається на інші. Локалізовані метадані `head` описано в кроці 13.

</Question>
<Question title="Як обробляти сторінки 404 у локалізованих маршрутах?">

Це описано в кроці 15. `validatePrefix` визначає, чи є сегмент локалі в URL оголошеною локаллю, тож `/xx/about` повертає справжню 404, а не індексується як дубльована сторінка.

</Question>
<Question title="Чи обов'язково додавати локаль до URL?">

Ні. `routing.mode` приймає `"prefix-no-default"` (за замовчуванням), `"prefix-all"`, `"no-prefix"` та `"search-params"`, а `routing.domains` зіставляє кожну локаль з власним доменом. Див. [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="Як створити перемикач мов, який зберігає поточний маршрут?">

Компонент показано в кроці 10. `useLocale` надає активну локаль, доступні локалі та сетер, який зберігає вибір, а `LocalizedLink` з пропом `locale` веде на поточний шлях цільовою мовою, тож користувач залишається на тій самій сторінці.

</Question>
<Question title="Як автоматично перекласти додаток за допомогою AI?">

Запустіть `npx intlayer fill`. Утиліта заповнює відсутні переклади через обрану LLM з вашим провайдером та ключем API, а прапорець `--git-diff` обмежує обробку зміненими файлами. Див. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md) та [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md).

- [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)

</Question>
<Question title="Чи підтримує Intlayer форми множини, стать та форматований текст (rich text)?">

Так: [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md), [контент з урахуванням статі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md), умови, [вставки (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md) та [форматування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md) чисел, дат і валют.

- [форми множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)
- [контент з урахуванням статі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md)
- [вставки (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [форматування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/formatters.md)

</Question>
<Question title="Як перекладачі можуть редагувати вміст без втручання в код?">

Через [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md), який працює на вашій власній інфраструктурі та дозволяє будь-кому редагувати текст прямо в запущеному застосунку, або через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), яка виносить контент із коду, щоб його можна було змінювати без деплою.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Question>
<Question title="Яка вартість візуального редактора? Чи не є він надлишковим, якщо він мені не потрібен?">

[Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) має **нульову вартість** для вашого застосунку, якщо він не налаштований. Додаткова логіка завантажується лише тоді, коли вона явно увімкнена та необхідна.

- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

Навіть якщо він увімкнений, вплив є надзвичайно малим (+5 кБ, завантажується динамічно лише під час активації), оскільки основна логіка обробляється серверним редактором на [studio.intlayer.org](https://studio.intlayer.org) або через пакет `intlayer-editor`. Якщо вам потрібне просте рішення для перекладу без візуального редагування, Intlayer не створює жодних накладних витрат для вашого застосунку.

</Question>
<Question title="Чи є Intlayer безкоштовним та відкритим кодом?">

Так, під ліцензією Apache 2.0, включно з комерційним використанням. Хмарна Studio - це додаткова платна послуга, яку також можна [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>
