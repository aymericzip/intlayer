---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Почему Intlayer? Преимущества перед другими i18n-библиотеками"
description: Узнайте о преимуществах и достоинствах использования Intlayer в ваших проектах. Поймите, почему Intlayer выделяется среди других фреймворков.
keywords:
  - Преимущества
  - Достоинства
  - Intlayer
  - Фреймворк
  - Сравнение
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Добавлен раздел почему именно Intlayer, а не альтернативы"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Выпуск компилятора"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Обновлена сравнительная таблица"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Почему вам стоит рассмотреть Intlayer?

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Что такое Intlayer?

**Intlayer**: это библиотека интернационализации (i18n), разработанная специально для JavaScript-разработчиков. Она позволяет объявлять ваш контент в любом месте вашего кода. Она преобразует объявления многоязычного контента в структурированные словари для простой интеграции в ваш код. Благодаря поддержке TypeScript, **Intlayer** делает вашу разработку более надежной и эффективной.

## Почему именно Intlayer, а не альтернативы?

В отличие от `next-intl` или `i18next`, в Intlayer эти оптимизации уже встроены:

<AccordionGroup>
<Accordion header="Размер сборки">

Страница загружает только используемый контент, а не целые JSON-файлы. Это **уменьшает бандл и страницы до 50%**.

![JavaScript, загружаемый на страницу, для 13 вариантов i18n в Next.js, static и scoped dynamic: от 145,2 КБ с next-intlayer до 281,4 КБ с tolgee, против 144,3 КБ без i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Удобство поддержки">

Контент изолирован по фичам, что **упрощает поддержку** больших приложений: копируйте или удаляйте папку, не просматривая весь контент. К тому же Intlayer **полностью типизирован**, поэтому контент остаётся корректным.

</Accordion>
<Accordion header="ИИ-агенты">

Колокация контента **сокращает контекст**, нужный большой языковой модели (LLM). ИИ-агентам также доступны **CLI** для поиска пропущенных переводов, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)** и **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Accordion>
<Accordion header="Функциональность">

Возможности, которых нет у других i18n-решений: [поддержка Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md), [загрузка внешнего контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/function_fetching.md), [загрузка контента из файлов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md), [обновление контента на лету](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md), [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) и другое.

- [поддержка Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)
- [загрузка внешнего контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/function_fetching.md)
- [загрузка контента из файлов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md)
- [живое обновление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md)
- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Автоматизация">

Переводите в CI/CD-пайплайне с любой LLM по цене вашего ИИ-провайдера. **Компилятор** извлекает контент автоматически, а [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) помогает **переводить в фоне**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Производительность">

Подключение больших JSON-файлов к компонентам может снижать производительность и реактивность. Intlayer оптимизирует загрузку контента на этапе сборки.

</Accordion>
<Accordion header="Масштабирование работы с не-разработчиками">

Self-hosted **[визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)** и **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)** позволяют переводчикам, копирайтерам и коллегам управлять контентом в **реальном времени**. Контент хранится локально, удалённо или и там и там.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Кросс-фреймворк архитектура">

Используете несколько фреймворков (React, React Native, Vue, Angular, Svelte и т. д.)? Intlayer даёт **единый синтаксис и реализацию для основных frontend-фреймворков**, а объявления контента можно делить между дизайн-системой, приложениями и бэкендом.

</Accordion>
</AccordionGroup>

## Зачем был создан Intlayer?

Intlayer решает общую проблему i18n-библиотек вроде `next-intl`, `react-i18next`, `react-intl`, `next-i18next` и `vue-i18n`: они управляют контентом в одном центральном месте. Например:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Или здесь с использованием пространств имен:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Такая архитектура замедляет разработку и усложняет поддержку codebase:

1. **Для каждого нового созданного компонента вам необходимо:**
   - Создать новый ресурс/пространство имен в папке `locales`
   - Не забыть импортировать новое пространство имен на вашей странице
   - Перевести контент (часто вручную копируя и вставляя ответы от ИИ-сервисов)

