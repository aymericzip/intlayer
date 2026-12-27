---
createdAt: 2025-08-23
updatedAt: 2026-12-27
priority: 8
title: "Візуальний редактор Intlayer: редагування контенту в контексті"
description: Дізнайтеся, як використовувати Intlayer Editor для керування вашим багатомовним вебсайтом. Дотримуйтеся кроків цієї онлайн-документації, щоб налаштувати проєкт за кілька хвилин.
keywords:
  - Редактор
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - editor
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.12.1
    date: 2026-12-18
    changes: "Додано init editor"
  - version: 6.1.0
    date: 2025-09-23
    changes: "Додано опцію 'with' у CLI"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Змінено поведінку редактора, коли розширення файлу не `.json`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Додано команду reexported"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Документація Intlayer Visual Editor

<iframe title="Візуальний редактор + Studio для вашого вебзастосунку: пояснення Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer Visual Editor, це інструмент, який обгортає ваш вебсайт для взаємодії з файлами декларації контенту за допомогою візуального редактора.

![Інтерфейс Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

Пакет `intlayer-editor` базується на Intlayer і доступний для JavaScript-застосунків, таких як React (Create React App), Vite + React та Next.js.

## Візуальний редактор проти Studio

Intlayer Visual editor, це інструмент, який дозволяє керувати вашим контентом у візуальному редакторі для локальних словників. Після внесення зміни вміст буде замінено в code-base. Це означає, що застосунок буде перебудований, а сторінка перезавантажена для відображення нового контенту.

На відміну від цього, [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) керує віддаленими словниками у візуальному редакторі. Зміни **не** торкаються вашої кодової бази, а з увімкненим [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) вебсайт показує їх автоматично.

<StudioView page="editor" />

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Інтегруйте Intlayer у ваш застосунок

Для детальнішої інформації про те, як інтегрувати intlayer, див. відповідний розділ нижче:

### Інтеграція з Next.js

Для інтеграції з Next.js зверніться до [інструкції з налаштування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Повний посібник з перекладу вашого застосунку](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)

### Інтеграція з Create React App

Для інтеграції з Create React App зверніться до [керівництва з налаштування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md).

- [i18n у Create React App: повний посібник з перекладу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)

### Інтеграція з Vite + React

Для інтеграції з Vite + React зверніться до [керівництва з налаштування](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md).

- [Vite + React i18n - Повний посібник з перекладу вашого застосунку](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)

## Як працює Intlayer Editor

Візуальний редактор у застосунку складається з двох частин:

- Фронтенд-додаток, який відображає ваш вебсайт у iframe. Якщо ваш сайт використовує Intlayer, візуальний редактор автоматично виявить ваш контент і дозволить взаємодіяти з ним. Внісши зміни, натисніть **Зберегти у файл**.

- Потім редактор просить свій сервер записати новий вміст у ваші файли декларацій вмісту, де б вони не були оголошені у вашому проєкті.

> Файли з розширенням `.json` записуються як JSON. Файли `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs` і `.cjs` записуються як JavaScript за допомогою babel-трансформера.

## Встановлення

Після того як Intlayer налаштовано у вашому проєкті, виконайте `npx intlayer init editor`, щоб встановити `intlayer-editor` і ввімкнути редактор у конфігурації.

Або встановіть `intlayer-editor` вручну як залежність для розробки:

```bash packageManager="npm"
npm install intlayer-editor --save-dev
```

```bash packageManager="yarn"
yarn add intlayer-editor --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer-editor --save-dev
```

```bash packageManager="bun"
bun add intlayer-editor --dev
```

За допомогою прапорця `--with` ви можете запустити редактор паралельно з іншою командою:

```json5 fileName="package.json"
{
  "scripts": {
    "start:editor": "npx intlayer-editor start --with 'next dev --turbopack'",
  },
}
```

## Конфігурація

У файлі конфігурації Intlayer ви можете налаштувати параметри редактора:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... інші параметри конфігурації
  auth: {
    /**
     * Обов'язково
     * URL додатка.
     * Це URL, на який орієнтований візуальний редактор.
     * Приклад: 'http://localhost:3000'
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,
  },
  editor: {
    /**
     * Необов'язково
     * За замовчуванням `false`. Якщо `false`, редактор неактивний і до нього неможливо отримати доступ.
     * Може використовуватися для відключення редактора в певних середовищах з міркувань безпеки, таких як production.
     */
    enabled: process.env.INTLAYER_ENABLED === "true",
    /**
     * Необов'язково
     * За замовчуванням `8000`.
     * Порт сервера редактора.
     */
    port: Number(process.env.INTLAYER_PORT) || 8000,
    /**
     * Необов'язково
     * За замовчуванням "http://localhost:8000"
     * URL сервера редактора.
     */
    url: process.env.INTLAYER_EDITOR_URL,
  },
};

