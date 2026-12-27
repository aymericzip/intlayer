---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Міграція з @nuxtjs/i18n на Intlayer"
description: "Покроково перенесіть застосунок Nuxt з @nuxtjs/i18n на Intlayer, почавши з адаптера @intlayer/nuxtjs-i18n, щоб нічого не зламати."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Міграція з @nuxtjs/i18n на Intlayer

## Чому мігрувати з @nuxtjs/i18n на Intlayer?

<AccordionGroup>
<Accordion header="Розмір bundle">

Завантажуйте лише той контент, який потрібен сторінці, а не JSON-файли цілком. Intlayer допомагає **зменшити розмір вашого bundle та сторінок на величину до 50%**.

</Accordion>
<Accordion header="Зручність обслуговування">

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

Використовуйте автоматизацію для перекладу в вашому CI/CD конвеєрі, використовуючи LLM на ваш вибір за вартістю вашого постачальника AI. Intlayer також пропонує **компілятор** для автоматизації вилучення вмісту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) для допомоги **перекладу на фоні**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення масивних JSON файлів до компонентів може привести до проблем з продуктивністю та реактивністю. Intlayer оптимізує завантаження вашого вмісту під час збірки.

</Accordion>
<Accordion header="Масштабування з не-розробниками">

**[Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) на власному сервері** та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)** дають змогу перекладачам, копірайтерам і колегам керувати багатомовним контентом у **реальному часі**. Контент можна зберігати локально, віддалено або і так, і так.

