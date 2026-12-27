---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Міграція з svelte-i18n на Intlayer"
description: "Покроково перенесіть застосунок Svelte або SvelteKit з svelte-i18n на Intlayer. Stores $_, $date і $number продовжують працювати з compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Міграція з svelte-i18n на Intlayer

## Навіщо переходити з svelte-i18n на Intlayer?

<AccordionGroup>
<Accordion header="Розмір бандла">

Intlayer надсилає лише ті словники, які використовує кожна сторінка, а не цілі файли локалей. Нативна бібліотека `svelte-intlayer` важить **3,8 КіБ** у gzip проти 16,6 КіБ у `svelte-i18n`. У тому самому застосунку з 10 сторінок 10 мовами сторінка завантажує **42,7 КБ** JavaScript замість 55,9 КБ за розділеного динамічного завантаження та 62,2 КБ замість 106,3 КБ за статичного ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)). Ці цифри виміряно для нативного `svelte-intlayer`, а не для compat adapter.

![Розмір бібліотеки, виміряний на Svelte, у gzip: 3,8 КіБ у svelte-intlayer, 16,6 КіБ у svelte-i18n, 1,8 КіБ у paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Підтримуваність">

Словники **типізовані**: з `useIntlayer` хибний ключ або поле спричиняє помилку TypeScript. Ідентифікатори `$_` залишаються звичайними рядками. Контент можна розміщувати поруч із компонентами, які його використовують.

</Accordion>
<Accordion header="ШІ-агент">

Контент поруч із компонентами **зменшує потрібний контекст** для LLM. Intlayer постачається з **CLI** для пошуку відсутніх перекладів, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP-сервером](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** та **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**.

</Accordion>
<Accordion header="Автоматизація">

Перекладайте відсутні повідомлення в CI/CD-пайплайні за допомогою обраної вами LLM або у фоні через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

</Accordion>
<Accordion header="Масштабування з не-розробниками">

Intlayer надає self-hosted **[візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)** і **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)**, щоб перекладачі й копірайтери редагували контент у реальному часі.

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки з'явилися ці бібліотеки, прочитайте [історію i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md).

## Стратегії міграції

1. **Compat adapter (рекомендовано для наявних застосунків)**: встановіть `@intlayer/svelte-i18n`. Він надає той самий API, що й `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…), і віддає повідомлення зі словників Intlayer. ICU MessageFormat працює як раніше.
2. **Повна міграція**: поступово замінюйте stores svelte-i18n на `useIntlayer` з `svelte-intlayer` і файли `.content.ts` поруч із компонентами.

## Зміст

<TOC/>

## Швидка міграція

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

Вона знаходить `svelte-i18n` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/svelte-i18n`
- переносить `svelte-i18n` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- додає `svelteI18n()` до `vite.config.ts`
- не чіпає ваші маршрути, провайдери та layouts

З прапорцем `--interactive` можна також додати додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли, а потім переходьте до кроку 5. У правилі контенту задайте `format: "icu"`: наразі `init` записує `i18next`, і `{name}` виводиться як звичайний текст.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть пакети Intlayer та адаптер сумісності:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Залиште `svelte-i18n` встановленим (достатньо `devDependencies`): незмінені імпорти `svelte-i18n` беруть із нього типи TypeScript.

</Step>
<Step number={3} title="Налаштування Intlayer">

Спрямуйте правило контенту на ваші наявні файли перекладів. За одного файлу на namespace (`src/locales/en/home.json`) кожен файл стає словником:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` розв'язується в поле `title` словника `home`. Якщо ви використовуєте один файл на локаль (`src/locales/en.json`) із вкладеними namespaces, натомість вкажіть `content: ({ locale }) => \`./src/locales/${locale}.json\``: кожен ключ верхнього рівня стає словником.

</Step>
<Step number={4} title="Додавання Vite-плагіна">

`svelteI18n()` запускає збірку Intlayer і створює аліас `svelte-i18n` на `@intlayer/svelte-i18n`, без змін у вихідних файлах.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Для SvelteKit додайте `svelteI18n()` після `sveltekit()` у той самий масив `plugins`.

</Step>
<Step number={5} title="Спрощення налаштування i18n">

Залиште `init()`, але видаліть `register()` і `addMessages()`: повідомлення беруться зі словників Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Ваші компоненти продовжують працювати без змін:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Присвоєння `$locale = 'fr'` змінює мову і для stores svelte-i18n, і для `useIntlayer`.

## Повна міграція

<Steps>
<Step number={6} title="Явне перейменування імпортів (необов'язково)" isOptional={true}>

Vite-плагін уже налаштовує аліаси. Щоб зробити залежність явною:

| До                                           | Після                                                  |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Перенесення контенту у файли .content.ts" isOptional={true}>

Нові компоненти можуть використовувати нативний контент Intlayer поруч із наявними викликами svelte-i18n:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Увімкнення перекладу за допомогою ШІ" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

Заповнені переклади записуються назад у ваші JSON-файли. Налаштування ШІ описано в [документації CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

</Step>
</Steps>

## Що можна видалити після міграції

| Файл / шаблон                          | Чому більше не потрібен                                 |
| -------------------------------------- | ------------------------------------------------------- |
| Виклики `register()` / `addMessages()` | Словники компілює й завантажує Intlayer.                |
| `waitLocale()` перед рендерингом       | Повідомлення доступні одразу після встановлення локалі. |

## Налаштування TypeScript

Додайте згенеровані типи до `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Налаштування Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Чи можна й далі завантажувати деякі повідомлення під час виконання через register() із svelte-i18n?">

Так. Адаптер зберігає `register()`, `addMessages()` та `waitLocale()` для каталогів, що живуть поза Intlayer, наприклад повідомлень, отриманих із вашого API. Повідомленням із файлів вашого правила контенту жоден із них не потрібен, тож приберіть loaders, які імпортували ці файли.

</Question>

<Question title="Як перейти від одного файлу en.json до контенту на рівні компонентів у Svelte?">

Почніть із ``content: ({ locale }) => `./src/locales/${locale}.json` ``, щоб кожен ключ першого рівня став словником, а виклики `$_` залишилися такими самими. Потім переносьте по одному ключу у файл `.content.ts` поруч із його компонентом, читайте його через `useIntlayer` з `svelte-intlayer` і видаляйте ключ з усіх JSON-файлів.

</Question>

</FAQ>

## Go Further

- [Compat adapter для svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md)
- [Правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)
- [Intlayer з Vite та Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+svelte.md)
- [Intlayer з SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_svelte_kit.md)
- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