export default config;
```

> Щоб переглянути всі доступні параметри, зверніться до [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документації з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

## Використання редактора

1. Коли редактор встановлено, ви можете запустити його за допомогою наступної команди:

   ```bash packageManager="npm"
   npx intlayer-editor start
   ```

   ```bash packageManager="yarn"
   yarn intlayer-editor start
   ```

   ```bash packageManager="pnpm"
   pnpm intlayer-editor start
   ```

   > **Примітка: потрібно запускати ваш додаток паралельно.** URL додатку має відповідати тому, який ви вказали в конфігурації (`auth.applicationURL`).

   > **Зверніть увагу, що команда реекспортується пакетом `intlayer`. Ви можете використовувати `npx intlayer editor start` натомість.**

2. Потім відкрийте вказаний URL. За замовчуванням, `http://localhost:8000`.

   Ви можете переглянути кожне поле, індексоване Intlayer, навівши курсор на вміст.

   ![Наведіть курсор на вміст](https://github.com/aymericzip/intlayer/blob/main/docs/assets/intlayer_editor_hover_content.webp)

3. Натисніть на контент із контуром, щоб відкрити панель редагування. Клік по посиланню чи кнопці зберігає звичну поведінку: натомість натисніть і утримуйте або використайте ⌘ / Ctrl + клік.

## Конфігурація середовища

Редактор можна налаштувати на використання конкретного файлу середовища. Це корисно, коли ви хочете використовувати той самий файл конфігурації для development та production.

Щоб використовувати конкретний файл середовища, ви можете вказати прапорець `--env-file` або `-f` при запуску редактора:

```bash packageManager="npm"
npx intlayer-editor start -f .env.development
```

```bash packageManager="yarn"
yarn intlayer-editor start -f .env.development
```

```bash packageManager="pnpm"
pnpm intlayer-editor start -f .env.development
```

> Зауважте, що файл оточення має знаходитися в кореневому каталозі вашого проєкту.

Або ви можете використати прапорець `--env` або `-e`, щоб вказати середовище:

```bash packageManager="npm"
npx intlayer-editor start -e development
```

```bash packageManager="yarn"
yarn intlayer-editor start -e development
```

```bash packageManager="pnpm"
pnpm intlayer-editor start -e development
```

## Налагодження

Якщо ви зіткнулися з будь-якими проблемами у візуальному редакторі, перевірте наступне:

- Візуальний редактор і застосунок запущені.

- Налаштування [`editor`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md#editor-configuration) правильно вказані у вашому конфігураційному файлі Intlayer.
  - Обов'язкові поля:
    - URL застосунку має відповідати тому, який ви вказали в конфігурації (`auth.applicationURL`).

- Візуальний редактор використовує iframe для відображення вашого сайту. Переконайтесь, що Content Security Policy (CSP) вашого сайту дозволяє URL редактора в `frame-ancestors` (`http://localhost:8000` за замовчуванням). Перевірте консоль редактора на наявність помилок.

## Поширені запитання

<FAQ>

<Question title="У чому різниця між візуальним редактором та Studio?">

Візуальний редактор змінює локальні словники та записує зміни назад у вашу кодову базу, тому вони проходять звичний процес рев'ю та розгортання. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) редагує віддалені словники, які з увімкненим Live Content змінюються на працюючому сайті без розгортання. Редактор підходить для контенту, яким володіють розробники; Studio - для контенту, яким володіє маркетингова команда.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Question>
<Question title="Скільки i18n додає до розміру бандла?">

Значно менше, ніж рішення на основі просторів імен (namespaces), оскільки сторінка ніколи не завантажує каталог, який вона не рендерить. Розмітка, що рендериться на сервері, отримує свій контент безпосередньо на сервері, а компілятор під час збирання замінює виклики `useIntlayer` точними записами словника, які використовує компонент, тому невикористані ключі та мови видаляються. [Динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) розділяють залишок за окремими локалями. У порівнянні зі звичними альтернативами Intlayer зменшує розмір бандла та сторінки до 50%. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [Динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Чи можу я мігрувати з i18next, next-intl або react-i18next без переписування моїх компонентів?">

Так, і для цього є два шляхи. Ви можете переносити контент поступово, користуючись [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md) або [посібником з міграції з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md). Або ви можете повністю зберегти свій поточний API: [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) надають абсолютно той самий інтерфейс, що й `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` та `Lingui`, але дані беруться зі словників Intlayer, завдяки чому змінюються лише імпорти, а код компонентів залишається незмінним.

- [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [посібником з міграції з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md)
- [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші файли `/messages/{locale}/{namespace}.json` як джерело істини та генерує словники Intlayer з них в обох напрямках. [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) робить те ж саме для gettext каталогів, а [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дозволяють розділити контент за мовами замість групування локалей в один файл.

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. Запустіть `npx intlayer extract`, і Intlayer прочитає ваші файли, витягне призначені для користувача рядки і створить файл `.content` поруч із кожним компонентом, завдяки чому ви переглядаєте diff замість копіювання рядків у каталог вручну. Див. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Для повністю автоматизованого робочого процесу [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збирання у коді JSX, TSX, Vue та Svelte, генеруючи словники під час кожної зміни, тому вручну підтримувати ключі не потрібно. Оскільки він працює через статичний аналіз, динамічні рядки середовища виконання залишаються поза його досяжністю.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, вилучення рядків із компонента та запуск build, fill, test, push і pull із палітри команд або вкладки Intlayer.
- **[LSP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: та сама функціональність у будь-якому редакторі з підтримкою LSP, включно з переходом до визначення, переглядом перекладеного значення під час наведення та автодоповненням ключів. Також підтримує виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`.
- **[MCP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code та ChatGPT.
- **[Навички агента (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані навички `intlayer-config`, `intlayer-cli` та `intlayer-content`.
- **[Плагін ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: правило `no-raw-text` відстежує жорстко закодовані рядки.

</Question>
<Question title="Де запускається візуальний редактор?">

На вашій власній інфраструктурі. Він завантажує ваш додаток усередині iframe та взаємодіє з локальним сервером редактора, тому ваш контент ніколи не передається стороннім сервісам.

</Question>
<Question title="Чи потрібно редакторам вміти програмувати?">

Ні. Вони відкривають сайт, натискають на потрібний текст і редагують його на місці. Редактор автоматично знаходить відповідний запис у словнику.

</Question>
<Question title="Чи змінює редагування через візуальний редактор мої вихідні файли?">

Так, саме так це задумано. Зміна записується у файл оголошення контенту у вашій кодовій базі та відображається у звичайному diff git.

</Question>
<Question title="Редактор показує порожню сторінку або відмовляється завантажувати сайт. Що перевірити?">

Редактор відображає додаток в iframe, тому ваша політика Content Security Policy (CSP) повинна дозволяти адресу редактора в директиві `frame-ancestors`. Також перевірте, чи запущені обидва сервери.

Вашому застосунку також потрібен пакет `@intlayer/editor` для зв'язку з редактором. Це необов'язкова залежність пакетів для фреймворків (`react-intlayer`, `vue-intlayer`…), яка встановлюється за замовчуванням. Якщо ви встановлюєте пакети без необов'язкових залежностей (наприклад, `npm install --omit=optional`), додайте його самостійно: `npm install @intlayer/editor`.

</Question>
<Question title="Чи можна використовувати візуальний редактор у продакшні?">

Він створений для середовищ розробки та стейджингу, де допустима перезбірка після редагування. Для редагування контенту на живих сайтах рекомендується [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Question>
<Question title="Яка вартість візуального редактора? Чи не є він надлишковим, якщо він мені не потрібен?">

Візуальний редактор Intlayer має **нульову вартість** для вашого застосунку, якщо він не налаштований. Додаткова логіка завантажується лише тоді, коли вона явно увімкнена та необхідна.

Навіть якщо він увімкнений, вплив є надзвичайно малим (+5 кБ, завантажується динамічно лише під час активації), оскільки основна логіка обробляється серверним редактором на [studio.intlayer.org](https://studio.intlayer.org) або через пакет `intlayer-editor`. Якщо вам потрібне просте рішення для перекладу без візуального редагування, Intlayer не створює жодних накладних витрат для вашого застосунку.

</Question>
<Question title="Чи є візуальний редактор безкоштовним?">

Так. Візуальний редактор є частиною відкритого проекту під ліцензією Apache 2.0, включно з комерційним використанням. Платною послугою є лише хмарна [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), яку також можна [розгорнути самостійно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [розгорнути самостійно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>
