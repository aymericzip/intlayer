---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Початок роботи з Intlayer: i18n для будь-якого фреймворку"
description: "Перекладіть додаток на Next.js, React, Vue, Svelte, Angular, Astro або бекенд на Node.js за допомогою Intlayer. Подивіться, як виглядає код, і відкрийте посібник для свого фреймворку."
keywords:
  - Вступ
  - Початок роботи
  - Intlayer
  - Додаток
  - Пакети
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Документація

Тут ви знайдете все необхідне для інтеграції, налаштування та освоєння Intlayer для всіх ваших завдань з інтернаціоналізації (i18n), незалежно від того, чи працюєте ви з Next.js, React, Vite, Express або в іншому середовищі JavaScript.

## Вступ

### Що таке Intlayer?

Intlayer: бібліотека інтернаціоналізації (i18n) з відкритим кодом для додатків на JavaScript і TypeScript. Ви оголошуєте текст компонента у файлі поруч із ним, усіма мовами, і читаєте його одним хуком.

Intlayer також надає опціональний візуальний редактор, який дозволяє легко редагувати та управляти вашим контентом.

### Приклад використання

![Папка Home з компонентом Home.tsx і його файлом контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

Оголосіть текст компонента:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      uk: "Привіт, світе",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "uk": "Привіт, світе"
      }
    }
  }
}
```

Потім прочитайте його через `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Під час збірки Intlayer компілює файли контенту в типізовані словники, тож редактор коду підказує кожне поле. Подробиці: [як працює Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/how_works_intlayer.md).

### Чому Intlayer краще за альтернативи?

Порівняно з `next-intl` або `i18next`, Intlayer має такі вбудовані оптимізації:

<AccordionGroup>
<Accordion header="Розмір збірки (Bundle size)">

Замість того, щоб завантажувати масивні JSON-файли на свої сторінки, завантажуйте лише необхідний контент. Intlayer допомагає **скоротити розмір ваших збірок і сторінок до 50%**.

![Розмір бібліотеки в Next.js, gzip: 5,2 КіБ у next-intlayer, 12,2 у lingui, 13,2 у next-intl і 21,3 у next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Простота обслуговування (Maintainability)">

Локалізація контенту поруч із компонентами вашого додатка **полегшує обслуговування** великомасштабних додатків. Ви можете дублювати або видалити папку окремої функції без необхідності перевіряти всю кодову базу контенту. Крім того, Intlayer є **повністю типізованим (fully typed)**, щоб гарантувати точність вашого контенту.

</Accordion>
<Accordion header="AI Agent (ШІ Агенти)">

Спільне розміщення контенту **скорочує контекст, необхідний** для великих мовних моделей (LLMs). Intlayer також постачається з набором інструментів, таких як **CLI** для перевірки відсутніх перекладів, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** та **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**, щоб зробити процес розробки (DX) ще більш плавним для ШІ-агентів.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація (Automation)">

Використовуйте автоматизацію для перекладу у вашому CI/CD конвеєрі за допомогою обраної вами LLM за вартістю вашого провайдера ШІ. Intlayer також пропонує **компілятор (compiler)** для автоматизації вилучення контенту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), щоб допомогти **перекладати у фоновому режимі**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

![Команда npx intlayer fill перекладає заголовок англійською, французькою та іспанською](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="Продуктивність (Performance)">

Підключення масивних JSON-файлів до компонентів може призвести до проблем із продуктивністю та реактивністю. Intlayer оптимізує завантаження вашого контенту під час збірки (build time).

</Accordion>
<Accordion header="Масштабованість без участі розробників (Scaling with non-dev)">

Intlayer це більше, ніж просто i18n-рішення. Він надає **[візуальний редактор (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)**, який можна розгорнути самостійно (self-hosted), та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)**, щоб допомогти вам управляти вашим багатомовним контентом у **реальному часі**, роблячи співпрацю з перекладачами, копірайтерами та іншими членами команди безшовною. Контент може зберігатися локально та/або віддалено.

- [візуальний редактор (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Основні можливості

| Ви хочете                                                | Використовуйте                                                                                                                                                                                |
| :------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Дати перекладачам змогу редагувати текст прямо в додатку | [Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)                                                                                |
| Змінювати контент без нового деплою                      | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)                                                                                           |
| Перекласти відсутній контент за допомогою обраної LLM    | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)                                                                                              |
| Знайти відсутні переклади, локально або в CI             | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/testing.md)                                                                                               |
| Витягти текст із наявних компонентів                     | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) |
| Зберегти API `i18next`, `next-intl` або `vue-i18n`       | [Compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)                                                                                              |
| Перейти до файлу контенту й побачити переклади в IDE     | [Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)         |
| Дати ШІ-агенту документацію та команди                   | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)             |
| Знайти захардкоджений текст                              | [Плагін ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)                                                                                                      |
| Налаштувати локалі та роутинг, знайти команду            | [Конфігурація](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)             |

## Основні концепції

### Словник (Dictionary)

Організовуйте свій багатомовний контент поруч із кодом, щоб все було узгоджено та зручно для обслуговування.

