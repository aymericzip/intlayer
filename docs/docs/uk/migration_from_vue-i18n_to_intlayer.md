---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Міграція з vue-i18n на Intlayer"
description: "Покроково перенесіть застосунок Vue чи Nuxt з vue-i18n на Intlayer, почавши з адаптера @intlayer/vue-i18n, щоб нічого не зламати."
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Перехід з vue-i18n на Intlayer

## Чому перейти з vue-i18n на Intlayer?

<AccordionGroup>
<Accordion header="Розмір bundle">

Завантажуйте лише той контент, який потрібен сторінці, а не JSON-файли цілком. Нативна бібліотека `vue-intlayer` важить **5,3 КіБ** у gzip проти 27,3 КіБ у `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md)).

![Розмір бібліотеки (gzip): 5,3 КіБ у vue-intlayer, 27,3 КіБ у vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

Використовуйте автоматизацію для перекладу у вашому CI/CD pipeline, використовуючи LLM на ваш вибір за вартість вашого AI-провайдера. Intlayer також пропонує **компілятор** для автоматизації видобування контенту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) для допомоги в **перекладі у фоновому режимі**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення масивних JSON файлів до компонентів може призвести до проблем продуктивності та реактивності. Intlayer оптимізує завантаження вашого контенту під час збирання.

</Accordion>
<Accordion header="Масштабування з неробами">

**[Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) на власному сервері** та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)** дають змогу перекладачам, копірайтерам і колегам керувати багатомовним контентом у **реальному часі**. Контент можна зберігати локально, віддалено або і так, і так.

- [редактор з візуальним інтерфейсом](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Стратегії міграції

Існує дві взаємодоповнюючі стратегії для міграції з `vue-i18n` на Intlayer:

1. **Compat adapter (рекомендується для існуючих додатків)**: Встановіть `@intlayer/vue-i18n` (для Vue-компонентів). Цей пакет надає **абсолютно той самий API**, що й `vue-i18n`, але делегує всю роботу з перекладами Intlayer під капотом. Ви зберігаєте свої існуючі виклики `$t`, `useI18n()` та `<i18n-t>`, єдина зміна це шлях імпорту та ініціалізація.

2. **Повна міграція**: Поступово замініть API `vue-i18n` на нативні hook'и Intlayer (`useIntlayer`) та розташуйте контент у файлах `.content.ts` поруч з вашими компонентами.

Цей посібник спочатку охоплює **Strategy 1** (drop-in compat adapter), а потім проходить через опціональну повну міграцію.

## Table of Contents

<TOC/>

## Швидка міграція

Наступні кроки є мінімально необхідними для запуску вашого існуючого `vue-i18n` застосунку на Intlayer без змін коду в ваших компонентах.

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

Вона знаходить `vue-i18n` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/vue-i18n`
- переносить `vue-i18n` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- додає `vueI18nVitePlugin` до `vite.config.ts`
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Залиште `vue-i18n` встановленим: адаптер оголошує його як peer dependency та використовує його типи (достатньо `devDependencies`).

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** зіставляє локаль зі шляхом до її JSON-файлу від кореня проєкту. Intlayer відстежує ці файли під час розробки. Опція `format: 'vue-i18n'` гарантує коректний розбір плейсхолдерів для `vue-i18n`.

</Step>
<Step number={4} title="Додайте плагін Intlayer до вашого бундлера">

Обгорніть конфігурацію бандлера плагіном сумісності. Він підключає основний плагін Intlayer, стежить за контентом і **додає аліас модуля**, який під час збірки спрямовує ваші `import … from 'vue-i18n'` у `@intlayer/vue-i18n`. Змінювати вихідний код не потрібно.

