---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Повний посібник з перекладу вашого застосунку"
description: "Налаштування Intlayer у Remix 3: визначення локалі в middleware роутера, перекладені обробники маршрутів і представлення, локалізовані URL."
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Веб-стандарти
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Локалізовані посилання: `localizeHref`, `localize(redirect)` і JSX runtime `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Використання middleware та хуків remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Початкова документація для Remix 3"
author: aymericzip
---

# Переклад вашого веб-сайту Remix 3 за допомогою Intlayer

Налаштуйте i18n у застосунку **Remix 3** за допомогою **Intlayer**: маршрутизація за локалями, типобезпечні декларації контенту та JSX-компоненти із серверним рендерингом на Node.js, Bun, Deno і Cloudflare Workers.

## Що таке Remix 3?

**Remix 3** — це **компонований вебфреймворк, незалежний від runtime і повністю побудований на вебстандартах**. Він не прив'язаний до бандлера чи пропрієтарного серверного API та постачається пакетами з одним призначенням:

- **`remix/fetch-router`** (або `remix/router`): Легковажна маршрутизація відповідно до стандартів на базі Fetch API (`Request` та `Response`).
- **`remix/component`**: Модель компонентів JSX (`jsxImportSource: "remix/component"`). Компонент є функцією налаштування (setup function), яка повертає функцію рендерингу (render function), отримуючи пропси через типізований дескриптор (handle).
- **`remix/middleware/render`**: Встановлює `context.render(<Page />)` для кожного запиту, транслюючи (streaming) дерево JSX у HTML-відповідь `Response`.
- **`remix/node-fetch-server`**: Серверні адаптери для Node.js із нативною підтримкою Bun, Deno та edge-середовищ.
- **`remix/cookie`**: Криптографічно підписаний парсинг і серіалізація файлів cookie.

**`remix-intlayer`** додає middleware локалі та хуки `useIntlayer` / `useDictionary` / `useLocale` з `react-intlayer`, прив'язані до контексту запиту Remix. З **Intlayer** ви отримуєте безпеку типів під час компіляції, автоматичні переклади за допомогою ШІ, серверний рендеринг без накладних витрат і маршрутизацію локалей.

## Зміст

<TOC/>

## Чому варто обрати Intlayer?

Порівняно з `i18next` або власними завантажувачами перекладів Intlayer пропонує:

<AccordionGroup>
<Accordion header="Повне охоплення Remix 3 та веб-стандартів">

`remix-intlayer` під'єднується до Fetch-роутера Remix 3 як middleware на вебстандартах (`Request`, `Response`, `Headers`, `URL`). Воно зчитує локаль зі шляху URL, cookie або заголовка `Accept-Language` і передає її обробникам, представленням і компонентам `remix/component`, тож її не треба передавати вручну і ви не прив'язані до конкретного runtime.

</Accordion>
<Accordion header="Типобезпечні оголошення вмісту">

Жодних вільних JSON-ключів і падінь через відсутні ключі під час виконання. TypeScript перевіряє всі оголошені локалі й попереджає під час збірки, якщо переклад відсутній або некоректний.

![Помилка TypeScript у home.content.ts: відсутній переклад en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Нульовий оверхед бандла на сервері">

Remix 3 рендерить JSX на сервері та передає HTML потоком, тому у вивід потрапляє лише текст запитаної локалі. Бандл гідратації чи каталог перекладів не потрібні, доки компонент не позначено як `clientEntry`.

</Accordion>
<Accordion header="Готовність до агентів ШІ та автоматизації">

Декларації контенту (`.content.ts`) лежать поруч із логікою маршрутів, що зменшує контекст, потрібний великій мовній моделі (LLM). `intlayer fill` та `intlayer test` автоматизують переклади в CI/CD за вартістю вашого ШІ-провайдера.

</Accordion>
<Accordion header="Візуальний редактор та Intlayer Studio">

Автономний [Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) та [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) дозволяють нетехнічним редакторам, перекладачам і копірайтерам оновлювати вміст без повторного розгортання коду.

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Покроковий посібник

<Tabs defaultTab="code">
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо CodeSandbox - Як інтернаціоналізувати ваш застосунок за допомогою Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо шаблону Intlayer Remix 3"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Перегляньте [Шаблон застосунку](https://github.com/aymericzip/intlayer-remix-3-template) на GitHub.

<Steps>
<Step number={1} title="Встановлення залежностей">

Встановіть `intlayer`, `remix-intlayer` та `remix` (версія 3) за допомогою обраного менеджера пакетів:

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

- **`intlayer`**: Основний рушій інтернаціоналізації для керування конфігурацією, оголошення словників (`t()`, `Dictionary`), утиліт CLI та рантайм-інтерпретатора.
- **`remix-intlayer`**: Інтеграція з Remix 3: middleware маршрутизатора `intlayer()`, що визначає локаль кожного запиту, та хуки `useIntlayer`, `useDictionary` і `useLocale`, які зчитують її далі в коді.
- **`remix`**: Уніфікований пакет фреймворку Remix 3, що експортує `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` та `remix/node-fetch-server`.

</Step>
<Step number={2} title="Налаштування Intlayer">

### Архітектура

`intlayer()` реєструється в `createRouter()` перед `render()`. Він прибирає префікс локалі до зіставлення маршрутів, тому `src/routes.ts` оголошує кожен маршрут один раз, без сегмента `:locale`. Решта запиту виконується в області `AsyncLocalStorage`, і `useIntlayer` / `useLocale` зчитують локаль без аргументів. Декларації контенту лежать поруч із представленнями в `src/`:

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

### Конфігурація

Створіть файл `intlayer.config.ts` у корені проєкту для оголошення підтримуваних мов та налаштувань інтернаціоналізації:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.UKRAINIAN,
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
      Locales.UKRAINIAN,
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
      Locales.UKRAINIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Додаткові параметри конфігурації можна знайти в [документації з налаштування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документації з налаштування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={3} title="Оголошення багатомовного контенту">

Оголосіть локалізований вміст у файлі `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      uk: "Ласкаво просимо до Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      uk: "Модульний застосунок на базі веб-стандартів із вбудованою i18n.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      uk: "Змінити мову:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer також підтримує формати JSON, YAML та CommonJS. Див. [Документацію щодо оголошення контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md).

