---
createdAt: 2025-11-20
updatedAt: 2026-12-22
priority: 9
title: "SvelteKit i18n - Повний посібник з перекладу вашого застосунку"
description: "Налаштування Intlayer у SvelteKit: маршрутизація за локалями через hooks, перекладений контент у функціях load і компонентах, hreflang і sitemap."
keywords:
  - Інтернаціоналізація (i18n)
  - Документація
  - Intlayer
  - SvelteKit
  - JavaScript
  - SSR
slugs:
  - doc
  - environment
  - sveltekit
applicationTemplate: https://github.com/aymericzip/intlayer-sveltekit-template
applicationShowcase: https://intlayer-sveltekit-template.vercel.app
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Запуск проксі локалі в `hooks.server.ts` через `createIntlayerWebProxyHandler` і оновлення гайду до SvelteKit 3"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Правила контенту замість `contentDir` і `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Використання `localize` для локалізованих посилань і навігації"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Додано вкладки SvelteKit 3 / SvelteKit 2, приклади оновлено до синтаксису Svelte 5"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Додано команду init"
  - version: 7.1.10
    date: 2025-11-20
    changes: "Ініціалізація історії"
author: aymericzip
---

# Перекладіть свій сайт на SvelteKit із Intlayer

<Tabs defaultTab="code">
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-sveltekit-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Як інтернаціоналізувати ваш застосунок за допомогою Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://intlayer-sveltekit-template.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо - intlayer-sveltekit-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Зміст

<TOC/>

## Чому варто обрати Intlayer, а не альтернативи?

Порівняно з основними рішеннями, такими як `svelte-i18n` або `i18next`, Intlayer це рішення, яке має такі інтегровані оптимізації, як:

<AccordionGroup>
<Accordion header="Повна підтримка SvelteKit">

Intlayer оптимізовано для ідеальної роботи зі SvelteKit, пропонуючи **багатомовну маршрутизацію**, **підтримку SSR** і всі функції, необхідні для масштабування інтернаціоналізації (i18n).

</Accordion>
<Accordion header="Розмір бандлу">

Замість того, щоб завантажувати великі файли JSON на свої сторінки, завантажуйте лише необхідний вміст. Intlayer допомагає **зменшити розмір бандлу і сторінок до 50%**.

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

Використовуйте автоматизацію для перекладу в конвеєрі CI/CD за допомогою LLM за вашим вибором за рахунок вашого постачальника штучного інтелекту. Intlayer також пропонує **компілятор** для автоматизації вилучення контенту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), щоб допомогти **перекладати у фоновому режимі**.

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

## Покроковий посібник із налаштування Intlayer у застосунку SvelteKit