- [Початок роботи](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)
- [Переклад (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md)
- [Множина (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)
- [Вибір (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/select.md)
- [Перелік (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md)
- [Умова (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/condition.md)
- [Стать (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md)
- [Вставка (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)
- [Вбудовування файлів (File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/file.md)
- [Вкладеність (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/html.md)
- [Отримання за допомогою функцій (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/function_fetching.md)
- [Валідація за схемою (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/schema.md)

### Середовища та інтеграції

Кожен посібник веде від встановлення до робочого багатомовного додатка.

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vinext.md)
- [Intlayer з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_next-intl.md)
- [Intlayer з next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_astro_lit.md)

#### Інші варіанти для фронтенду

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_storybook.md)

#### Бекенд

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_elysia.md)

## Участь у розробці та відгуки

Знайшли помилку або бракує посібника? Відкрийте issue чи pull request на [GitHub](https://github.com/aymericzip/intlayer).

## Поширені запитання

<FAQ>

<Question title="Для чого використовується Intlayer?">

Intlayer - це бібліотека інтернаціоналізації (i18n) для додатків на JavaScript та TypeScript. Ви оголошуєте вміст поруч із компонентом у файлі `.content.ts`, Intlayer компілює ці оголошення в типізовані словники під час збирання, а ваші компоненти читають їх через хук на зразок `useIntlayer`. Вона охоплює переклад, правила множини, стать, Markdown, маршрутизацію з урахуванням локалі, метадані SEO, переклад за допомогою штучного інтелекту та візуальний редактор для нетехнічних користувачів.

</Question>
<Question title="Скільки i18n додає до розміру бандла?">

У Next.js бібліотека важить 5,2 КБ (gzip) проти 13,2 КБ у `next-intl` і 21,3 КБ у `next-i18next` ([бенчмарк Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)). Решта припадає на ваш текст: завантажуйте по одній мові за допомогою [динамічних словників](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) і видаляйте невикористані поля опцією `purge` ([оптимізація бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)).

- [Динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Чи можу я мігрувати з i18next, next-intl або react-i18next без переписування моїх компонентів?">

Так. [Compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) надають той самий API, що й `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` і `Lingui`, але читають словники Intlayer. Ваші компоненти залишаються без змін. Щоб поступово перейти на `useIntlayer`, скористайтеся [посібниками з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration.md).

- [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [посібником з міграції з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md)
- [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. Вкажіть свої файли JSON або gettext PO у [правилі контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), і Intlayer читатиме та записуватиме їх на місці. У v9 використовуйте плагіни [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) і [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md). Файли `.content` теж можна розділити [за мовами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md).

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md) витягує текст із ваших компонентів і створює файл `.content` поруч із кожним.

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

[Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час кожної збірки. Текст, який існує лише в рантаймі, наприклад повідомлення API, усе одно потрібно оголошувати.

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
<Question title="Які є різні рішення для інтернаціоналізації додатків JavaScript?">

Ця галузь поділяється на три покоління:

- **Бібліотеки каталогів часу виконання (runtime)**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. Зрілі, але за замовчуванням без типів і завантажуються цілими namespace.
- **Бібліотеки повідомлень часу компіляції**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`. Бандли легші та є часткова типізація, але каталоги лишаються централізованими. `next-intl` потребує кроку витягування.
- **Бібліотеки з шаром контенту (Content layer)**: `Intlayer`. Типізація, tree shaking та інструменти редагування використовують ті самі файли контенту.

Див. [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [чому Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/interest_of_intlayer.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Які фреймворки підтримує Intlayer?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, Astro з усіма острівними фреймворками, React Native з Expo, Lynx, а на сервері - Express, Fastify, NestJS, Hono, Elysia та AdonisJS. Кожен має власний посібник у розділі [середовищ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/introduction.md).

- [середовищ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/introduction.md)

</Question>
<Question title="Чому варто оголошувати контент поруч із компонентом, а не в центральному файлі JSON?">

Три причини. Сторінка постачає лише ті записи, які відображають її компоненти, а не весь простір імен, тому бандл менший. Теку функції можна скопіювати чи видалити цілком, не залишаючи осиротілих ключів у спільному каталозі. І агент AI, який редагує компонент, знаходить його контент у тій самій теці. Див. [як працює Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/how_works_intlayer.md).

- [як працює Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/how_works_intlayer.md)

</Question>
<Question title="Як автоматично перекласти додаток за допомогою AI?">

Запустіть [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md). Команда перекладає відсутній контент через вашого ШІ-провайдера та ваш API-ключ. У [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md) додайте `--git-diff`, щоб перекладати лише те, що змінилося в гілці.

- [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
- [інтеграцію CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)

</Question>
<Question title="Як знайти відсутні переклади?">

Запустіть `npx intlayer test`. Команда повертає помилку, якщо в оголошеній локалі відсутній контент, завдяки чому неперекладений рядок ніколи не потрапить у продакшн. Розширення VS Code показує ці помилки прямо в редакторі, а плагін ESLint маркує неохоплені рядки правилом `no-raw-text`. Див. [тестування контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/testing.md).

- [Офіційне розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Плагін ESLint | Правила лінтингу для Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)
- [тестування контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/testing.md)

</Question>
<Question title="Чи обов'язково додавати локаль до URL?">

Ні. `routing.mode` приймає `"prefix-no-default"` (за замовчуванням: `/about` і `/fr/about`), `"prefix-all"`, `"no-prefix"` і `"search-params"`. Кожна мова також може мати [власний домен](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/custom_domains.md). У будь-якому разі `getMultilingualUrls` будує посилання `hreflang`. Див. [конфігурацію](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="Як перекладачі та редактори можуть працювати без доступу до коду?">

У [візуальному редакторі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) вони клікають на текст у запущеному додатку, і зміна записується у ваші файли контенту. В [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) контентом керують поза кодом, а [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) оновлює додаток без деплою.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [intlayer live: синхронізація контенту CMS у рантаймі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/live.md)

</Question>
<Question title="Чи є Intlayer безкоштовним та відкритим кодом?">

Так, за ліцензією Apache 2.0, включно з комерційними проєктами. Це стосується бібліотеки, CLI, компілятора та візуального редактора. Хмарна версія Intlayer Studio є опціональним платним сервісом, і її можна [розмістити в себе](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [розгорнути самостійно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>
