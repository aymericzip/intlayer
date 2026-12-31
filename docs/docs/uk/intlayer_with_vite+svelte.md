---
createdAt: 2025-04-18
updatedAt: 2026-12-30
priority: 9
title: "Vite + Svelte i18n - Повний посібник з перекладу вашого застосунку"
description: "Налаштування Intlayer у застосунку Vite і Svelte: перекладений контент через stores, перемикач мови, локалізовані маршрути й типізовані словники."
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Vite
  - Svelte
  - JavaScript
slugs:
  - doc
  - environment
  - vite-and-svelte
applicationTemplate: https://github.com/aymericzip/intlayer-vite-svelte-template
applicationShowcase: https://vite-svelte.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Правила контенту замість `contentDir` і `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Використання `localize` для локалізованих посилань і навігації"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Приклади оновлено до синтаксису Svelte 5, виправлено зламані сніпети"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Додано команду init"
  - version: 5.5.11
    date: 2025-11-19
    changes: "Оновлено документацію"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізовано історію"
author: aymericzip
---

# Перекладіть ваш вебсайт на Vite та Svelte за допомогою Intlayer

<Tabs defaultTab="code">
  <Tab label="Код" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vite-svelte-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Демо" value="demo">

<iframe
  src="https://vite-svelte.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Демо - intlayer-vite-svelte-template"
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
<Accordion header="Повна підтримка Svelte">

**Контент на рівні компонентів**, **реактивні переклади** та все потрібне для масштабування інтернаціоналізації (i18n) у Svelte.

</Accordion>
<Accordion header="Розмір бандлу">

Сторінка завантажує лише контент, який використовують її компоненти, а не цілий файл JSON. Розмір бібліотеки, виміряний на Svelte, у gzip ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)): 3,8 КіБ у `svelte-intlayer`, 16,6 КіБ у `svelte-i18n`, 1,8 КіБ у `paraglide-js`.