- [редактор з візуалізацією](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Стратегії міграції

Оскільки `@nuxtjs/i18n` використовує `vue-i18n` під капотом, існує дві взаємодоповнюючі стратегії для міграції на Intlayer:

1. **Адаптер сумісності (рекомендовано для наявних застосунків)**: встановіть `@intlayer/nuxtjs-i18n`, який містить `@intlayer/vue-i18n` і `nuxt-intlayer`. Він надає **той самий API**, що й `@nuxtjs/i18n`, але перекладає за допомогою Intlayer. Ваші `$t`, `useI18n()` і маршрутизація Nuxt залишаються без змін; змінюється лише модуль.

2. **Повна міграція**: Поступово замініть API `@nuxtjs/i18n` на нативні хуки Intlayer (`useIntlayer`) та розмістіть вміст у файлах `.content.ts` поряд із ваших компонентами.

Цей посібник охоплює **Стратегію 1** спочатку (drop-in compat adapter), а потім розглядає необов'язкову повну міграцію.

## Зміст

<TOC/>

## Швидка міграція

Наступні кроки це мінімум, необхідний для запуску вашого існуючого додатка Nuxt на Intlayer без змін коду в компонентах.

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

Вона знаходить `@nuxtjs/i18n` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/nuxtjs-i18n`
- переносить `@nuxtjs/i18n` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- додає модуль `@intlayer/nuxtjs-i18n` до `nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` містить `nuxt-intlayer` і `@intlayer/vue-i18n`. `@nuxtjs/i18n` можна залишити встановленим (`devDependencies`), прибравши його з конфігурації Nuxt.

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
      // відповідає синтаксису заповнювачів vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** зіставляє локаль зі шляхом до її JSON-файлу від кореня проєкту. Intlayer відстежує ці файли під час розробки. Опція `format: 'vue-i18n'` гарантує коректний розбір плейсхолдерів для `vue-i18n`.

</Step>
<Step number={4} title="Оновлення конфігурації Nuxt">

Замініть модуль `@nuxtjs/i18n` на `@intlayer/nuxtjs-i18n` у `nuxt.config.ts`. Він встановлює `nuxt-intlayer`, надає `$t` і `<NuxtLinkLocale>`, автоматично імпортує `useI18n()`, `useLocalePath()` та інші composables і створює аліас `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Замінює "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Більше не треба підтримувати конфігурацію i18n.** Словники компілюються під час **збірки**. Локалі, локаль за замовчуванням і маршрутизація беруться з `intlayer.config.ts` (`routing.mode` замінює `strategy`); ключ `i18n`, що залишився, ігнорується.

</Step>

</Steps>

На цьому швидка міграція завершена. Ваш додаток Nuxt тепер працює на Intlayer, зберігаючи всі `$t` та `useI18n()` без змін.

## Повна міграція

Наведені нижче кроки є необов'язковими та можуть виконуватися поступово. Вони розблоковують повний набір функцій Intlayer: візуальний редактор, Intlayer Studio, типізовані файли вмісту, переклад на базі штучного інтелекту та інше.

<Steps>
<Step number={5} title="Явне перейменування імпортів (необов'язково)" isOptional={true}>

Модуль створює аліас `#i18n` і автоматично імпортує `useI18n()`, але **не** створює аліас для `vue-i18n`. Якщо ваш код імпортує з `vue-i18n`, перейменуйте ці імпорти:

| Раніше                               | Після                                          |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

Це **drop-in replacements**, не потрібні жодні зміни до сигнатур викликів, аргументів або типів повернення.

</Step>
<Step number={6} title="Включення автоматизації перекладу на базі штучного інтелекту" isOptional={true}>

Після того, як Intlayer налаштовано, використовуйте його CLI для автоматичного заповнення відсутніх перекладів:

```bash packageManager="npm"
# Тест на відсутні перекладу (додати до CI)
npx intlayer test

# Заповнити відсутні перекладу за допомогою AI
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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> Див. [документацію CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для всіх доступних опцій.

- [документацію CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

</Step>

</Steps>

## Що можна видалити після міграції

Після встановлення compat adapter можна видалити наступний boilerplate:

| File / pattern                            | Чому це більше не потрібно                                                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `i18n` configurations in `nuxt.config.ts` | Модуль її ігнорує: локалі, локаль за замовчуванням і маршрутизація беруться з `intlayer.config.ts`.                                |
| `@nuxtjs/i18n` from `package.json`        | Замінено на `@intlayer/nuxtjs-i18n`. Це лише необов'язкова peer dependency заради типів.                                           |
| JSON language bundles (`locales/*.json`)  | JSON-бандли потрібні лише доти, доки їх читає правило контенту. Після переходу на файли `.content.ts` папку з JSON можна видалити. |

Крім того, Intlayer **знаходить усі файли `.content.ts` і `.content.json`** у вашій codebase (за замовчуванням будь-де в проєкті, крім `node_modules` і результатів збірки). Покладіть `my-component.content.ts` поруч з `MyComponent.vue`, і його буде враховано під час збірки: без налаштування, імпортів, реєстрації та центрального індексу.

## Налаштування TypeScript

Intlayer використовує module augmentation для надання повної TypeScript intellisense для ваших ключів перекладу. Переконайтеся, що ваш `tsconfig.json` включає автоматично згенеровані типи:

```json5 fileName="tsconfig.json"
{
  // ... Ваші існуючі конфігурації TypeScript
  "include": [
    // ... Ваші існуючі конфігурації TypeScript
    ".intlayer/**/*.ts", // Включіть автоматично згенеровані типи
  ],
}
```

Модуль Nuxt уже додає їх до tsconfig, згенерованого Nuxt.

## Конфігурація Git

Додайте згенерований Intlayer директорій до вашого `.gitignore`:

```plaintext fileName=".gitignore"
# Ігнорувати файли, генеровані Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Як перенести опцію strategy з @nuxtjs/i18n в Intlayer?">

Задайте `routing.mode` в `intlayer.config.ts`: `prefix_except_default` стає `'prefix-no-default'` (за замовчуванням), `prefix` стає `'prefix-all'`, а `no_prefix` стає `'no-prefix'`. Відповідника `prefix_and_default` немає, тому якщо ви на нього покладаєтеся, заплануйте перенаправлення.

</Question>

<Question title="Чи зберігаються мовні налаштування відвідувачів після відмови від @nuxtjs/i18n?">

За замовчуванням ні. `@nuxtjs/i18n` зазвичай зберігає їх у cookie `i18n_redirected`, а Intlayer читає `INTLAYER_LOCALE`. Щоб враховувати наявні cookies, назвіть свою в конфігурації: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Якщо ви змінювали `cookieKey`, використовуйте власну назву.

</Question>

<Question title="Чи потрібно змінювати імпорти #i18n та vue-i18n у Nuxt?">

Імпорти `#i18n` і далі працюють: модуль робить для них alias і автоматично імпортує `useI18n()`, `useLocalePath()` та `useSwitchLocalePath()`. Для `vue-i18n` alias він не робить, тому перейменуйте будь-який прямий імпорт з `vue-i18n` на `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Йдіть далі

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+vue.md)