2. **При любом изменении ваших компонентов вам необходимо:**
   - Найти связанный ресурс/пространство имен (далеко от компонента)
   - Перевести контент
   - Убедиться, что ваш контент обновлен для всех языковых локалей
   - Убедиться, что ваше пространство имен не содержит неиспользуемых ключей/значений
   - Убедиться, что структура ваших JSON-файлов одинакова для всех языков

Профессиональные проекты часто подключают платформу локализации для управления переводами, и с ростом проекта это становится дорого.

Intlayer изолирует контент по компонентам и хранит его рядом с компонентом, как это часто делают с CSS (`styled-components`), типами, документацией (`storybook`) или юнит-тестами (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Этот подход позволяет:

1. **Увеличить скорость разработки**
   - Файлы `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` могут быть созданы с помощью расширения для VSCode
   - Инструменты автодополнения с ИИ в вашей IDE (такие как GitHub Copilot) могут помочь вам объявлять контент, сокращая ручное копирование и вставку

2. **Очистить вашу кодовую базу**
   - Уменьшить сложность
   - Повысить удобство поддержки

3. **Легче дублировать ваши компоненты и связанный с ними контент (Пример: компоненты входа/регистрации и т. д.)**
   - Ограничивая риск влияния на контент других компонентов
   - Копируя и вставляя ваш контент из одного приложения в другое без внешних зависимостей

4. **Избежать захламления кодовой базы неиспользуемыми ключами/значениями для неиспользуемых компонентов**
   - Если вы не используете компонент, Intlayer не будет импортировать связанный с ним контент
   - Если вы удалите компонент, вы легче вспомните о необходимости удалить связанный с ним контент, так как он будет находиться в той же папке

5. **Снизить когнитивную нагрузку на ИИ-агентов для объявления многоязычного контента**
   - ИИ-агенту не придется сканировать всю кодовую базу, чтобы понять, куда внедрить ваш контент
   - Переводы могут легко выполняться инструментами автодополнения с ИИ в вашей IDE (такими как GitHub Copilot)

6. **Оптимизировать производительность загрузки**
   - Если компонент загружается лениво (lazy-loaded), связанный с ним контент будет загружен в то же время

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Дополнительные возможности Intlayer

| Возможность                                                                                                                     | Описание                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Поддержка множества фреймворков**<br><br>Работает со всеми основными фреймворками и библиотеками, включая Next.js, React, Vite, Vue.js, Nuxt, Preact, Express и другие.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Управление контентом на JavaScript**<br><br>Определяйте и управляйте контентом с гибкостью JavaScript.<br><br> - [Объявление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Компилятор**<br><br>Извлекает контент из компонентов и генерирует файлы словарей.<br><br> - [Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Файл объявления контента для каждого языка**<br><br>Объявите контент один раз, до автогенерации, и разрабатывайте быстрее.<br><br> - [Файл объявления контента для каждого языка](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Типобезопасная среда**<br><br>TypeScript ловит ошибки в контенте и коде, а IDE подсказывает автодополнение.<br><br> - [Настройка TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Упрощенная настройка**<br><br>Старт с минимальной конфигурацией. Интернационализация, роутинг, ИИ, сборка и обработка контента настраиваются.<br><br> - [Изучить интеграцию с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Упрощенное получение контента**<br><br>Один hook возвращает весь контент без вызова `t` на каждую строку.<br><br> - [Интеграция с React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Согласованная реализация серверных компонентов**<br><br>Клиентские и серверные компоненты Next.js используют один и тот же код, без передачи функции `t`.<br><br> - [Серверные компоненты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Организованная кодовая база**<br><br>1 компонент = 1 словарь в той же папке: переводы легко найти и поддерживать.<br><br> - [Как работает Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Улучшенная маршрутизация**<br><br>Полная поддержка роутинга, включая сложные структуры, для Next.js, React, Vite, Vue.js и т. д.<br><br> - [Изучить интеграцию с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Поддержка Markdown**<br><br>Импортируйте локальные файлы и удалённый Markdown для мультиязычных страниц (политики конфиденциальности, документация) и читайте метаданные Markdown в коде.<br><br> - [Файлы контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md)                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Бесплатный визуальный редактор и Intlayer Studio**<br><br>Редакторы контента работают в бесплатном визуальном редакторе и Intlayer Studio без платформы локализации. Синхронизируйте контент через Git или перенесите его частично или полностью в Intlayer Studio.<br><br> - [Редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Контент с поддержкой Tree-shaking**<br><br>Загружает контент по компонентам и не включает неиспользуемый в бандл. Поддерживает lazy loading.<br><br> - [Оптимизация сборки приложения](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Статический рендеринг**<br><br>Не блокирует статический рендеринг.<br><br> - [Интеграция с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Перевод с помощью ИИ**<br><br>Переведите сайт на 231 язык в один клик с собственным ИИ-провайдером и API-ключом.<br><br> - [Интеграция CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md) <br> - [Автозаполнение](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/autoFill.md)                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Интеграция с MCP-сервером**<br><br>MCP-сервер (Model Context Protocol) для управления контентом и i18n-процессами из IDE.<br><br> - [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Расширение VSCode**<br><br>Управляйте контентом и переводами, собирайте словари, переводите и не только.<br><br> - [Расширение VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Совместимость**<br><br>Работает с react-i18next, next-i18next, next-intl и react-intl.<br><br> - [Intlayer и react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_react-intl.md) <br> - [Intlayer и next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-intl.md) <br> - [Intlayer и next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-i18next.md) <br> - [Адаптеры совместимости Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) |
| Тестирование отсутствующих переводов (CLI/CI)                                                                                   | ✅ CLI: npx intlayer content test (аудит, подходящий для CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## Сравнение Intlayer с другими решениями

| Возможность                                      | `intlayer`                                                                                                                                     | `react-i18next`                                                                                                      | `react-intl` (FormatJS)                                                                                                                          | `lingui`                                                              | `next-intl`                                                                   | `next-i18next`                                                                                                       | `vue-i18n`                                                          |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Переводы рядом с компонентами**                | ✅ Да, контент размещается вместе с каждым компонентом                                                                                         | ❌ Нет                                                                                                               | ❌ Нет                                                                                                                                           | ❌ Нет                                                                | ❌ Нет                                                                        | ❌ Нет                                                                                                               | ✅ Да, при использовании `Single File Components` (SFC)             |
| **Интеграция с TypeScript**                      | ✅ Продвинутая, автоматически генерируемые строгие типы                                                                                        | ⚠️ Базовая; требуется дополнительная настройка для безопасности                                                      | ✅ Хорошая, но менее строгая                                                                                                                     | ⚠️ Типизация требует настройки                                        | ✅ Хорошая                                                                    | ⚠️ Базовая                                                                                                           | ✅ Хорошая (типы доступны; безопасность ключей требует настройки)   |
| **Обнаружение отсутствующих переводов**          | ✅ Подсветка ошибок в TypeScript и ошибки/предупреждения при сборке                                                                            | ⚠️ В основном резервные строки во время выполнения                                                                   | ⚠️ Резервные строки                                                                                                                              | ⚠️ Требуется дополнительная настройка                                 | ⚠️ Резервные строки во время выполнения                                       | ⚠️ Резервные строки во время выполнения                                                                              | ⚠️ Резервные строки/предупреждения (настраиваемые)                  |
| **Насыщенный контент (JSX/Markdown/компоненты)** | ✅ Прямая поддержка                                                                                                                            | ⚠️ Ограничено / только интерполяция                                                                                  | ⚠️ Синтаксис ICU, не настоящий JSX                                                                                                               | ⚠️ Ограничено                                                         | ❌ Не предназначено для сложных узлов                                         | ⚠️ Ограничено                                                                                                        | ⚠️ Ограничено (компоненты через `<i18n-t>`, Markdown через плагины) |
| **Перевод с помощью ИИ**                         | ✅ Да, поддерживает несколько ИИ-провайдеров. Используется с вашими собственными API-ключами. Учитывает контекст приложения и область контента | ❌ Нет                                                                                                               | ❌ Нет                                                                                                                                           | ❌ Нет                                                                | ❌ Нет                                                                        | ❌ Нет                                                                                                               | ❌ Нет                                                              |
| **Визуальный редактор**                          | ✅ Да, локальный визуальный редактор + опциональный Intlayer Studio; можно вынести контент кодовой базы; встраиваемый                          | ❌ Нет / доступно через сторонние платформы локализации                                                              | ❌ Нет / доступно через сторонние платформы локализации                                                                                          | ❌ Нет / доступно через сторонние платформы локализации               | ❌ Нет / доступно через сторонние платформы локализации                       | ❌ Нет / доступно через сторонние платформы локализации                                                              | ❌ Нет / доступно через сторонние платформы локализации             |
| **Маршрутизация с локализацией**                 | ✅ Да, поддерживает локализованные пути прямо из коробки (работает с Next.js и Vite)                                                           | ⚠️ Не встроенная, требуются плагины (например, `next-i18next`) или кастомный роутер                                  | ❌ Нет, только форматирование сообщений, маршрутизация вручную                                                                                   | ⚠️ Не встроенная, требуются плагины или ручная настройка              | ✅ Встроенная, App Router поддерживает сегмент `[locale]`                     | ✅ Встроенная                                                                                                        | ❌ Не предоставляется (Nuxt i18n предоставляет)                     |
| **Динамическое создание маршрутов**              | ✅ Да                                                                                                                                          | ⚠️ Плагины/экосистема или ручная настройка                                                                           | ❌ Не предоставляется                                                                                                                            | ⚠️ Плагины/вручную                                                    | ✅ Да                                                                         | ✅ Да                                                                                                                | ❌ Не предоставляется (Nuxt i18n предоставляет)                     |
| **Множественные формы (Pluralization)**          | ✅ `plural()` (CLDR), `enu()`                                                                                                                  | ✅ Настраиваемая (плагины вроде i18next-icu)                                                                         | ✅ (ICU)                                                                                                                                         | ✅ (ICU/messageformat)                                                | ✅ Хорошая                                                                    | ✅ Хорошая                                                                                                           | ✅ Встроенные правила множественного числа                          |
| **Форматирование (даты, числа, валюты)**         | ✅ Оптимизированные форматировщики (Intl под капотом)                                                                                          | ⚠️ Через плагины или пользовательское использование Intl                                                             | ✅ Форматировщики ICU                                                                                                                            | ✅ Хелперы ICU/CLI                                                    | ✅ Хорошее (хелперы Intl)                                                     | ✅ Хорошее (хелперы Intl)                                                                                            | ✅ Встроенные форматировщики дат/чисел (Intl)                       |
| **Формат контента**                              | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                     | ⚠️ .json                                                                                                             | ✅ .json, .js                                                                                                                                    | ⚠️ .po, .json                                                         | ✅ .json, .js, .ts                                                            | ⚠️ .json                                                                                                             | ✅ .json, .js                                                       |
| **Поддержка ICU**                                | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                              | ⚠️ Через плагин (i18next-icu)                                                                                        | ✅ Да                                                                                                                                            | ✅ Да                                                                 | ✅ Да                                                                         | ⚠️ Через плагин (`i18next-icu`)                                                                                      | ⚠️ Через пользовательский форматировщик/компилятор                  |
| **SEO-помощники (hreflang, sitemap)**            | ✅ Встроенные инструменты: хелперы для sitemap, robots.txt, метаданных                                                                         | ⚠️ Плагины сообщества/вручную                                                                                        | ❌ Не является ядром                                                                                                                             | ❌ Не является ядром                                                  | ✅ Хорошо                                                                     | ✅ Хорошо                                                                                                            | ❌ Не является ядром (Nuxt i18n предоставляет хелперы)              |
| **Экосистема / Сообщество**                      | ⚠️ Меньше, но быстро растет и активно реагирует                                                                                                | ✅ Самая большая и зрелая                                                                                            | ✅ Большая                                                                                                                                       | ⚠️ Меньше                                                             | ✅ Средний размер, с акцентом на Next.js                                      | ✅ Средний размер, с акцентом на Next.js                                                                             | ✅ Большая в экосистеме Vue                                         |
| **Серверный рендеринг & Серверные компоненты**   | ✅ Да, оптимизировано для SSR / React Server Components                                                                                        | ⚠️ Поддерживается на уровне страниц, но необходимо передавать t-функции по дереву для дочерних серверных компонентов | ⚠️ Поддерживается на уровне страниц с дополнительной настройкой, но необходимо передавать t-функции по дереву для дочерних серверных компонентов | ✅ Поддерживается, требуется настройка                                | ✅ `useTranslations` / `getTranslations` (Server Components)                  | ⚠️ Поддерживается на уровне страниц, но необходимо передавать t-функции по дереву для дочерних серверных компонентов | ✅ SSR через Nuxt/Vue SSR (без RSC)                                 |
| **Tree-shaking (загрузка только нужного)**       | ✅ Да, для каждого компонента при сборке через плагины Babel/SWC                                                                               | ⚠️ Обычно загружает все (можно улучшить с помощью пространств имен/разделения кода)                                  | ⚠️ Обычно загружает все                                                                                                                          | ❌ Не является поведением по умолчанию                                | ⚠️ Частично                                                                   | ⚠️ Частично                                                                                                          | ⚠️ Частично (с разделением кода/ручной настройкой)                  |
| **Ленивая загрузка (Lazy loading)**              | ✅ Да, для каждой локали / для каждого словаря                                                                                                 | ✅ Да (например, бэкенды/пространства имен по запросу)                                                               | ✅ Да (раздельные бандлы для локалей)                                                                                                            | ✅ Да (динамический импорт каталогов)                                 | ✅ Да (для каждого маршрута/локали), требуется управление пространствами имен | ✅ Да (для каждого маршрута/локали), требуется управление пространствами имен                                        | ✅ Да (асинхронные сообщения локали)                                |
| **Удаление неиспользуемого контента**            | ✅ Да, для каждого словаря при сборке                                                                                                          | ❌ Нет, только через ручное сегментирование пространств имен                                                         | ❌ Нет, все объявленные сообщения объединяются                                                                                                   | ✅ Да, неиспользуемые ключи обнаруживаются и отбрасываются при сборке | ❌ Нет, можно управлять вручную с помощью пространств имен                    | ❌ Нет, можно управлять вручную с помощью пространств имен                                                           | ❌ Нет, возможно только с помощью ручной ленивой загрузки           |
| **Управление крупными проектами**                | ✅ Поощряет модульность, отлично подходит для дизайн-систем                                                                                    | ⚠️ Требуется хорошая файловая дисциплина                                                                             | ⚠️ Центральные каталоги могут стать большими                                                                                                     | ⚠️ Может стать сложным                                                | ✅ Модульное с настройкой                                                     | ✅ Модульное с настройкой                                                                                            | ✅ Модульное с настройкой Vue Router/Nuxt i18n                      |

## Звезды на GitHub

Звёзды GitHub отражают популярность, доверие сообщества и долгосрочную актуальность. Они не измеряют техническое качество, но показывают, сколько разработчиков считают проект полезным, следят за ним и могут его внедрить. Это помогает сравнивать интерес и рост экосистемы.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Активность коммитов

Звёзды показывают популярность. Коммиты показывают, сколько работы вкладывается в проект. На момент написания у Intlayer около 7 500 коммитов: больше, чем у большинства сравниваемых здесь библиотек, и примерно в 5 раз больше, чем у `next-intl` или `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer это монорепозиторий, поэтому в счёт входят все пакеты для фреймворков, CLI и документация. Считайте коммиты показателем активности, а не качества.

## Загрузки npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Загрузки играют на руку старым решениям: библиотеку, выпущенную годы назад, по-прежнему устанавливает каждый проект, выбравший её тогда, каждый запуск CI и каждый зависящий от неё package. Это число измеряет скорее инерцию, чем новый выбор.

ИИ-ассистенты усиливают эффект. `next-intl`, `i18next` и `vue-i18n` широко представлены в их обучающем коде, поэтому они предлагают их по умолчанию, не сравнивая альтернативы, и каждая подсказка подпитывает следующую. Сравнивайте по бенчмарку, а не по загрузкам.

## Совместимость

`intlayer` может управлять и вашими namespaces `react-intl`, `react-i18next`, `next-intl`, `next-i18next` и `vue-i18n`: объявляйте контент в формате своей библиотеки, а Intlayer сгенерирует namespaces там, где нужно (например, `/messages/{{locale}}/{{namespace}}.json`).

Чтобы сохранить API текущей библиотеки, используйте **compat-адаптеры**: пакеты с тем же API, что у `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` и других, но на словарях Intlayer. Вы мигрируете постепенно, не переписывая код. См. [документацию по compat-адаптерам](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md).

- [документацию по адаптерам совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Какие существуют решения для интернационализации приложения на JavaScript?">

Сосуществуют три поколения:

- **Библиотеки каталогов времени выполнения**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`, `svelte-i18n`. Пространства имён JSON, загружаемые во время выполнения. Зрелые, независимые от фреймворка, нетипизированные и поставляемые на страницу целиком.
- **Библиотеки сообщений времени компиляции**: `Lingui`, `Paraglide` и `next-intl` или `react-intl` с этапом извлечения. Лучшее поведение бандла и частичная типизация, всё ещё централизованный каталог.
- **Библиотеки слоя контента**: `Intlayer`. Контент объявляется и компилируется по компонентам, поэтому типизация, tree-shaking, инструменты редактирования и ИИ-перевод - всё берётся из одних объявлений.

</Question>
<Question title="Насколько i18n увеличивает размер моего бандла?">

Намного меньше, чем конфигурация на namespaces: страница никогда не загружает каталог, который не отображает. Разметка, отрендеренная на сервере, получает контент на сервере, а компилятор при сборке заменяет вызовы `useIntlayer` ровно теми записями словаря, которые использует компонент, отбрасывая неиспользуемые ключи и языки. [Динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md) разделяют остальное по локалям. По сравнению с обычными альтернативами бандл и страницы меньше до 50%. См. [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md) и [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md).

- [Динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)

</Question>
<Question title="Могу ли я мигрировать с `i18next`, `next-intl` или `react-i18next`, не переписывая свои компоненты?">

Да, двумя способами. Переносите контент постепенно по [руководству по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md) или [руководству по миграции с next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md). Или сохраните текущий API: [compat-адаптеры](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) повторяют API `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` и `Lingui` на словарях Intlayer. Меняются импорты, а не код компонентов.

- [руководства по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)
- [руководства по миграции с next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md)
- [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Могу ли я сохранить свои существующие файлы переводов JSON?">

Да. Укажите на них [правило контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), например `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Ваши файлы остаются источником истины, и переводы записываются обратно в них. Каталоги gettext `.po` работают так же, а [файлы по локалям](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md) позволяют разделить контент по языкам, а не хранить все локали в одном файле. [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) и [плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md) ещё работают в v10, но объявлены устаревшими и будут удалены в одной из следующих версий.

- [правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)
- [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)
- [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md)
- [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)

</Question>
<Question title="Должен ли я переносить свой контент ключ за ключом?">

Нет. `npx intlayer extract` выносит пользовательские строки из исходных файлов в `.content`-файл рядом с каждым, и вы проверяете diff, а не копируете строки вручную. См. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

Для полной автоматизации [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) делает то же при сборке для JSX, TSX, Vue и Svelte, перегенерируя словари при каждом изменении, без ключей для поддержки. Он основан на статическом анализе, поэтому строки, существующие только в runtime, ему недоступны, и нужны несколько аннотаций, чтобы отличать пользовательский текст от логики приложения.

- [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)

</Question>
<Question title="Какие инструменты для редактора и ИИ-агентов доступны?">

Пять компонентов, все опциональные:

- **[Расширение для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)**: переход от ключа `useIntlayer` к файлу контента, который его объявляет, извлечение контента из компонента и запуск build, fill, test, push и pull из палитры команд или отдельной вкладки Intlayer.
- **[LSP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**: та же осведомлённость в любом редакторе, который говорит на LSP, с переходом к определению, поиском всех ссылок, предпросмотром переведённого значения при наведении, автодополнением ключей и полей и предупреждением, когда ключ нигде не объявлен. Он также разрешает вызовы `i18next`, `react-i18next`, `next-intl` и `use-intl`, что помогает при миграции.
- **[MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)**: предоставляет документацию и CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code и ChatGPT, чтобы ассистент отвечал по актуальной документации, а не гадал, и мог сам запускать команды вроде `intlayer fill`.
- **[Навыки агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**: сфокусированные навыки, такие как `intlayer-config`, `intlayer-cli` и `intlayer-content`, плюс по одному на фреймворк, которые обучают агента вашей настройке маршрутизации и типам узлов контента.
- **[Плагин ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/eslint.md)**: `no-raw-text` помечает жёстко закодированные строки, с дополнительными правилами для статических ключей словаря и неиспользуемого контента.

</Question>
<Question title="Чем Intlayer отличается от next-intl?">

`next-intl` — это слой сообщений для Next.js: JSON-файлы по локалям, читаемые через `useTranslations`. Intlayer — это слой контента: объявления лежат рядом с компонентом, типизируются из самого объявления и компилируются по компонентам, поэтому страница отдаёт только то, что отображает. Он также покрывает то, что `next-intl` оставляет вам: ИИ-перевод, визуальный редактор, Intlayer Studio и проверку пропущенных переводов в CI. Чтобы сохранить API `next-intl`, используйте [compat-адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md).

- [адаптер совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Чем Intlayer отличается от i18next и react-i18next?">

`i18next` разрешает строковые ключи по namespaces в runtime: переименованный или ошибочный ключ молча не срабатывает, а каждый затронутый страницей namespace загружается целиком. Intlayer разрешает контент при сборке по сгенерированным типам: неверный ключ — это ошибка компиляции, и в бандл попадают только отображаемые записи. У `i18next` больше плагинов и дольше история; у Intlayer — типизация, размер бандла и инструменты редактирования и автоматизации. См. [руководство по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md) или [compat-адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md).

- [руководство по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)
- [адаптер совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Быстрее или легче ли Intlayer, чем альтернативы?">

По размеру бандла и страниц — да: до 50% меньше, чем конфигурации на namespaces. [Бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md) публикует методику и цифры по фреймворкам, включая [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md) и [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md), так что их можно воспроизвести.

- [Бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md)

</Question>
<Question title="Стоит ли мигрировать существующее приложение?">

Зависит от того, что болит сейчас. Если это размер бандла, тихо пропущенные переводы или переводчики, зависящие от разработчика, миграция окупается. Если каталоги маленькие и стабильные, выигрыш меньше. Переписывать не нужно: [compat-адаптеры](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) сохраняют ваш API, а [правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) оставляют JSON-файлы источником истины, пока оба слоя сосуществуют ([плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) в v10 объявлен устаревшим).

- [правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)
- [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)
- [плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)

</Question>
<Question title="Что предлагает Intlayer, чего нет у других библиотек i18n?">

[Контент Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md), [контент, получаемый из внешнего источника](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md), загрузка содержимого файлов, [живые обновления контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md), [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md), [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md), который извлекает контент из существующих компонентов, [варианты контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md) для A/B-тестирования, [аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md) по показу контента, [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md) и [навыки агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md).

- [Контент Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)
- [контент, получаемый из внешнего источника](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)
- [живые обновления контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md)
- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)
- [варианты контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md)
- [аналитика](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md)
- [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [навыки агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Question>
<Question title="Могу ли я использовать Intlayer только как менеджер переводов и сохранить свою текущую библиотеку?">

Да. Intlayer может генерировать ваши пространства имён в формате и месте, которые ожидает ваша текущая библиотека, например `/messages/{locale}/{namespace}.json`, поэтому вы получаете ИИ-перевод, редактор и проверки CI, пока код вашего приложения продолжает использовать существующую библиотеку i18n.

</Question>
<Question title="Является ли Intlayer бесплатным и с открытым исходным кодом?">

Да, по лицензии Apache 2.0, включая коммерческое использование. Размещённая Studio - это необязательный платный сервис, который также можно [разместить самостоятельно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md).

- [разместить самостоятельно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)

</Question>

</FAQ>
