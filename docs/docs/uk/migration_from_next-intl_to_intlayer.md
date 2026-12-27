---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Міграція з next-intl на Intlayer"
description: "Покроково перенесіть застосунок Next.js з next-intl на Intlayer, почавши з адаптера @intlayer/next-intl, щоб нічого не зламати."
keywords:
  - next-intl
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Перехід з next-intl на Intlayer

## Чому мігрувати з next-intl на Intlayer?

<AccordionGroup>
<Accordion header="Розмір bundle">

Завантажуйте лише той контент, який потрібен сторінці, а не цілі JSON-файли. У статичній збірці Next.js бібліотека `next-intlayer` важить **5,2 КіБ** у gzip проти 13,2 КіБ у `next-intl` ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)).

![Розмір бібліотек у gzip у статичній збірці Next.js: next-intlayer 5,2 КіБ, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

Використовуйте автоматизацію для перекладу в вашому CI/CD pipeline з допомогою LLM на ваш вибір за вартість вашого AI провайдера. Intlayer також пропонує **compiler** для автоматизації видобування вмісту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) для **перекладу у фоновому режимі**.

- [web платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення масивних JSON файлів до компонентів може призвести до проблем з продуктивністю та реактивністю. Intlayer оптимізує завантаження вашого вмісту на етапі збірки.

</Accordion>
<Accordion header="Масштабування без розробників">

**[Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) на власному сервері** та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)** дають змогу перекладачам, копірайтерам і колегам керувати багатомовним контентом у **реальному часі**. Контент можна зберігати локально, віддалено або і так, і так.

- [редактор видимості](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Стратегія міграції

Для наявного застосунку використовуйте **адаптер сумісності**. `@intlayer/next-intl` надає **точно такий самий API**, як `next-intl`, а переклад під капотом виконує Intlayer.

Залиште `useTranslations`, `getTranslations`, `NextIntlClientProvider` та решту: **змінюється лише шлях імпорту**, а не сигнатури викликів, пропси чи структура компонентів.

Пізніше можна по одному переводити файли в багатший формат `.content.ts`, щоб отримати візуальний редактор, Intlayer Studio та контент на рівні компонентів. Це необов'язково.

## Зміст

<TOC/>

## Швидка міграція

Наступні кроки це мінімум, необхідний для запуску вашого існуючого `next-intl` додатку на Intlayer без змін коду.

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

Вона знаходить `next-intl` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/next-intl`
- переносить `next-intl` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- обгортає `next.config.ts` у плагін адаптера
- не чіпає ваші маршрути, провайдери та layouts

З прапорцем `--interactive` можна також додати додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли, щоб завершити швидку міграцію.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть основні пакети Intlayer та адаптер сумісності `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Залиште `next-intl` встановленим: адаптер оголошує його як peer dependency та використовує його типи (достатньо `devDependencies`). Адаптер також відповідає за **URL-маршрутизацію** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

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
      // 'icu' відповідає синтаксису ICU заповнювачів next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** зіставляє локаль з її JSON-файлом від кореня проєкту. Під час розробки Intlayer стежить за цими файлами. `format: 'next-intl'` розбирає ICU-плейсхолдери, як-от `{name}` та `{count, plural, one {# item} other {# items}}`.

> Для повного переліку параметрів конфігурації дивіться [документацію конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документацію конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={4} title="Додайте плагін Intlayer до Next.js">

Обгорніть вашу існуючу конфігурацію Next.js за допомогою `createNextIntlPlugin` із `@intlayer/next-intl/plugin`. Цей wrapper складає `withIntlayer` **та** реєструє псевдоніми `next-intl` → `@intlayer/next-intl` для вас:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* ваші існуючі параметри конфігурації */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` обгортає `withIntlayer`: визначає **Webpack** або **Turbopack**, стежить за контентом, компілює словники та **додає аліаси**, які під час збірки спрямовують ваші `import … from 'next-intl'`, зокрема `/server`, `/routing`, `/navigation` і `/middleware`, у `@intlayer/next-intl`. Змінювати вихідний код не потрібно.
>
> Зі звичайним `withIntlayer` з `next-intlayer/server` словники компілюються, але аліаси `next-intl` **не** додаються: перейменуйте імпорти самостійно (крок 5).

> **`getRequestConfig` і `loadMessages` більше не потрібні.** Intlayer компілює всі словники **під час збірки**, тому можна видалити `src/i18n.ts`, який завантажував JSON-бандли під час кожного запиту (залиште лише частини маршрутизації, якщо досі використовуєте `createNavigation`).

</Step>

</Steps>

Це все для швидкої міграції. Ваш додаток тепер працює на Intlayer, зберігаючи кожний `next-intl` імпорт та API незмінним.

> **Типізовані ключі перекладів.** Після компіляції словників імпортуйте `useTranslations` з `@intlayer/next-intl` та `getTranslations` з `@intlayer/next-intl/server` (див. крок 5), щоб типізувати їх за вашим контентом: IDE автодоповнює ключі, а хибні шляхи дають помилки TypeScript під час збірки. Незмінені імпорти з `next-intl` зберігають типи оригінальної бібліотеки. Інше налаштування не потрібне.
>
> ```tsx
> // Компонент клієнта, 'about' це зареєстрований ключ словника
> const t = useTranslations("about");
> t("counter.label"); // ✓ автоматичне доповнення
> t("does.not.exist"); // ✗ Помилка TypeScript
>
> // Серверний компонент
> const t = await getTranslations("about");
> t("counter.label"); // ✓ типізовано
> ```

## Повна міграція

Кроки, наведені нижче, є необов'язковими і можуть виконуватися поступово. Вони розблоковують повний набір функцій Intlayer: візуальний редактор, Intlayer Studio, типізовані файли вмісту, автоматизований переклад на основі AI та інше.

<Steps>
<Step number={5} title="Явне перейменування імпортів (опціонально)" isOptional={true}>

`createNextIntlPlugin()` уже створює аліас `next-intl` → `@intlayer/next-intl` у бандлері. Щоб зробити залежність явною у вихідному коді (і використовувати звичайний плагін `withIntlayer`), перейменуйте імпорти:

| До                                                    | Після                                                           |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Імпорти маршрутизації також мають версії в адаптері, перейменуйте їх так само. `createMiddleware` читає локалі з `intlayer.config.ts` і ігнорує свій аргумент:
>
> ```ts
> // Версії імпортів маршрутизації next-intl з адаптера
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` з `@intlayer/next-intl/routing` автоматично підставляє налаштування локалей з вашого `intlayer.config.ts`.

</Step>
<Step number={6} title="Увімкнути автоматизацію перекладу на основі AI" isOptional={true}>

Після настройки Intlayer ви можете використовувати його CLI для автоматичного заповнення відсутніх перекладів за допомогою LLM на ваш вибір:

```bash packageManager="npm"
# Перевірити відсутні переклади (додати до CI)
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

Додайте `OPENAI_API_KEY` (або ключ вашого переважного провайдера) до вашого файлу `.env`, потім розширьте ваш `intlayer.config.ts`:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

Після встановлення `@intlayer/next-intl` можна видалити наступний boilerplate код `next-intl`:

| Файл / шаблон                                      | Чому він більше не потрібен                                                                                                                                                           |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` → експорт `getRequestConfig`         | Intlayer компілює словники під час побудови; немає завантаження повідомлень на основі запиту. Тримайте файл лише якщо він також експортує помічники маршрутизації `createNavigation`. |
| Виклик `loadMessages()` / `getMessages()` в layout | `NextIntlClientProvider` з `@intlayer/next-intl` читає з скомпільованого виходу; властивість `messages` не потрібна.                                                                  |
| Імпорти `locales/{locale}/*.json` в layout         | JSON-бандли потрібні лише доти, доки їх читає правило контенту. Після переходу на файли `.content.ts` папку з JSON можна видалити.                                                    |

Крім того, Intlayer **знаходить усі файли `.content.ts` і `.content.json`** у вашій codebase (будь-де в проєкті, крім `node_modules` і результатів збірки). Покладіть `about.content.ts` поруч з `about/page.tsx`, і його буде враховано під час збірки: без налаштування, імпортів, реєстрації та центрального індексу.

## Налаштування TypeScript

Intlayer використовує module augmentation для забезпечення повної intellisense TypeScript для ваших ключів перекладу. Переконайтесь, що ваш `tsconfig.json` включає автоматично створені типи:

```json5 fileName="tsconfig.json"
{
  // ... Ваші існуючі конфігурації TypeScript
  "include": [
    // ... Ваші існуючі конфігурації TypeScript
    ".intlayer/**/*.ts", // Включити автоматично створені типи
  ],
}
```

## Git Configuration

Додайте згенерований Intlayer каталог до вашого `.gitignore`:

```plaintext fileName=".gitignore"
# Ігноруйте файли, створені Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Чи зміняться мої URL під час міграції з next-intl на Intlayer?">

