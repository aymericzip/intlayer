---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Міграція з i18next на Intlayer"
description: "Покроково перенесіть застосунок на JavaScript чи TypeScript з i18next на Intlayer, почавши з адаптера @intlayer/i18next, щоб нічого не зламати."
keywords:
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Міграція з i18next на Intlayer

## Чому варто перейти з i18next на Intlayer?

<AccordionGroup>
<Accordion header="Розмір bundle">

Завантажуйте лише той контент, який потрібен сторінці, а не цілі JSON-файли. Intlayer допомагає **зменшити розмір bundle та сторінок на 50%**.

</Accordion>
<Accordion header="Підтримуваність">

Контент з областю видимості **спрощує підтримку** великих застосунків: дублюйте або видаляйте папку фічі, не переглядаючи всю codebase контенту. Intlayer також **повністю типізований**, що допомагає зберігати контент точним.

Intlayer також має **найактивнішу розробку** в екосистемі i18n: швидкі виправлення, регулярні нові адаптери для фреймворків і core API, що вдосконалюється за відгуками з продакшену.

</Accordion>
<Accordion header="AI Agent">

Колокація контенту **зменшує контекст**, потрібний LLM. **CLI** для пошуку відсутніх перекладів, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** та **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)** також покращують досвід розробки з ШІ-агентами.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація">

Використовуйте автоматизацію для перекладу у вашому CI/CD pipeline, використовуючи LLM на ваш вибір за вартість вашого AI провайдера. Intlayer також пропонує **компілятор** для автоматизації вилучення контенту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) для допомоги в **перекладі у фоновому режимі**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення великих JSON-файлів до компонентів може привести до проблем із продуктивністю та реактивністю. Intlayer оптимізує завантаження контенту на етапі збірки.

</Accordion>
<Accordion header="Масштабування з не-розробниками">

**[Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) на власному сервері** та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)** дають змогу перекладачам, копірайтерам і колегам керувати багатомовним контентом у **реальному часі**. Контент можна зберігати локально, віддалено або і так, і так.