- [Документацію щодо оголошення контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

![F12 на useIntlayer у Home.tsx відкриває файл контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Збірка словників Intlayer">

Скомпілюйте визначення словників для створення типів TypeScript і реєстрів середовища виконання:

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

Ця команда компілює ваш контент у каталог артефактів `.intlayer`, надаючи автодоповнення TypeScript та швидкий доступ до словників.

</Step>
<Step number={5} title="Додавання middleware Intlayer">

Remix 3 надає компонований конвеєр middleware через `createRouter({ middleware: [...] })`.

`remix-intlayer` постачає middleware `intlayer()`, відповідник проксі `next-intlayer` і `vite-intlayer` для Remix. Для кожного вхідного запиту воно:

1. **Маршрутизує локаль** відповідно до `routing.mode` (типово `prefix-no-default`). URL без префікса локалі перенаправляється на локалізований URL визначеної локалі (cookie зберігання `INTLAYER_LOCALE` або власний заголовок `x-intlayer-locale`, потім стандартне узгодження `Accept-Language`, потім ваша `defaultLocale`), якщо цій локалі потрібен префікс. URL із префіксом, наприклад `/fr/about`, обслуговується **маршрутом `/about`** французькою, `/en/about` перенаправляється на `/about`, а правила `routing.rewrite` застосовуються в обидва боки (`/fr/about` → `/fr/a-propos`). У режимі `search-params` локаль передається в URL як `?locale=`. Статичні файли та, з `routing.domains`, домени локалей обробляються так само, як в інших інтеграціях.
2. **Визначає локаль** у контексті запиту Remix як `context.intlayer` (або `context.get(Intlayer)`), з полями `locale`, `defaultLocale` та `availableLocales`.
3. **Зберігає локаль** через налаштовані cookie / заголовок, щоб наступні запити визначали ту саму локаль.

Тому маршрути оголошуються один раз, без сегмента `:locale`, у будь-якому режимі маршрутизації. Решта запиту виконується в області `AsyncLocalStorage`, прив'язаній до контексту запиту, тож хуки зчитують локаль без аргументів в обробниках маршрутів, представленнях і компонентах `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// У будь-якому місці після middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` або `useIntlayer("faq", { item: 2 })` перевизначають локаль запиту для одного виклику, а `useDictionary(homeContent)` зчитує імпортований словник замість ключа. Поза межами запиту хуки повертаються до стандартної локалі.

> Middleware також готує словники Intlayer під час запуску сервера, тому відсутність `intlayer build` не залишить реєстр порожнім.

> Встановіть `routing.enableProxy: false` в `intlayer.config.ts`, щоб залишити лише визначення локалі та керувати маршрутизацією самостійно. `intlayer({ ignore })` не змінює відповідні запити (наприклад, префікс API), а `intlayer({ isDevServer })` визначає, чи керує збережена локаль перенаправленнями в автоматичному режимі `enableProxy` за замовчуванням.

</Step>
<Step number={6} title="Визначення типобезпечних маршрутів">

Визначте маршрути застосунку за допомогою `route()` з `remix/routes`. Оголошуйте їх один раз, без сегмента локалі. Middleware обслуговує за ними всі мови:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` дає типобезпечну генерацію URL у всьому застосунку, а `getLocalizedPath` застосовує до них режим маршрутизації:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Рендеринг локалізованих сторінок за допомогою JSX">

Remix 3 використовує `remix/component` для компонентів JSX. Компонент є **функцією налаштування (setup function)**, яка повертає **функцію рендерингу (render function)**. Пропси передаються через типізований `handle` (наприклад, `handle.props.locale`):

Почніть зі спільної оболонки `Document`, яка встановлює атрибути `<html lang="..." dir="...">` на основі локалі, визначеної middleware:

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

Потім створіть головну сторінку. Вона зчитує локалізований словник за допомогою `useIntlayer` та відображає перемикач мов на основі пропа `pathname`, який роутер передає на кроці 8:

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

> JSX у Remix це не React: `class` пишеться як є (`className` також підтримується), а повторні рендери викликаються явно через `handle.update()`. Інтерпольовані значення екрануються автоматично. Хуки Intlayer є звичайними функціями, що зчитують область запиту, тому їх можна викликати як із функції setup, так і з функції рендерингу.

</Step>
<Step number={8} title="Підключення маршрутизатора та сервера">

Створіть `src/router.tsx` для реєстрації middleware та визначення дій маршрутів. Використовуйте `remix/middleware/render`, щоб встановити хелпер `context.render()`, і передайте свій компонент JSX напряму:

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

> `context.render` приймає необов'язковий `ResponseInit` як другий аргумент, наприклад `context.render(<NotFoundPage />, { status: 404 })`. Визначена локаль залишається доступною з обробника як `context.intlayer.locale`, наприклад для формування відповіді `Response.json`.

Тепер підключіть `src/server.ts`, використовуючи `remix/node-fetch-server` для Node.js (або експортуйте обробник `fetch` напряму для Bun, Deno або Cloudflare Workers):

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Сервер HTTP Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
  });
}

// Експорт для Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Інтернаціоналізовані посилання" isOptional={true}>

Middleware перенаправляє французьких відвідувачів з `/about` на `/fr/about`. Посилайтеся одразу на локалізований URL: так ви уникаєте редиректу, а пошукові системи бачать правильний URL. Цей компонент локалізує свій `href` для локалі запиту:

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

Зовнішні посилання, відносні шляхи (`#faq`, `../`) і файли (`/logo.png`) залишаються без змін.

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

В обробнику маршруту локалізуйте редирект так само. З функцією нижче `localizedRedirect("/about")` перенаправляє на `/fr/about`:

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

В обробнику маршруту обгорніть `redirect` (`remix/response/redirect`) у `localize`: `localizedRedirect("/about")` перенаправляє на `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Передайте `locale`, щоб перенаправити на іншу мову: `localize(redirect, { locale: "es" })("/about")` перенаправляє на `/es/about`.

  </Tab>
  <Tab label="Плагін" value="plugin">

Використовуйте `remix-intlayer` як джерело імпорту JSX замість `remix/component`: елементи `<a>` ваших представлень локалізуються під час рендерингу, без `LocalizedLink`, а `<a href="/about">` веде на `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

З плагіном посилання слідують локалі запиту. Посилання на іншу мову, наприклад у перемикачі мови, вказує її через `hreflang`: `<a href="/about" hreflang="es">` веде на `/es/about`. Для редиректів використовуйте `localize(redirect)` (попередня вкладка).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Аудит та автозаповнення перекладів">

Intlayer надає зручний CLI для аудиту відсутніх перекладів та їх автоматичного заповнення за допомогою ШІ:

```bash packageManager="npm"
# Перевірка відсутніх перекладів
npx intlayer test

# Автозаповнення відсутніх перекладів через ШІ
npx intlayer fill
```

```bash packageManager="pnpm"
# Перевірка відсутніх перекладів
pnpm dlx intlayer test

# Автозаповнення відсутніх перекладів через ШІ
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Перевірка відсутніх перекладів
yarn dlx intlayer test

# Автозаповнення відсутніх перекладів через ШІ
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Перевірка відсутніх перекладів
bun x intlayer test

# Автозаповнення відсутніх перекладів через ШІ
bun x intlayer fill
```

</Step>
</Steps>

## Конфігурація TypeScript

Налаштуйте `tsconfig.json`, щоб спрямувати JSX на середовище виконання `remix/component` та включити згенеровані типи `.intlayer`:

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

> `jsxImportSource: "remix/component"` змушує `<HomePage />` перетворюватися на `createElement` від Remix замість React. Жодне середовище виконання React не завантажується.

## Висновок

Remix 3 та Intlayer дають легкий, повністю типізований, переносний між runtime стек на відкритих вебстандартах, від локалізованих маркетингових сторінок до глобально розподілених сервісів із рендерингом на edge.

## Поширені запитання

<FAQ>

<Question title="Як визначити мову користувача в Remix 3?">

Зареєструйте `intlayer()` у `createRouter()` перед `render()`. У режимі маршрутизації за замовчуванням спершу використовується префікс URL. Без нього читається збережена локаль (cookie `INTLAYER_LOCALE` або заголовок `x-intlayer-locale`), потім `Accept-Language`, а далі ваш `defaultLocale`. Читайте результат через `useLocale()` будь-де в межах запиту або як `context.intlayer.locale` в handler.

</Question>

<Question title="Як додати теги hreflang у застосунок Remix 3?">

Рендерте по одному `<link rel="alternate">` на локаль у `<head>` компонента документа. `getMultilingualUrls` з `intlayer` повертає локалізований URL шляху для кожної оголошеної локалі:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Додайте до кожного URL origin вашого сайту, оскільки пошукові системи очікують абсолютні посилання `hreflang`.

</Question>

<Question title="Чи працює Intlayer з Remix 3 на Cloudflare Workers або Bun?">

Так. `remix-intlayer` це middleware для Fetch router, тому той самий router працює на Node.js, Bun, Deno та Cloudflare Workers. Локаль запиту він тримає в `AsyncLocalStorage` з `node:async_hooks`. На Cloudflare Workers увімкніть compatibility flag `nodejs_compat` у конфігурації Wrangler, щоб цей модуль був доступний.

</Question>

</FAQ>