Див. [Шаблон застосунку](https://github.com/aymericzip/intlayer-sveltekit-template) на GitHub.

Щоб почати, створіть новий проєкт SvelteKit. Ось кінцева структура, яку ми створимо:

```bash
.
├── intlayer.config.ts
├── package.json
├── src
│   ├── app.d.ts
│   ├── app.html
│   ├── hooks.server.ts
│   ├── lib
│   │   ├── LocaleSwitcher.svelte
│   │   └── LocalizedLink.svelte
│   ├── params.ts                 # SvelteKit 2: params/locale.ts
│   └── routes
│       ├── [[locale=locale]]
│       │   ├── +layout.svelte
│       │   ├── +layout.ts
│       │   ├── +page.svelte
│       │   ├── +page.ts
│       │   ├── about
│       │   │   ├── +page.svelte
│       │   │   ├── +page.ts
│       │   │   └── page.content.ts
│       │   ├── Counter.content.ts
│       │   ├── Counter.svelte
│       │   ├── Header.content.ts
│       │   ├── Header.svelte
│       │   ├── home.content.ts
│       │   └── layout.content.ts
│       ├── +layout.svelte
│       └── layout.css
├── static
│   ├── favicon.svg
│   └── robots.txt
├── tsconfig.json
└── vite.config.ts
```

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
- додає плагін `intlayer()` до `vite.config.ts`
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
npm install intlayer svelte-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer svelte-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer svelte-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer svelte-intlayer
bun add vite-intlayer --save-dev
```

- **intlayer**: Основний пакет i18n.
- **svelte-intlayer**: Надає провайдери контексту та stores для Svelte/SvelteKit.
- **vite-intlayer**: Плагін Vite для інтеграції декларацій контенту в процес збірки.

</Step>
<Step number={3} title="Налаштування вашого проєкту">

Створіть файл конфігурації в корені вашого проєкту:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

</Step>
<Step number={4} title="Інтеграція Intlayer у вашу Vite конфігурацію">

Оновіть ваш `vite.config.ts`, щоб додати плагін Intlayer. Цей плагін обробляє транспіляцію ваших файлів вмісту.

```typescript fileName="vite.config.ts"
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(), // порядок важливий: Intlayer має стояти перед SvelteKit
    sveltekit({ adapter: adapter() }), // SvelteKit 3: опції з svelte.config.js
  ],
});
```

> SvelteKit 3 читає свої опції (`adapter`, `prerender`…) із `sveltekit({...})` і не приймає файл `svelte.config.js`, а `tsconfig.json` розширює `$app/tsconfig`. У SvelteKit 2 залиште опції в `svelte.config.js`, викликайте `sveltekit()` без аргументу й розширюйте `./.svelte-kit/tsconfig.json`.

</Step>
<Step number={5} title="Оголосіть ваш вміст">

Створюйте файли декларацій контенту в будь-якому місці вашої папки `src` (наприклад, `src/lib/content` або поруч із компонентами). Ці файли визначають перекладний контент для вашого застосунку, використовуючи функцію `t()` для кожної локалі.

```ts fileName="src/features/hero/hero.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero-section",
  content: {
    title: t({
      uk: "Ласкаво просимо в SvelteKit",
      en: "Welcome to SvelteKit",
      fr: "Bienvenue sur SvelteKit",
      es: "Bienvenido a SvelteKit",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

</Step>
<Step number={6} title="Використання Intlayer у ваших компонентах">

Тепер ви можете використовувати функцію `useIntlayer` у будь-якому Svelte-компоненті. Вона повертає реактивний store, який автоматично оновлюється при зміні локалі. Функція автоматично враховує поточну локаль (як під час SSR, так і під час навігації на боці клієнта).

> **Примітка:** `useIntlayer` повертає Svelte-store, тому потрібно використовувати префікс `$` для доступу до його реактивного значення (наприклад, `$content.title`).

```svelte fileName="src/lib/components/Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  // "hero-section" відповідає ключу, визначеному в кроці 5
  const content = useIntlayer("hero-section");
  const Title = $derived($content.title);
</script>

<!-- Відобразити контент у простому вигляді -->
<h1>{$content.title}</h1>
<!-- Щоб зробити контент редагованим за допомогою редактора -->
<h1><Title /></h1>
<!-- Щоб відобразити вміст як рядок -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>
```

</Step>
<Step number={7} title="Налаштування маршрутизації" isOptional={true}>

Нижче наведено кроки для налаштування маршрутизації на основі локалі в SvelteKit. Це дозволяє додавати префікс локалі до ваших URL (наприклад, `/en/about`, `/fr/about`) для кращого SEO та зручності користувача.

```bash
.
└─── src
    ├── app.d.ts                  # Визначте тип локалі
    ├── hooks.server.ts           # Керує маршрутизацією локалей
    ├── params.ts                 # Визначає параметр локалі (SvelteKit 2: params/locale.ts)
    └── routes
        ├── [[locale=locale]]     # Обгорнути в групу маршрутів для встановлення локалі
        │   ├── +layout.svelte    # Локальний layout для маршруту
        │   ├── +layout.ts
        │   ├── +page.svelte
        │   ├── +page.ts
        │   └── about
        │       ├── +page.svelte
        │       └── +page.ts
        └── +layout.svelte         # Root layout для шрифтів і глобальних стилів
```

</Step>
<Step number={8} title="Обробка визначення локалі на сервері">

Серверу потрібна локаль, щоб відрендерити правильний вміст під час SSR. Її визначає префікс URL: `/fr/about` відображається французькою і для відвідувачів, і для краулерів. Для URL без префікса проксі Intlayer читає збережену локаль (cookie) або заголовок `Accept-Language` і робить редирект, наприклад з `/about` на `/fr/about` для французького відвідувача.

Vite-плагін `intlayer()` запускає цей проксі на dev-сервері. На продакшн-сервері запустіть його в `src/hooks.server.ts` через `createIntlayerWebProxyHandler`:

```typescript fileName="src/hooks.server.ts"
import { building, dev } from "$app/env";
import * as builtConfiguration from "@intlayer/config/built";
import type { Handle } from "@sveltejs/kit/hooks";
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from "intlayer";
import { createIntlayerWebProxyHandler } from "vite-intlayer/web-proxy-handler";

type ProxyConfiguration = Parameters<
  typeof createIntlayerWebProxyHandler
>[0]["configuration"];

const runIntlayerProxy = createIntlayerWebProxyHandler({
  // Зібрана конфігурація проєкту (без секретів)
  configuration: builtConfiguration as unknown as ProxyConfiguration,
  isDevServer: dev,
  // Серверні ендпоінти не отримують префікс локалі
  ignore: (request) => request.url?.startsWith("/api/"),
});

export const handle: Handle = async ({ event, resolve }) => {
  let proxyHeaders = new Headers();

  // Пре-рендерена сторінка рендериться один раз для всіх відвідувачів: локаль визначає лише її URL
  if (!building) {
    const outcome = runIntlayerProxy({
      url: event.url,
      headers: event.request.headers,
    });

    // Редирект локалі, наприклад "/about" → "/fr/about"
    if (outcome.kind === "response") return outcome.response;
    proxyHeaders = outcome.headers;
  }

  // Префікс URL важливіший: "/fr" відображається французькою навіть для краулера без cookie
  const locale = getLocaleFromPath(event.url.pathname) ?? defaultLocale;
  event.locals.locale = locale;

  // <html lang dir> із src/app.html
  const response = await resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("%lang%", getLocaleLang(locale))
        .replace("%dir%", getHTMLTextDir(locale)),
  });

  // Set-Cookie з локаллю, визначеною проксі
  for (const [name, value] of proxyHeaders) {
    response.headers.append(name, value);
  }

  return response;
};
```

Потім додайте плейсхолдери `%lang%` і `%dir%` у `src/app.html`:

```html fileName="src/app.html"
<!doctype html>
<html lang="%lang%" dir="%dir%">
  <head>
    %sveltekit.head%
  </head>
  <body>
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

> Проксі дотримується розділу `routing` вашої конфігурації (режим префікса, зберігання в cookie або заголовку). Див. [Конфігурація](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [Конфігурація](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

> SvelteKit 2: імпортуйте `Handle` з `@sveltejs/kit`, а `building` і `dev` з `$app/environment`.

> З `adapter-node` пре-рендерені сторінки віддаються як статичні файли до запуску `handle`: проксі застосовується лише до інших URL.

Якщо локаль не налаштована, ми хочемо повернути помилку 404. Щоб спростити це, ми можемо створити функцію `match`, яка перевіряє, чи є локаль валідною:

<Tabs group="sveltekit-version">
<Tab label="SvelteKit 3" value="sveltekit-3">

```ts fileName="src/params.ts"
import { defineParams } from "@sveltejs/kit/params";
import { locales } from "intlayer";

export const params = defineParams({
  locale: (param) => locales.find((locale) => locale === param),
});
```

</Tab>
<Tab label="SvelteKit 2" value="sveltekit-2">

```ts fileName="src/params/locale.ts"
import { locales, type Locale } from "intlayer";

export const match = (param: string): param is Locale =>
  locales.includes(param as Locale);
```

</Tab>
</Tabs>

> **Примітка:** Переконайтеся, що у вашому `src/app.d.ts` міститься визначення локалі:
>
> ```typescript
> declare global {
>   namespace App {
>     interface Locals {
>       locale: import("intlayer").Locale;
>     }
>   }
> }
> ```

Для файлу `+layout.svelte` ми можемо видалити все, залишивши лише статичний вміст, не пов'язаний із i18n:

```svelte fileName="src/routes/+layout.svelte"
<script lang="ts">
	 import './layout.css';

    let { children } = $props();
</script>

<div class="app">
	{@render children()}
</div>

<style>
	.app {
    /*  */
	}
</style>
```

Потім створіть нову сторінку та layout у групі `[[locale=locale]]`:

```ts fileName="src/routes/[[locale=locale]]/+layout.ts"
import { defaultLocale } from "intlayer";
import type { LayoutLoad } from "./$types";

export const prerender = true;

export const load: LayoutLoad = ({ params }) => ({
  // "params.locale" це оголошена локаль, перевірена src/params.ts
  locale: params.locale ?? defaultLocale,
});
```

```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
<script lang="ts">
	import { untrack } from 'svelte';
	import { useIntlayer, setupIntlayer } from "svelte-intlayer";
	import Header from './Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// Ініціалізує Intlayer з локаллю з маршруту
	const intlayer = setupIntlayer(untrack(() => data.locale));
	// Синхронізує локаль під час переходу між локалями
	$effect.pre(() => {
		intlayer.setLocale(data.locale);
	});
	// Використовує словник вмісту layout
	const layoutContent = useIntlayer('layout');
</script>

<Header />

<main>
	{@render children()}
</main>

<footer>
	<p>
		{$layoutContent.footer.prefix.value}{' '}
		<a href="https://svelte.dev/docs/kit">{$layoutContent.footer.linkLabel.value}</a>{' '}
		{$layoutContent.footer.suffix.value}
	</p>
</footer>

<style>
  /*  */
</style>
```

```ts fileName="src/routes/[[locale=locale]]/+page.ts"
export const prerender = true;
```

```svelte fileName="src/routes/[[locale=locale]]/+page.svelte"
<script lang="ts">
	import { useIntlayer } from "svelte-intlayer";

	// Використовувати словник контенту для home
	const homeContent = useIntlayer('home');
</script>

<svelte:head>
	<title>{$homeContent.title.value}</title>
</svelte:head>

<section>
	<h1>
		{$homeContent.title}
	</h1>
</section>

<style>
  /*  */
</style>
```

</Step>
<Step number={9} title="Інтернаціоналізовані посилання" isOptional={true}>

Для SEO рекомендується додавати префікс локалі до маршрутів (наприклад, `/en/about`, `/fr/about`). Цей компонент автоматично додає префікс поточної локалі до будь-якого посилання.

```svelte fileName="src/lib/components/LocalizedLink.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // Допоміжна функція для додавання префікса локалі до URL
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

У SvelteKit 3 видалено аліас `$lib`. Щоб імпортувати компонент, оголосіть subpath import `#lib` у `package.json` (SvelteKit 2: `$lib/components/LocalizedLink.svelte`):

```json fileName="package.json"
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

```svelte fileName="src/routes/[[locale=locale]]/Header.svelte"
<script lang="ts">
  import LocalizedLink from "#lib/components/LocalizedLink.svelte";
</script>

<LocalizedLink href="/about">Про нас</LocalizedLink>
```

Зовнішні посилання, відносні шляхи (`#faq`, `../`) і файли (`/logo.png`) залишаються без змін.

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

У коді локалізуйте адресу призначення так само. З хуком нижче `localizedGoto("/about")` веде на `/fr/about`:

```typescript fileName="src/lib/useLocalizedGoto.ts"
import { goto } from "$app/navigation";
import { localizeHref } from "intlayer";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedGoto = () => {
  const { locale } = useLocale();

  return (url: string, options?: Parameters<typeof goto>[1]) =>
    goto(localizeHref(url, get(locale)), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Для навігації з коду оберніть `goto` зі SvelteKit у `localize`: `localizedGoto("/about")` веде на `/fr/about`.

```typescript fileName="src/lib/navigation.ts"
import { goto } from "$app/navigation";
import { localize } from "svelte-intlayer/navigation";

export const localizedGoto = localize(goto);
```

  </Tab>
  <Tab label="Плагін" value="plugin">

Опція `navigation` локалізує `goto` (`$app/navigation`) під час збірки, лише у вашому коді: імпорти не змінюються, а `goto("/about")` веде на `/fr/about`.

```ts fileName="vite.config.ts"
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { svelteKitNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [intlayer({ navigation: svelteKitNavigation() }), sveltekit()],
});
```

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Перемикач мови" isOptional={true}>

Щоб дозволити користувачам переключати мову, оновіть URL.

```svelte fileName="src/lib/components/LanguageSwitcher.svelte"
<script lang="ts">
  import { getLocalizedUrl, getLocaleName } from 'intlayer';
  import { useLocale } from "svelte-intlayer";
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (newLocale) => {
      const localizedPath = getLocalizedUrl(page.url.pathname, newLocale);
      // Зберігає позицію прокрутки й фокус (SvelteKit 2: noScroll: true, keepFocus: true)
      goto(localizedPath, { reset: false });
    },
  });