**Для Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` обгортає плагін `intlayer()` з `vite-intlayer` і додає аліас `vue-i18n`. Звичайний плагін `intlayer()` компілює словники, але аліас **не** додає: тоді перейменуйте імпорти самі (крок 5).

**Для Nuxt:**

Якщо ви використовуєте `@nuxtjs/i18n`, замініть його на [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/nuxtjs-i18n.md), який містить `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Замінює "@nuxtjs/i18n"
});
```

> **Завантажувати повідомлення локалей не потрібно.** Intlayer компілює всі словники **під час збірки**. У застосунку Vue залиште `createI18n()` і `app.use(i18n)`: вони реєструють `$t`, `<i18n-t>` і `v-t`.

</Step>

</Steps>

На цьому швидка міграція завершена. Ваш застосунок тепер працює на Intlayer, при цьому зберігаючи кожен імпорт та API `vue-i18n`.

> **Типізовані ключі перекладів.** Після компіляції словників імпортуйте `useI18n` з `@intlayer/vue-i18n` (див. крок 5) і передайте опцію `namespace`, щоб типізувати його за вашим контентом: IDE автодоповнює ключі, а хибні шляхи дають помилки TypeScript під час збірки. Незмінені імпорти з `vue-i18n` зберігають типи оригінальної бібліотеки. Інше налаштування не потрібне.
>
> ```ts
> // 'about', зареєстрований ключ словника
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ автодоповнено
> t("does.not.exist"); // ✗ помилка TypeScript
> ```

## Повна міграція

Наведені нижче кроки є необов'язковими і можуть бути виконані поступово. Вони розблоковують повний набір функцій Intlayer: візуальний редактор, Intlayer Studio, типізовані файли контенту, автоматизований переклад на основі AI та інше.

<Steps>
<Step number={5} title="Явне перейменування імпортів (optional)" isOptional={true}>

`vueI18nVitePlugin()` уже створює аліас `vue-i18n` → `@intlayer/vue-i18n` у бандлері. Щоб зробити залежність явною у вихідному коді, перейменуйте імпорти:

| Before                                  | After                                             |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

Це **drop-in замінники**, змін у сигнатурах функцій, аргументах або типах повернення не потрібно.

</Step>
<Step number={6} title="Увімкніть автоматизацію перекладу на основі AI" isOptional={true}>

Після того як Intlayer налаштовано, використовуйте його CLI для автоматичного заповнення відсутніх перекладів:

```bash packageManager="npm"
# Перевірка на відсутні переклади (додати до CI)
npx intlayer test

# Заповнення відсутніх перекладів за допомогою AI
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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> Перегляньте [документацію Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для всіх доступних опцій.

- [документацію Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

</Step>

</Steps>

## Що можна видалити після міграції

Коли адаптер сумісності підключено, ось який boilerplate `vue-i18n` видалити, а який залишити:

| Файл / шаблон                            | Що робити                                                                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Опція `messages` у `createI18n()`        | Видаліть: словники компілюються під час збірки, `messages` лише fallback. Виклик `createI18n()` залиште.                                               |
| Реєстрація плагіна Vue (`app.use(i18n)`) | З адаптером залиште: вона реєструє `$t`, `<i18n-t>` і `v-t`. Після повного переходу на `useIntlayer` замініть на `app.use(intlayer)` з `vue-intlayer`. |
| JSON language bundles (`locales/*.json`) | JSON-бандли потрібні лише доти, доки їх читає правило контенту. Після переходу на файли `.content.ts` папку з JSON можна видалити.                     |

Крім того, Intlayer **знаходить усі файли `.content.ts` і `.content.json`** у вашій codebase (будь-де в проєкті, крім `node_modules` і результатів збірки). Покладіть `my-component.content.ts` поруч з `MyComponent.vue`, і його буде враховано під час збірки: без налаштування, імпортів, реєстрації та центрального індексу.

## Налаштування TypeScript

Intlayer використовує module augmentation для надання повної TypeScript intellisense для ваших ключів перекладу. Переконайтеся, що ваш `tsconfig.json` включає автоматично генеровані типи:

```json5 fileName="tsconfig.json"
{
  // ... Ваші існуючі конфігурації TypeScript
  "include": [
    // ... Ваші існуючі конфігурації TypeScript
    ".intlayer/**/*.ts", // Включіть автоматично генеровані типи
  ],
}
```

## Git конфігурація

Додайте створену Intlayer директорію до вашого `.gitignore`:

```plaintext fileName=".gitignore"
# Ігнорувати файли, згенеровані Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Чи обов'язково переходити на Composition API, щоб мігрувати з vue-i18n?">

Ні. `createI18n()` адаптера приймає `legacy: true` і реєструє `$t`, `$tc`, `$te`, `$d`, `$n` та `$i18n` для компонентів на Options API. Під час міграції можна залишити цей стиль і переводити компоненти на `useI18n()` або `useIntlayer`, коли ви їх переробляєте.

</Question>

<Question title="Чи можна мігрувати Vue-застосунок з vue-i18n на useIntlayer по одному компоненту?">

Так. З адаптером `app.use(i18n)` також встановлює Intlayer, тому компоненти з `$t` і компоненти, що викликають `useIntlayer` з `vue-intlayer`, працюють поруч. Переносьте по одному ключу першого рівня зі свого JSON у файл `.content.ts` і видаляйте його з JSON, щоб його оголошувало єдине джерело.

</Question>

<Question title="Чому зміни в опції messages функції createI18n ігноруються після міграції?">

Коли адаптер підключено, `messages` це лише fallback: контент береться зі словників, скомпільованих із ваших файлів. Редагуйте файл повідомлень, на який вказує ваше правило контенту, а потім приберіть опцію `messages` та її JSON-імпорти, які інакше залишилися б у бандлі.

</Question>

</FAQ>

## Йти далі

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+vue.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md)
