---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: налаштування Intlayer у проєкті"
description: "Запустіть intlayer init, щоб додати Intlayer до наявного проєкту: команда визначає ваш фреймворк або поточну i18n-бібліотеку, встановлює пакети, пише конфігурацію та підключає бандлер."
keywords:
  - Ініціалізація
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci створює пайплайни GitLab CI, Bitbucket Pipelines і Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Запис правил контенту замість `compiler.output` і sync-плагінів"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Додано init editor. Додано init database. Додано init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Описано налаштування фреймворків, виявлення i18n-бібліотек, інтерактивні запитання та init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init також реєструє плагіни lint / Prettier; додано init ai; файли .content ігноруються в маршрутах TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init лише встановлює пакети й налаштовує фреймворк; додано окрему підкоманду для кожного кроку; --interactive завершується помилкою без термінала"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Додати підкоманду init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Додано опцію --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Додано вміст команди init"
author: aymericzip
---

# Ініціалізація Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` додає Intlayer до наявного проєкту. Команда визначає ваш фреймворк, пакетний менеджер і i18n-бібліотеку, яку ви вже використовуєте, потім встановлює пакети й налаштовує все за вас. Після цього відкрийте посібник для вашого фреймворку, щоб оголосити контент.

Усе інше (переклад за допомогою ШІ, CI-воркфлоу, skills для агентів, MCP-сервер, інструменти для редактора, Studio, візуальний редактор, аналітика, база даних, інфраструктура) підключається за бажанням: оберіть це в [чек-листі `--interactive`](#інтерактивне-встановлення) або запустіть [окрему підкоманду](#налаштування-по-одному-кроку).

## Зміст

<TOC/>

## Що робить команда

Запущена в корені проєкту, `intlayer init`:

1. **Встановлює пакети** для вашого стеку (наприклад, `intlayer`, `react-intlayer`, `vite-intlayer`) і оновлює застарілі пакети Intlayer.
2. **Створює файл конфігурації**: `intlayer.config.ts` або `intlayer.config.mjs` у проєкті на JavaScript. Наявний файл конфігурації ніколи не перезаписується.
3. **Налаштовує TypeScript**: додає типи Intlayer (`.intlayer/**/*.ts`) до кожного `tsconfig.json`.
4. **Оновлює `.gitignore`**: додає згенеровану папку `.intlayer` до наявного файлу (вимикається прапорцем `--no-gitignore`).
5. **Підключає ваш фреймворк**, див. [таблицю нижче](#що-init-змінює-в-проєкті).
6. **Підключає плагіни лінтера та форматування**: якщо проєкт використовує ESLint (9+) або oxlint чи форматується Prettier, команда встановлює `eslint-plugin-intlayer` / `prettier-plugin-intlayer` і додає їх до конфігурації. Якщо конфігурацію не можна безпечно змінити, команда виводить сніпет для вставлення.

Згенерована конфігурація оголошує лише англійську або локалі знайдених JSON-файлів повідомлень. Додайте свої до `internationalization.locales` ([довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)).

### Що init змінює в проєкті

| Фреймворк                                                                               | Що змінює `init`                                                                                                                                                                         |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                      | Обгортає `next.config.ts` у `withIntlayer()`, створює `proxy.ts` (`middleware.ts` до Next.js 16), переносить сторінки до `app/[locale]` і обгортає кореневий layout в `IntlayerProvider` |
| Next.js Pages Router                                                                    | Обгортає `next.config.ts` у `withIntlayer()`                                                                                                                                             |
| TanStack Start (React)                                                                  | Додає `intlayer()` до `vite.config.ts`, ігнорує файли `.content` у `routes/`, переносить маршрути до `{-$locale}` і обгортає кореневий документ в `IntlayerProvider`                     |
| Застосунки на Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Додає плагін `intlayer()` до `vite.config.ts`, а з TanStack Router ігнорує файли `.content` у `routes/`                                                                                  |
| Nuxt                                                                                    | Додає модуль `nuxt-intlayer` до `nuxt.config.ts`                                                                                                                                         |
| Astro                                                                                   | Додає інтеграцію `intlayer()` до `astro.config.mjs`                                                                                                                                      |
| React Native / Expo                                                                     | Додає Metro-плагін Intlayer до `metro.config.js` або створює цей файл                                                                                                                    |
| Express, Fastify, Hono, Elysia, NestJS (на Express)                                     | Реєструє middleware Intlayer у точці входу сервера                                                                                                                                       |

- Сторінки та маршрути переносяться під сегмент локалі, лише якщо локаль є частиною URL ([роутинг](#параметри) `prefix-no-default` або `prefix-all`).
- Код, який не можна безпечно перетворити, залишається без змін: команда виводить, що потрібно додати вручну.
- `--no-framework-setup` пропускає налаштування проєкту: файл конфігурації, `tsconfig.json`, `.gitignore` і файли фреймворку.

### Міграція з іншої i18n-бібліотеки

Якщо проєкт уже використовує i18n-бібліотеку (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` підключає Intlayer за нею:

- встановлює відповідний адаптер сумісності `@intlayer/*`
- переносить вихідну бібліотеку до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` зі знайденими локалями та [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші файли повідомлень, наприклад `{ format: 'next-intl' }`
- додає плагін адаптера до `vite.config.ts`, `astro.config.mjs`, `next.config.ts` або `nuxt.config.ts`
- не чіпає ваші маршрути, провайдери та layouts

Ваші виклики перекладу працюють як і раніше. Див. [посібник з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration.md) для кожної бібліотеки.

## Інтерактивне встановлення

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) дає змогу обрати, що налаштовувати:

1. **Чек-лист кроків налаштування**, усі обрані заздалегідь, крім GitHub App, розширення Chrome, візуального редактора, аналітики, бази даних та інфраструктури (lint і Prettier, лише якщо проєкт їх уже використовує):
   - **Codebase**: пакети, налаштування проєкту, переклад за допомогою ШІ, CI-пайплайни, GitHub App
   - **DevTools**: розширення VS Code, правила лінтера, плагін Prettier, розширення Chrome
   - **Асистент для коду**: skills для ШІ, MCP-сервер, LSP для редактора
   - **Studio**: вхід до Studio, локальний візуальний редактор, аналітика, база даних, git-репозиторій, інфраструктура (десктопний застосунок або self-hosting)
2. **Роутинг за локалями** для вебзастосунків, як з `--routing`.
3. **Спосіб оголошення контенту**, як з `--content`: структура, її формат і, для JSON-каталогів, синтаксис повідомлень.

Запитання про роутинг і контент пропускаються, якщо знайдено наявну i18n-бібліотеку: вона зберігає свій роутинг і свої каталоги.

`--interactive` потребує терміналу. Без нього (ШІ-агент, CI-завдання) команда завершується з помилкою та виводить список [підкоманд](#налаштування-по-одному-кроку), які треба запустити натомість.

## Параметри

- `--project-root [projectRoot]`: корінь проєкту. За замовчуванням найближча папка з `package.json`, починаючи з робочої директорії.
- `-i, --interactive`: обрати кроки налаштування в чек-листі, див. [Інтерактивне встановлення](#інтерактивне-встановлення).
- `--routing <routing>`: як локаль відображається у ваших URL:
  - `prefix-no-default` (за замовчуванням): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, локаль береться з cookie або заголовка
  - `search-params`: `/about?locale=fr`
  - `none`: без proxy і без сегмента локалі, ви керуєте локаллю самі
- `--content <layout>`: як ви оголошуєте контент:
  - `multilingual`: `{fileName}.content.{ts,json}` поруч із компонентом, усі локалі в одному файлі (за замовчуванням для `ts`, правило контенту для `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` поруч із компонентом (додає правило контенту)
  - `centralized`: один файл `/locales/{locale}.{json,po}` на локаль (додає правило контенту)
  - `namespaces`: файли `/locales/{locale}/{namespace}.{json,po}` (додає правило контенту)
- `--content-format <format>`: разом з `--content`. `ts` або `json` для `multilingual` / `per-locale`, `json` або `po` для `centralized` / `namespaces`. За замовчуванням перший варіант.
- `--message-format <format>`: разом із `--content centralized` або `namespaces` у JSON. Синтаксис повідомлень у файлах, записується в `format` правила: `icu` (за замовчуванням), `i18next`, `vue-i18n` або `intlayer`.
- `--no-gitignore`: не додавати `.intlayer` до `.gitignore`.
- `--no-framework-setup`: пропустити налаштування проєкту.
- `--no-eslint`: не вмикати правила лінтера Intlayer.
- `--no-prettier`: не додавати плагін Prettier від Intlayer.
- `--no-github-actions`: разом з `--interactive` ніколи не створювати CI-пайплайни, навіть якщо їх обрано.

## Налаштування по одному кроку

Кожен крок чек-листа `--interactive` має власну підкоманду. Вони нічого не питають, якщо значення передано прапорцями, тож їх можна запускати з ШІ-агента або CI-завдання (`studio` і `repository` все одно чекають на дії в браузері).

| Команда                                                                        | Що налаштовує                                                                                                                                                                                        |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Встановлює відсутні пакети Intlayer і оновлює застарілі                                                                                                                                              |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Файл конфігурації, TypeScript, `.gitignore` і [налаштування фреймворку](#що-init-змінює-в-проєкті)                                                                                                   |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Встановлює SDK провайдера ШІ, виводить список його моделей і зберігає API-ключ у `.env`                                                                                                              |
| `intlayer init ci [--provider <provider>]`                                     | Пайплайни `fill` і `test` для `github`, `gitlab`, `bitbucket` або `codeberg`. За замовчуванням береться хост вашого remote `origin`                                                                  |
| `intlayer init github-app`                                                     | Відкриває сторінку встановлення [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/github_app.md), який додає ті самі пайплайни в pull request. Лише для репозиторіїв GitHub |
| `intlayer init vscode-extension`                                               | Рекомендує розширення Intlayer у `.vscode/extensions.json`                                                                                                                                           |
| `intlayer init lsp`                                                            | Мовний сервер Intlayer у `.vscode/settings.json`                                                                                                                                                     |
| `intlayer init eslint`                                                         | Правила лінтера Intlayer (ESLint / oxlint), якщо в проєкті вже є лінтер                                                                                                                              |
| `intlayer init prettier`                                                       | Плагін Prettier від Intlayer, якщо проєкт уже форматується Prettier                                                                                                                                  |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | Документацію Intlayer у вигляді skills для ШІ-агентів                                                                                                                                                |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | MCP-сервер Intlayer                                                                                                                                                                                  |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Відкриває сторінку браузерного розширення Intlayer у магазині                                                                                                                                        |
| `intlayer init studio`                                                         | Виконує вхід до Intlayer Studio через браузер і зберігає облікові дані в `.env`                                                                                                                      |
| `intlayer init editor`                                                         | Встановлює `intlayer-editor` як залежність для розробки та вмикає редактор у конфігурації                                                                                                            |
| `intlayer init analytics`                                                      | Встановлює `@intlayer/analytics`, щоб відстежувати, який контент показується, і проводити на ньому A/B-тести                                                                                         |
| `intlayer init database`                                                       | Встановлює `@intlayer/db` і `zod` для зберігання даних застосунку в багатомовних таблицях                                                                                                            |
| `intlayer init repository`                                                     | Підключає ваш git-репозиторій до проєкту Studio і задає його налаштування збирання, через браузер                                                                                                    |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Десктопний застосунок або self-hosted стек                                                                                                                                                           |

### З ШІ-агента або CI-завдання

Оболонка ШІ-агента не має терміналу, тому не може відповідати на запитання. Запустіть команду за замовчуванням, потім потрібні підкоманди:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Без терміналу:

- `init skills` встановлює skills, що відповідають вашому стеку, якщо не задано `--skills` (наприклад, `--skills Usage Content React`).
- `init skills` і `init mcp` використовують виявлену ШІ-платформу (Claude Code, Cursor, VS Code, Windsurf, …), якщо не задано `--platform`, і завершуються з помилкою та списком платформ, якщо жодної не виявлено.
- `init mcp` використовує транспорт `stdio`, якщо не задано `--transport`.
- `init infra` вимагає `--mode`, а `init extension` лише виводить посилання на магазини, якщо не задано `--browser`.

MCP-сервер завжди налаштовується всередині проєкту (для Claude Code у `.mcp.json`).

## Приклади

```bash
# Додати локаль як префікс до кожного URL
npx intlayer init --routing prefix-all

# Один файл .content.ts на компонент, з усіма локалями
npx intlayer init --content multilingual --content-format ts

# Централізовані JSON-каталоги в синтаксисі i18next
npx intlayer init --content centralized --message-format i18next

# Пакет у монорепозиторії
npx intlayer init --project-root ./apps/web

# Залишити .gitignore як є
npx intlayer init --no-gitignore
```

### Налаштування інфраструктури (десктопний застосунок або self-hosting)

```bash
npx intlayer init infra
```

Запитує, як ви хочете запускати Intlayer, потім завантажує та запускає розміщений інсталятор (`https://intlayer.org/install.sh` або `install.ps1` у Windows):

- **Десктопний застосунок**: встановлює нативний дашборд на ваш комп'ютер, підключений до Intlayer Cloud.
- **Docker «усе в одному»**: дашборд + API + MongoDB + Redis + MinIO в одному контейнері.
- **Docker Compose**: по контейнеру на сервіс, для масштабованого self-hosting.

Пропустіть меню за допомогою `--mode`:

```bash
npx intlayer init infra --mode compose
```

Налаштування інсталятора описано в [довідці до `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/infra.md), а що налаштовує кожен режим, у [посібнику з self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

## Приклад виводу

У проєкті Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Поширені запитання

<FAQ>

<Question title="Як додати i18n до наявного проєкту Next.js, Vite або Nuxt?">

Виконайте `npx intlayer init` з кореня проєкту. Команда визначає фреймворк і пакетний менеджер, встановлює пакети, створює `intlayer.config.ts`, оновлює `tsconfig.json` і `.gitignore` та підключає bundler або модуль. Потім додайте свої мови в `internationalization.locales` і оголосіть контент. Код, який команда не може безпечно змінити, вона не чіпає, а виводить для вас інструкції.

</Question>

<Question title="Чи безпечно запускати intlayer init двічі?">

Так. Команда ідемпотентна: повторний запуск пропускає вже налаштоване і ніколи не перезаписує наявний конфігураційний файл. Водночас вона оновлює застарілі пакети Intlayer. Якщо потрібне встановлення пакетів без змін у ваших конфігураційних файлах, `tsconfig.json`, `.gitignore` чи файлах фреймворку, передайте `--no-framework-setup`.

</Question>

<Question title="Чому intlayer init --interactive падає в CI або в AI-агенті?">

Чекліст `--interactive` потребує термінала, щоб читати ваші відповіді, а в CI jobs та shell агентів його немає. Запустіть `npx intlayer init` без цього прапорця, а потім додайте потрібні кроки підкомандами, наприклад `intlayer init ci` або `intlayer init mcp --platform Claude`. Значення, передані прапорцями, ніколи не запитуються.

</Question>

</FAQ>

## Примітки

- Команда ідемпотентна: її можна безпечно запускати повторно, вона пропускає те, що вже налаштовано.
- Наявний файл конфігурації ніколи не перезаписується.
- Файли `tsconfig.json` без масиву `include` (конфігурації-рішення з references) пропускаються.
- Команда завершується з помилкою, якщо в корені проєкту не знайдено `package.json`.