- [редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Стратегії міграції

Існують дві взаємодоповнюючі стратегії для міграції з `i18next` на Intlayer:

1. **Compat adapter (рекомендується для існуючих додатків)**: Встановіть `@intlayer/i18next`. Цей пакет надає **точно той самий API** як `i18next`, але делегує всю роботу перекладу Intlayer під капотом. Ви зберігаєте свої існуючі виклики `i18next.t()`, `i18next.changeLanguage()` та `createInstance()`, єдина зміна - це шлях імпорту та ініціалізація.

2. **Повна міграція**: Поступово замініть `i18next` API на нативні інструменти Intlayer та розмістіть вміст у файлах `.content.ts`.

Цей посібник спочатку охоплює **Стратегію 1** (drop-in compat adapter), а потім розглядає опціональну повну міграцію.

## Зміст

<TOC/>

## Швидка міграція

Наступні кроки це мінімум, необхідний для запуску вашого існуючого додатку `i18next` на Intlayer без змін коду.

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

Вона знаходить `i18next` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/i18next`
- переносить `i18next` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- додає `i18nextVitePlugin` до `vite.config.ts`
- не чіпає ваші маршрути, провайдери та layouts

З прапорцем `--interactive` можна також додати додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли, щоб завершити швидку міграцію.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть основні пакети Intlayer та адаптер сумісності:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Залиште `i18next` встановленим: адаптер вказує його як peer dependency і використовує його типи (достатньо `devDependencies`).

</Step>
<Step number={3} title="Налаштування Intlayer">

Команда `intlayer init` створює початковий файл `intlayer.config.ts`. Оновіть його, вказавши ваші поточні локалі, і спрямуйте правило контенту на ваші файли повідомлень:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Додайте всі ваші існуючі локалі тут
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // відповідає синтаксису заповнювачів i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** зіставляє локаль зі шляхом до її JSON-файлу від кореня проєкту. Intlayer відстежує ці файли під час розробки. Опція `format: 'i18next'` гарантує коректний розбір плейсхолдерів на кшталт `{{name}}`.

</Step>
<Step number={4} title="Оновлення псевдонімів bundler (необов'язково)">

Якщо ви використовуєте bundler (Vite, Webpack, esbuild), ви можете вінжектити псевдонім модуля, щоб `import ... from 'i18next'` автоматично розв'язувався на `@intlayer/i18next`. Це усуває необхідність вручну змінювати імпорти у вашій кодовій базі.

**Для Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` обгортає плагін `intlayer()` від `vite-intlayer` та додає
> псевдонім `i18next` → `@intlayer/i18next` за вас. Використання звичайного плагіна `intlayer()`
> від `vite-intlayer` компілює словники, але **не** додає цей псевдонім, ви
> тоді вручну перейменуєте імпорти на `@intlayer/i18next` (див. наступний крок).

</Step>

</Steps>

Це все для швидкої міграції. Ваш додаток тепер запускається на Intlayer, зберігаючи кожен імпорт та API `i18next`.

## Повна міграція

Наведені нижче кроки є необов'язковими і можуть виконуватися поступово. Вони розблоковують повний набір функцій Intlayer: візуальний редактор, Intlayer Studio, типізовані файли контенту, переклад на базі AI та багато іншого.

<Steps>
<Step number={5} title="Явне перейменування імпортів (необов'язково)" isOptional={true}>

Якщо ви вважаєте за потрібне зробити залежність явною у ваших вихідних файлах або якщо ви не використовуєте плагін bundler для створення псевдонімів імпортів, ви можете вручну перейменувати імпорти:

| До                                         | Після                                                |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

Це **прямі заміни**, жодних змін до підписів функцій, аргументів або типів повернення не потрібно.

</Step>
<Step number={6} title="Увімкнути автоматизацію перекладу на базі AI" isOptional={true}>

Після налаштування Intlayer використовуйте його CLI для автоматичного заповнення відсутніх перекладів:

```bash packageManager="npm"
# Тест на відсутні переклади (додати до CI)
npx intlayer test

# Заповнити відсутні переклади за допомогою AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Додайте конфігурацію AI до `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> Див. [документацію Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для всіх доступних опцій.

- [документацію Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

</Step>

</Steps>

## Що можна видалити після міграції

Після того як адаптер сумісності буде встановлений, наступний `i18next` шаблонний код можна видалити:

| Файл / pattern                           | Чому він більше не потрібен                                                                                                                                                         |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Intlayer ініціалізує все автоматично; немає кроку завантаження під час виконання. Залиште виклик, який задає опції на кшталт `defaultNS` чи `interpolation`: адаптер їх застосовує. |
| `i18next.use(...)`                       | Intlayer не використовує плагіни i18next, backends або детектори мови.                                                                                                              |
| JSON language bundles (`locales/*.json`) | JSON-бандли потрібні лише доти, доки їх читає правило контенту. Після переходу на файли `.content.ts` папку з JSON можна видалити.                                                  |

Крім того, Intlayer **знаходить усі файли `.content.ts` і `.content.json`** у вашій codebase (будь-де в проєкті, крім `node_modules` і результатів збірки). Покладіть `my-component.content.ts` поруч з `my-component.ts`, і його буде враховано під час збірки: без налаштування, імпортів, реєстрації та центрального індексу.

## Налаштування TypeScript

Intlayer використовує module augmentation для забезпечення повної TypeScript intellisense для ваших ключів перекладу. Переконайтеся, що ваш `tsconfig.json` включає автоматично згенеровані типи:

```json5 fileName="tsconfig.json"
{
  // ... Ваші існуючі конфігурації TypeScript
  "include": [
    // ... Ваші існуючі конфігурації TypeScript
    ".intlayer/**/*.ts", // Включіть автоматично згенеровані типи
  ],
}
```

## Git Configuration

Додайте згенерований Intlayer каталог до вашого `.gitignore`:

```plaintext fileName=".gitignore"
# Ігнорувати файли, згенеровані Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Чим замінити i18next-browser-languagedetector та i18next-http-backend після міграції?">

Нічого не потрібно завантажувати через HTTP: Intlayer компілює словники під час збирання. З визначенням мови інакше. Інстанс `@intlayer/i18next` стартує з `lng` або вашого `defaultLocale` і не запускає детектор. Зчитайте локаль відвідувача самостійно та передайте її в `i18next.changeLanguage()`.

</Question>

<Question title="Чому resources, передані в i18next.init(), ігноруються після міграції?">

Адаптер читає повідомлення зі скомпільованих словників Intlayer, тому `resources`, передані в `init()` чи `createInstance()`, ігноруються, а в консоль виводиться попередження. Вкажіть правилом контенту на JSON-файли, з яких формувалися `resources`, а потім приберіть цю опцію. Решту виклику `init()`, як-от `defaultNS` чи `interpolation`, залиште.

</Question>

<Question title="Як простори імен i18next відповідають словникам Intlayer?">

Один простір імен стає одним словником, тож `t('common:title')` читає поле `title` словника `common`. Якщо на простір імен припадає один файл, використовуйте шлях на кшталт `./src/locales/{{locale}}/{{key}}.json`. Якщо всі простори імен є ключами першого рівня одного файлу на локаль, залиште `splitKeys: true`. Див. [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md).

</Question>

<Question title="Чи можна мігрувати з i18next backend на Node.js без bundler?">

Так. Немає bundler, який міг би робити alias імпортів, тому перейменуйте `from 'i18next'` на `from '@intlayer/i18next'` у серверних файлах і виконайте `npx intlayer build` перед запуском сервера, щоб словники існували. В обробниках запитів `i18next.getFixedT(locale)` обмежує мову одним запитом.

</Question>

</FAQ>

## Йдіть далі

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