</script>

<ul class="locale-list">
  {#each availableLocales as localeEl}
    <li>
      <a
        href={getLocalizedUrl(page.url.pathname, localeEl)}
        onclick={(e) => {
          e.preventDefault();
          setLocale(localeEl); // Встановить локаль у store та викличе onLocaleChange
        }}
        class:active={$locale === localeEl}
      >
        {getLocaleName(localeEl)}
      </a>
    </li>
  {/each}
</ul>

<style>
  /* */
</style>
```

</Step>
<Step number={11} title="Додати backend proxy" isOptional={true}>

Плагін `intlayer()` запускає проксі локалі на dev- і preview-серверах Vite, а `hooks.server.ts` запускає його в продакшені (крок 8). Щоб не чіпати деякі запити, наприклад роути API, передайте функцію `ignore` в обидва місця:

> Починаючи з Intlayer v9, `intlayerProxy()` включений безпосередньо в плагін `intlayer()` і ввімкнений за замовчуванням через опцію `routing.enableProxy` (`true` за замовчуванням). Реєстрація його окремо, як показано нижче, тепер опціональна, вона зберігається для зворотної сумісності та для налаштувань, які потребують контролю порядку плагінів. Встановіть `routing.enableProxy: false`, щоб відмовитися. Див. [примітки до випуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md).

- [примітки до випуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md)

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { sveltekit } from "@sveltejs/kit/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    sveltekit(),
  ],],
});
```

</Step>
<Step number={12} title="Налаштування візуального редактора та Intlayer Studio" isOptional={true}>

Щоб налаштувати редактор intlayer, дотримуйтесь [документації редактора intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md).

- [документації редактора intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

Щоб налаштувати Studio intlayer, дотримуйтесь [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

- [документації CMS intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

Щоб мати змогу візуалізувати селектор редактора intlayer, потрібно використовувати синтаксис компонента у вашому контенті intlayer.

```svelte fileName="Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("component");

  const Component = $derived($content.component);
</script>

<div>

  <!-- Відобразити вміст як простий контент -->
  <h1>{$content.title}</h1>

  <!-- Відобразити вміст як компонент (вимагається редактором) -->
  <Component />
</div>
```

</Step>
<Step number={13} title="Витягніть вміст ваших компонентів" isOptional={true}>

Якщо у вас є існуюча кодова база, перетворення тисяч файлів може зайняти багато часу.

Щоб спростити цей процес, Intlayer пропонує [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) / [екстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) для перетворення ваших компонентів і витягування вмісту.

- [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [екстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Щоб налаштувати його, ви можете додати розділ `compiler` у свій файл `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Інша частина вашої конфігурації
  compiler: {
    /**
     * Вказує, чи повинен бути включений компілятор.
     */
    enabled: true,

    /**
     * Вказує, чи повинні компоненти зберігатися після перетворення. Таким чином, компілятор можна запустити лише один раз для перетворення програми, а потім видалити.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Команда витягування'>

Запустіть екстрактор для перетворення компонентів і витягування вмісту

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

Зберіть застосунок, щоб перетворити ваші компоненти та витягти вміст

```bash packageManager="npm"
npm run build # Або npm run dev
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

### Налаштування Git

Рекомендується ігнорувати файли, згенеровані Intlayer.

```plaintext fileName=".gitignore"
# Ігнорувати файли, згенеровані Intlayer
.intlayer
```

### Далі

- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Поширені запитання

<FAQ>

<Question title="Які є різні рішення для інтернаціоналізації додатків SvelteKit?">

- **`svelte-i18n`** та **`typesafe-i18n`**: каталоги на основі сховищ.
- **`Paraglide`**: компілятор повідомлень.
- **`Intlayer`**: оголошення поруч із компонентом, підтримка SSR і SSG, повна реактивність Svelte та переклад за допомогою AI.

Див. [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md).

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)
- [Найкраще i18n рішення для Svelte у 2026 році - Звіт про бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)

</Question>
<Question title="Скільки i18n додає до розміру бандла SvelteKit?">

Значно менше, ніж рішення на основі просторів імен, оскільки сторінка ніколи не завантажує каталог, який вона не рендерить. Компілятор часу збирання замінює виклики `useIntlayer` точними записами словника, а [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) розділяють залишок за локалями, зменшуючи бандл до 50%. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [Найкраще i18n рішення для Svelte у 2026 році - Звіт про бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)

</Question>
<Question title="Чи можу я мігрувати з svelte-i18n або typesafe-i18n без переписування компонентів?">

Більшою мірою так. Скористайтеся [посібником з міграції зі Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md).

- [посібником з міграції зі Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md)
- [Плагін Sync JSON: збережіть свої i18n-файли JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші файли `/messages/{locale}/{namespace}.json` як джерело істини та генерує словники Intlayer з них в обох напрямках. [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) робить те ж саме для gettext каталогів, а [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дозволяють розділити контент за мовами замість групування локалей в один файл.

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. Запустіть `npx intlayer extract`, і Intlayer прочитає ваші файли, витягне призначені для користувача рядки і створить файл `.content` поруч із кожним компонентом, завдяки чому ви переглядаєте diff замість копіювання рядків у каталог вручну.

Для повної автоматизації [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збирання: сканує код під час кожної зміни, генерує словники та синхронізує їх із HMR.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

Варто знати два обмеження перед увімкненням компілятора. Він працює за допомогою статичного аналізу, тому рядки, які існують лише під час виконання, такі як коди помилок API або поля CMS, залишаються недосяжними. І він повинен відрізняти текст для користувача від логіки додатка, як-от `className="active"` або код статусу, що вимагає кількох анотацій у великій кодовій базі. [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) уникає обох проблем, тримаючи вас у курсі.

- [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, вилучення рядків із компонента та запуск build, fill, test, push і pull із палітри команд або вкладки Intlayer.
- **[LSP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: та сама функціональність у будь-якому редакторі з підтримкою LSP, включно з переходом до визначення, переглядом перекладеного значення під час наведення та автодоповненням ключів. Також підтримує виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`.
- **[MCP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code та ChatGPT.
- **[Навички агента (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані навички `intlayer-config`, `intlayer-cli` та `intlayer-content`.
- **[Плагін ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: правило `no-raw-text` відстежує жорстко закодовані рядки.

</Question>
<Question title="Чи працює Intlayer із серверним рендерингом та попереднім рендерингом у SvelteKit?">

Так. Крок 8 описує визначення мови на стороні сервера в `hooks.server.ts`, тому перший HTML надходить клієнту вже перекладеним.

</Question>
<Question title="Як налаштувати локалізовані маршрути та посилання?">

Кроки 7 та 9 описують це. Сегмент локалі в дереві маршрутів разом із `localizeHref` для посилань утримують навігацію в межах активної мови, а `routing.mode` визначає, чи отримує локаль за замовчуванням префікс. Див. [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="Як створити перемикач мов у Svelte?">

Крок 10 демонструє компонент. `useLocale` надає активну мову, список мов та функцію для перемикання зі збереженням вибору.

</Question>
<Question title="Як автоматично перекласти додаток SvelteKit за допомогою AI?">

Запустіть `npx intlayer fill`. Утиліта знаходить відсутні рядки та заповнює їх за допомогою обраної LLM. Див. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md).

- [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [Інтеграція Intlayer з CI/CD для перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)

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

Через [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md), який дозволяє будь-кому редагувати тексти безпосередньо у працюючому додатку, або через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), яка відокремлює вміст і дозволяє оновлювати його без повторного розгортання коду.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Question>
<Question title="Чи є Intlayer безкоштовним та відкритим кодом?">

Так, під ліцензією Apache 2.0, включно з комерційним використанням. Хмарна Studio - це додаткова платна послуга, яку також можна [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>