![Розмір бібліотеки, виміряний на Svelte, у gzip: 3,8 КіБ у svelte-intlayer, 16,6 КіБ у svelte-i18n, 1,8 КіБ у paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Підтримуваність">

Кожна функція зберігає контент у власній папці. Скопіюйте або видаліть папку, і переклади підуть за нею. Контент типізований: неправильний ключ видно як помилку типу.

</Accordion>
<Accordion header="Агент AI">

Агент знаходить компонент і його текст поруч, тому йому потрібно менше контексту. CLI перевіряє, яких перекладів бракує, а ці інструменти дають агенту документацію та команди:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація">

`intlayer fill` перекладає відсутній контент, зокрема в CI/CD, за допомогою обраної вами LLM: ви платите лише своєму провайдеру ШІ. Компілятор витягує текст із компонентів, а Intlayer Studio перекладає у фоні:

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Великі файли JSON, підключені до компонентів, можуть сповільнювати завантаження й повторні рендери. Intlayer готує контент під час збірки.

</Accordion>
<Accordion header="Співпраця з не-розробниками">

Перекладачі й копірайтери редагують текст у візуальному редакторі, який можна розмістити в себе, або в Intlayer Studio. Контент може зберігатися в репозиторії, віддалено або і там, і там.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Покрокове керівництво зі встановлення Intlayer у Vite та Svelte додаток

Перегляньте [Application Template](https://github.com/aymericzip/intlayer-vite-svelte-template) на GitHub.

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

- **intlayer**

  Основний пакет, який надає інструменти для інтернаціоналізації: управління конфігурацією, переклади, [оголошення контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md), транспіляцію та [CLI-команди](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

- **svelte-intlayer**
  Пакет, який інтегрує Intlayer у Svelte-додаток. Він надає провайдери контексту та хуки для інтернаціоналізації у Svelte.

- **vite-intlayer**
  Містить плагін Vite для інтеграції Intlayer з [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), а також middleware для виявлення переважної мови користувача, керування cookies та обробки перенаправлень URL.

</Step>
<Step number={3} title="Конфігурація вашого проєкту">

### Архітектура

У цій архітектурі `svelte-intlayer` надає реактивні сховища та утиліти для керування перекладами всередині компонентів Svelte. Оголошення контенту розміщуються в `src/` поруч із компонентами.

```bash
.
├── src
│   ├── app.content.ts
│   ├── app.css
│   ├── App.svelte                    # Root component
│   ├── lib
│   │   ├── Counter.svelte
│   │   └── LocaleSwitcher.svelte
│   ├── main.ts                       # Entry point
│   └── vite-env.d.ts
├── index.html
├── intlayer.config.ts
├── package.json
├── svelte.config.js
├── tsconfig.json
└── vite.config.ts
```

### Конфігурація

Створіть конфігураційний файл для налаштування мов вашого застосунку:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Your other locales
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Через цей конфігураційний файл ви можете налаштувати локалізовані URL-адреси, перенаправлення в middleware, назви cookie, розташування та розширення ваших декларацій контенту, вимкнути логи Intlayer у консолі та інше. Для повного списку доступних параметрів зверніться до [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={4} title="Інтеграція Intlayer у конфігурацію Vite">

Додайте плагін intlayer до вашої конфігурації.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { intlayer } from "vite-intlayer";

// Документація конфігурації: https://vitejs.dev/config/
export default defineConfig({
  plugins: [svelte(), intlayer()],
});
```

> Плагін Vite `intlayer()` використовується для інтеграції Intlayer з Vite. Він забезпечує побудову файлів декларацій контенту та відстежує їх у режимі розробки. Він визначає змінні середовища Intlayer у Vite-додатку. Додатково він надаєаліаси (aliases) для оптимізації продуктивності.

</Step>
<Step number={5} title="Оголосіть свій контент">

Створюйте та керуйте деклараціями контенту для зберігання перекладів:

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      uk: "Привіт, світ",
      en: "Hello World",
      fr: "Bonjour le monde",
      es: "Hola mundo",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": {
      "$t": {
        "uk": "Привіт, світ",
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola mundo"
      }
    }
  }
}
```

> Ваші декларації контенту можна визначати в будь-якому місці застосунку: читаються всі файли `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` проєкту. Щоб обмежити, де вони шукаються, використовуйте [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md).

> Для докладнішої інформації зверніться до [документації щодо декларації контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md).

- [документації щодо декларації контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

</Step>
<Step number={6} title="Використання Intlayer у вашому коді">

```svelte fileName="src/App.svelte"
<script>
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("app");

  const Title = $derived($content.title);
</script>

<!-- Відобразити вміст як простий контент -->
<h1>{$content.title}</h1>
<!-- Зробити вміст редагованим за допомогою редактора -->
<h1><Title /></h1>
<!-- Відобразити вміст як рядок -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>

> Якщо ваш застосунок уже існує, ви можете скористатися [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) у поєднанні з [командой extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md), щоб перетворити тисячі компонентів за одну секунду.
```

> Якщо ваш додаток вже існує, ви можете використовувати [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md), а також [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md), щоб трансформувати тисячі компонентів за секунду.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

</Step>
<Step number={7} title="Змініть мову вашого вмісту" isOptional={true}>

```svelte fileName="src/App.svelte"
<script lang="ts">
import  { getLocaleName } from 'intlayer';
import { useLocale } from "svelte-intlayer";

// Отримати інформацію про локаль та функцію setLocale
const { locale, availableLocales, setLocale } = useLocale();

// Обробка зміни локалі
const changeLocale = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  const newLocale = target.value;
  setLocale(newLocale);
};
</script>

<div>
  <select value={$locale} onchange={changeLocale}>
    {#each availableLocales ?? [] as loc}
      <option value={loc}>
        {getLocaleName(loc)}
      </option>
    {/each}
  </select>
</div>
```

</Step>
<Step number={8} title="Відображення Markdown і HTML" isOptional={true}>

Intlayer підтримує відображення вмісту Markdown і HTML у Svelte.

За замовчуванням Intlayer обробляє Markdown і HTML як інтерактивні компоненти або рядки. У Svelte присвойте вузол змінній `$derived` і відрендеріть його як `<Component />` або використовуйте `{@html ...}` для простих рядків.

```svelte fileName="src/App.svelte"
<script>
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("app");
  // app.content.ts: myMarkdownContent: md("..."), myHtmlContent: html("...")

  const MyMarkdownContent = $derived($content.myMarkdownContent);
  const MyStyledMarkdownContent = $derived(
    $content.myMarkdownContent.use({
      h1: (props) => {
        const h1 = document.createElement("h1");
        h1.style.color = "red";
        h1.textContent = props.children;
        return h1;
      },
      MyCustomComponent: () => {
        const div = document.createElement("div");
        div.textContent = "Custom Logic";
        return div;
      },
    })
  );
</script>

<!-- Відображення Markdown як компонента -->
<MyMarkdownContent />

<!-- Відображення HTML-вмісту -->
{@html $content.myHtmlContent.toString()}

<!-- Відображення з власними компонентами -->
<MyStyledMarkdownContent />
```

> [!TIP]
> Ви також можете отримати доступ до даних front-matter вашого markdown за допомогою властивості `$content.myMarkdownContent.metadata.xxx`.

</Step>
<Step number={9} title="Налаштування візуального редактора та Intlayer Studio" isOptional={true}>

Щоб налаштувати intlayer editor, дотримуйтесь [документації intlayer editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md).

- [документації intlayer editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

Щоб налаштувати Intlayer Studio, дотримуйтесь [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Step>
<Step number={10} title="Додайте локалізований Routing у ваш застосунок" isOptional={true}>

Щоб обробляти локалізовану маршрутизацію в Svelte-застосунку, ви можете використовувати `svelte-spa-router` разом з `localeFlatMap` від Intlayer для генерації маршрутів для кожної локалі.

Спочатку встановіть `svelte-spa-router`:

```bash packageManager="npm"
npm install svelte-spa-router
npx intlayer init
```

```bash packageManager="pnpm"
pnpm add svelte-spa-router
pnpm intlayer init
```

```bash packageManager="yarn"
yarn add svelte-spa-router
yarn intlayer init
```

```bash packageManager="bun"
bun add svelte-spa-router
bun x intlayer init
```

Потім створіть файл `Router.svelte` для визначення ваших маршрутів:

```svelte fileName="src/Router.svelte"
<script lang="ts">
import { localeFlatMap } from "intlayer";
import Router from "svelte-spa-router";
import { wrap } from "svelte-spa-router/wrap";
import App from "./App.svelte";

const routes = Object.fromEntries(
    localeFlatMap(({locale, urlPrefix}) => [
    [
        urlPrefix || '/',
        wrap({
            component: App,
            props: {
                locale,
            },
        }),
    ],
    ])
);
</script>

<Router {routes} />
```

Оновіть ваш `main.ts`, щоб змонтувати компонент `Router` замість `App`:

```typescript fileName="src/main.ts"
import { mount } from "svelte";
import Router from "./Router.svelte";

const app = mount(Router, {
  target: document.getElementById("app")!,
});

export default app;
```

Нарешті, оновіть ваш `App.svelte`, щоб приймати проп `locale` і використовувати його з `useIntlayer`:

```svelte fileName="src/App.svelte"
<script lang="ts">
import type { Locale } from 'intlayer';
import { useIntlayer } from "svelte-intlayer";
import Counter from './lib/Counter.svelte';
import LocaleSwitcher from './lib/LocaleSwitcher.svelte';

let { locale }: { locale: Locale } = $props();

const content = $derived(useIntlayer('app', locale));
</script>

<main>
  <div class="locale-switcher-container">
    <LocaleSwitcher currentLocale={locale} />
  </div>

  <!-- ... решта вашого додатка ... -->
</main>
```

#### Налаштування маршрутизації на стороні сервера (необов'язково)

Також можна використати `intlayerProxy`, щоб додати маршрутизацію на боці сервера. Він визначає локаль з URL і встановлює cookie локалі. Якщо локалі в URL немає, він обирає її за мовними налаштуваннями браузера; якщо нічого не визначено, перенаправляє на локаль за замовчуванням.

> Зауважте, що для використання `intlayerProxy` в production потрібно перемістити пакет `vite-intlayer` з `devDependencies` до `dependencies`.

> Починаючи з Intlayer v9, `intlayerProxy()` вбудований у плагін `intlayer()` і увімкнений за замовчуванням (`routing.enableProxy: true`). Окрема реєстрація, як нижче, тепер необов'язкова: її залишено для зворотної сумісності та керування порядком плагінів. Щоб вимкнути проксі, задайте `routing.enableProxy: false`. Див. [нотатки до релізу v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md).

- [примітки до випуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v9.md)

```typescript {3,7} fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    svelte(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={11} title="Зміна URL при зміні локалі" isOptional={true}>

Щоб дозволити користувачам змінювати мову й відповідно оновлювати URL, ви можете створити компонент `LocaleSwitcher`. Цей компонент використовуватиме `getLocalizedUrl` з `intlayer` та `push` із `svelte-spa-router`.

```svelte fileName="src/lib/LocaleSwitcher.svelte"
<script lang="ts">
import { getLocaleName, getLocalizedUrl } from "intlayer";
import { useLocale } from "svelte-intlayer";
import { push } from "svelte-spa-router";

let { currentLocale }: { currentLocale?: string } = $props();

// Отримати інформацію про локаль
const { locale, availableLocales, setLocale } = useLocale();

// Обробка зміни локалі
const changeLocale = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  const newLocale = target.value;
  // svelte-spa-router keeps the route in the URL hash
  const currentUrl = window.location.hash.slice(1) || "/";
  const url = getLocalizedUrl(currentUrl, newLocale);
  setLocale(newLocale);
  push(url);
};
</script>

<div class="locale-switcher">
  <select value={currentLocale ?? $locale} onchange={changeLocale}>
    {#each availableLocales ?? [] as loc}
      <option value={loc}>
        {getLocaleName(loc)}
      </option>
    {/each}
  </select>
</div>
```

</Step>
<Step number={12} title="Інтернаціоналізовані посилання" isOptional={true}>

Для SEO рекомендується додавати префікс локалі до ваших маршрутів (наприклад, `/about`, `/fr/about`).

```svelte fileName="src/lib/components/Link.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // Helper to prefix URL
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

Зовнішні посилання, відносні шляхи (`#faq`, `../`) і файли (`/logo.png`) залишаються без змін.

<Tabs group="localized-link">
  <Tab label="Компонент" value="component">

У коді локалізуйте адресу призначення так само. З хуком нижче `localizedPush("/about")` веде на `/fr/about`:

```typescript fileName="src/lib/useLocalizedPush.ts"
import { localizeHref } from "intlayer";
import { push } from "svelte-spa-router";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedPush = () => {
  const { locale } = useLocale();

  return (location: string) => push(localizeHref(location, get(locale)));
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Для навігації з коду оберніть `push` з `svelte-spa-router` у `localize`: `localizedPush("/about")` веде на `/fr/about`.

```typescript fileName="src/lib/navigation.ts"
import { push } from "svelte-spa-router";
import { localize } from "svelte-intlayer/navigation";

export const localizedPush = localize(push);
```

  </Tab>
</Tabs>

</Step>
<Step number={13} title="Витягніть вміст ваших компонентів" isOptional={true}>

Переробляти вручну тисячі наявних файлів довго.

[Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) / [екстрактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) Intlayer перетворює компоненти та витягує з них вміст.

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

### (Опційно) Sitemap і robots.txt (генерація під час збірки)

Функції `generateSitemap` і `getMultilingualUrls` з Intlayer створюють багатомовні `sitemap.xml` і `robots.txt`, готові для краулерів, для вашої теки `public/`. Запускайте невеликий Node-скрипт **перед** Vite (наприклад, через npm-хуки `predev` / `prebuild`), щоб файли були на місці під час збірки чи запуску застосунку.

#### Sitemap

Генератор sitemap враховує локалі й додає метадані для краулерів.

> Підтримується простір імен `xhtml:link` (hreflang). Замість плоского списку URL Intlayer пов’язує всі мовні версії сторінки в обидва боки (наприклад `/about`, `/fr/about` або `/about?locale=fr` залежно від режиму маршрутизації).

#### Robots.txt

Використовуйте `getMultilingualUrls`, щоб правила `Disallow` покривали всі локалізовані варіанти шляхів.

#### 1. Файл `generate-seo.mjs` у корені проєкту

```javascript fileName="generate-seo.mjs"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateSitemap, getMultilingualUrls } from "intlayer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = (process.env.SITE_URL || "http://localhost:5173").replace(
  /\/$/,
  ""
);

const pathList = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

const sitemapXml = generateSitemap(pathList, {
  siteUrl: SITE_URL,
});
fs.writeFileSync(path.join(__dirname, "public", "sitemap.xml"), sitemapXml);

const getAllMultilingualUrls = (urls) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)));

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...disallowedPaths.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
].join("\n");

fs.writeFileSync(path.join(__dirname, "public", "robots.txt"), robotsTxt);

console.log("SEO files generated successfully.");
```

Пакет `intlayer` має бути встановлений. У продакшені задайте `SITE_URL` у середовищі (наприклад у CI).

> Для Node ESM краще `generate-seo.mjs`. Для `generate-seo.js` додайте `"type": "module"` у `package.json` або ввімкніть ESM інакше.

#### 2. Запуск скрипта перед Vite

```json fileName="package.json"
{
  "scripts": {
    "dev": "vite",
    "prebuild": "node generate-seo.mjs",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Підлаштуйте команди для pnpm або yarn. Можна викликати скрипт із CI.

### Конфігурація Git

Рекомендується ігнорувати файли, згенеровані Intlayer. Це дозволяє уникнути їх коміту до вашого Git-репозиторію.

Для цього можна додати наступні інструкції до файлу `.gitignore`:

```bash
# Ігнорувати файли, згенеровані Intlayer
.intlayer
```

### Розширення VS Code

Щоб покращити ваш досвід розробки з Intlayer, ви можете встановити офіційне **Intlayer VS Code Extension**.

- [Встановити з VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Це розширення надає:

- **Автозаповнення** для ключів перекладу.
- **Виявлення помилок у реальному часі** для відсутніх перекладів.
- **Вбудовані попередні перегляди** перекладеного контенту.
- **Швидкі дії** для швидкого створення й оновлення перекладів.

Для детальнішої інформації про використання розширення зверніться до документації [розширення Intlayer для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md).

![F12 на useIntlayer у Home.tsx відкриває файл контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

- [розширення Intlayer для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

### Розширені можливості

Щоб рухатися далі, ви можете реалізувати [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) або винести свій контент у зовнішню систему за допомогою [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Поширені запитання

<FAQ>

<Question title="Які є різні рішення для інтернаціоналізації додатків Vite та Svelte?">

Vite не має особливих вимог щодо i18n, тому варіанти відповідають екосистемі Svelte:

- **`svelte-i18n`** та **`typesafe-i18n`**: каталоги повідомлень на основі store, зареєстровані глобально.
- **`Paraglide`**: скомпільовані повідомлення, зосереджені лише на шарі повідомлень.
- **`Intlayer`**: найдосконаліше рішення. Контент оголошується будь-де в кодовій базі ([поруч із кожним компонентом або централізовано](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/per-component_vs_centralized_i18n.md)) і компілюється плагіном Vite під час збірки, повністю типізований, з перекладом ШІ, візуальним редактором та Intlayer Studio.

Перевага саме для Vite в тому, що переклади визначаються та проходять tree shaking під час компіляції, а не завантажуються як JSON під час виконання, тож сторінка містить лише ті записи, які рендерить. Див. [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)
- [Бенчмарк i18n-бібліотек: бандл і продуктивність](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Скільки i18n додає до розміру бандла Svelte?">

Значно менше, ніж рішення на основі просторів імен, оскільки сторінка ніколи не завантажує каталог, який вона не рендерить. Розмір бібліотеки, виміряний на Svelte, у gzip: 3,8 КіБ у `svelte-intlayer`, 16,6 КіБ у `svelte-i18n`, 1,8 КіБ у `paraglide-js`. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md).

- [динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [Найкраще i18n рішення для Svelte у 2027 році - Звіт про бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)

</Question>
<Question title="Чи можу я мігрувати з svelte-i18n або typesafe-i18n без переписування компонентів?">

Здебільшого так. Скористайтеся [посібником з міграції Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md), щоб перенести контент. Мігрувати можна й поступово: [плагін синхронізації JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) залишає ваші наявні JSON-каталоги джерелом істини та генерує з них словники Intlayer, тож обидва шари залишаються синхронними, поки ви переносите компоненти по одному.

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

Ні. Запустіть `npx intlayer extract`: Intlayer прочитає ваші компоненти, витягне видимі користувачеві рядки й запише файл `.content` поруч із кожним, тож ви переглядаєте diff, а не копіюєте рядки в каталог по одному. Про це крок 13 цього посібника.

Для повної автоматизації [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збирання: сканує код під час кожної зміни, генерує словники та синхронізує їх із HMR.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

Варто знати два обмеження перед увімкненням компілятора. Він працює за допомогою статичного аналізу, тому рядки, які існують лише під час виконання, такі як коди помилок API або поля CMS, залишаються недосяжними. І він повинен відрізняти текст для користувача від логіки додатка, як-от `className="active"` або код статусу, що вимагає кількох анотацій у великій кодовій базі. [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) уникає обох проблем, тримаючи вас у курсі.

- [Команда extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, який його оголошує, видобування контенту з компонента та запуск build, fill, test, push і pull з палітри команд або окремої вкладки Intlayer.
- **[Сервер LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: ті самі можливості в будь-якому редакторі з підтримкою LSP: перехід до визначення, пошук усіх посилань, попередній перегляд перекладеного значення при наведенні, автодоповнення ключів і полів та попередження, коли ключ ніде не оголошений. Він також розпізнає виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`, що допомагає під час міграції.
- **[Сервер MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code і ChatGPT, тож асистент відповідає за актуальною документацією, а не навмання, і може сам запускати команди на кшталт `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані skills, такі як `intlayer-config`, `intlayer-cli` та `intlayer-content`, а також по одному на фреймворк, що навчають агента вашого налаштування маршрутизації та типів вузлів контенту.
- **[ESLint-плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: `no-raw-text` позначає захардкоджені рядки; є й інші правила для статичних ключів словників і невикористаного контенту.

</Question>
<Question title="Як використовувати перекладений контент у компоненті Svelte?">

Викличте `useIntlayer` у компоненті та прочитайте отриманий контент. Значення реактивне, тож зміна локалі повторно рендерить компоненти, які його використовують, без перезавантаження сторінки. Крок 6 показує компонент, а крок 8 описує рендеринг Markdown і HTML.

</Question>
<Question title="Чи можна деструктурувати контент, який повертає `useIntlayer`?">

Так, через `$derived`. `useIntlayer` повертає стор Svelte, тому `const { title } = useIntlayer("app")` дає `undefined`. Спочатку прочитайте стор через `$`, а потім деструктуруйте його:

```svelte
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("app");
  const { title } = $derived($content);
</script>

<h1>{title}</h1>
```

`$derived` синхронізує кожне поле з локаллю. Без нього `const { title } = $content` читає контент один раз і не оновлюється після зміни локалі.

</Question>
<Question title="Чи працює Intlayer із сервером розробки Vite та HMR?">

Так. Плагін Vite `intlayer()` стежить за вашими файлами `.content.ts` і під час збереження перебудовує відповідні словники, тож зміни з'являються без перезапуску dev-сервера, а типи водночас генеруються заново, щоб автодоповнення залишалося актуальним.

</Question>
<Question title="Як налаштувати локалізовану маршрутизацію?">

Кроки посібника описують локалізовані маршрути та оновлення URL під час перемикання мови. Параметр `routing.mode` визначає схему URL: `"prefix-no-default"` (за замовчуванням: `/about` та `/uk/about`), `"prefix-all"`, `"no-prefix"` або `"search-params"`. Див. [довідник конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="Як підтримувати мови з написанням справа наліво, такі як арабська або іврит?">

`getHTMLTextDir` повертає `ltr`, `rtl` або `auto` для локалі, тому ви можете прив'язати `lang` і `dir` на кореневому елементі відповідно до активної мови, дозволивши логічним властивостям CSS адаптувати макет.

</Question>
<Question title="Як керувати SEO метаданими у додатку Vite на стороні клієнта?">

Встановіть атрибути `lang` та `dir` на кореневому елементі `html` та додайте альтернативні теги `hreflang` за допомогою `getMultilingualUrls`. Для сторінок із критичними вимогами до індексації краще використовувати SSG або SSR.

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

Через [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md), який дозволяє будь-кому редагувати тексти безпосередньо у працюючому додатку, або через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), яка відокремлює вміст і дозволяє оновлювати його без повторного розгортання коду.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Question>
<Question title="Чи є Intlayer безкоштовним та відкритим кодом?">

Так, під ліцензією MIT, включно з комерційним використанням. Хмарна Studio - це додаткова платна послуга, яку також можна [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [розгорнути самостійно (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>