Можуть. Middleware та навігаційні API адаптера дотримуються `routing.mode` в `intlayer.config.ts`. Значення за замовчуванням, `'prefix-no-default'`, відповідає `localePrefix: 'as-needed'`. У next-intl за замовчуванням `'always'`, тому задайте `mode: 'prefix-all'`, щоб зберегти `/en/about`. Для `'never'` використовуйте `'no-prefix'`.

</Question>

<Question title="Чому перенаправлення локалей next-intl перестали працювати після запуску intlayer init?">

У новій конфігурації застосунку, який уже має i18n бібліотеку, `intlayer init` записує `routing.enableProxy: false`. `createMiddleware` адаптера використовує proxy Intlayer, який тоді просто пропускає кожен запит. Приберіть цей рядок або задайте `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Як мігрувати локалізовані pathnames з next-intl?">

Перенесіть їх у `routing.rewrite`. Адаптер приймає `pathnames` для сумісності API, але не застосовує їх. Оголосіть кожен перекладений шлях за допомогою `nextjsRewrite` з `intlayer/routing`, використовуючи сегмент `[locale]` у своїх шаблонах. Див. [власні перезаписи URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/custom_url_rewrites.md).

</Question>

<Question title="Чи зберігається обрана відвідувачем мова після міграції з next-intl?">

За замовчуванням ні. next-intl зберігає вибір у cookie `NEXT_LOCALE`, а Intlayer читає `INTLAYER_LOCALE`. Middleware адаптера і далі записує `NEXT_LOCALE`, але щоб читати наявні cookies, назвіть її в конфігурації сховища: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Йти далі

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
