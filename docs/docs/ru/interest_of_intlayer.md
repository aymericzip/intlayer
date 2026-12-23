---
createdAt: 2024-08-14
updatedAt: 2026-12-20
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

По сравнению с основными решениями, такими как `next-intl` или `i18next`, Intlayer поставляется со встроенными оптимизациями, такими как:

<AccordionGroup>
<Accordion header="Размер сборки">

Вместо того чтобы загружать огромные JSON-файлы на свои страницы, загружайте только необходимый контент. Intlayer помогает **сократить размер вашей сборки и страниц до 50%**.

</Accordion>
<Accordion header="Удобство поддержки">

Разделение контента вашего приложения на уровне компонентов **облегчает поддержку** крупномасштабных приложений. Вы можете дублировать или удалять отдельную папку с функцией без ментальной нагрузки по пересмотру всей кодовой базы контента. Кроме того, Intlayer **полностью типизирован**, что гарантирует точность вашего контента.

</Accordion>
<Accordion header="ИИ-агенты">

Совместное размещение контента и кода **сокращает объем контекста**, необходимого большим языковым моделям (LLM). Intlayer также поставляется с набором инструментов, таких как **CLI** для тестирования отсутствующих переводов, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)** и **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**, что делает опыт разработки (DX) еще более плавным для ИИ-агентов.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Accordion>
<Accordion header="Функциональность">

Intlayer предлагает ряд дополнительных функций, которых нет у других решений i18n, таких как [поддержка Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md), [загрузка внешнего контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/function_fetching.md), [загрузка контента из файлов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md), [живое обновление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md), [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) и многое другое.

- [поддержка Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)
- [загрузка внешнего контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/function_fetching.md)
- [загрузка контента из файлов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md)
- [живое обновление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md)
- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Автоматизация">

Используйте автоматизацию для перевода в вашем CI/CD-конвейере, задействуя LLM по вашему выбору по стоимости вашего ИИ-провайдера. Intlayer также предлагает **компилятор** для автоматического извлечения контента, а также [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) для помощи с **фоновым переводом**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Производительность">

Подключение массивных JSON-файлов к компонентам может привести к проблемам с производительностью и реактивностью. Intlayer оптимизирует загрузку вашего контента на этапе сборки.

</Accordion>
<Accordion header="Масштабирование работы с не-разработчиками">

Больше чем просто решение для i18n, Intlayer предоставляет локально развертываемый **[визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)** и **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)**, которые помогут вам управлять многоязычным контентом в **реальном времени**, делая сотрудничество с переводчиками, копирайтерами и другими членами команды бесшовным. Контент может храниться локально и/или удаленно.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Кросс-фреймворк архитектура">

Если вы используете разные фреймворки для разных частей вашего приложения (например, React, React-native, Vue, Angular, Svelte и т. д.), Intlayer предоставляет способ **использовать общий синтаксис и реализацию во всех основных фронтенд-фреймворках**. Вы также сможете делиться своими объявлениями контента между вашей дизайн-системой, приложениями, бэкендом и т. д.

</Accordion>
</AccordionGroup>

## Зачем был создан Intlayer?

Intlayer был создан для решения общей проблемы, которая затрагивает все популярные библиотеки i18n, такие как `next-intl`, `react-i18next`, `react-intl`, `next-i18next`, `react-intl` и `vue-i18n`.

Все эти решения используют централизованный подход для перечисления и управления вашим контентом. Например:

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

Этот тип архитектуры замедляет процесс разработки и усложняет обслуживание кодовой базы по нескольким причинам:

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

В профессиональных проектах, использующих эти решения, часто используются платформы локализации для управления переводом вашего контента. Однако для больших проектов это может быстро стать дорогостоящим.

Чтобы решить эту проблему, Intlayer использует подход, который изолирует ваш контент в рамках каждого компонента и держит ваш контент близко к нему, как мы часто делаем с CSS (`styled-components`), типами, документацией (`storybook`) или модульными тестами (`jest`).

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

| Возможность                                                                                                                     | Описание                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Поддержка множества фреймворков**<br><br>Intlayer совместим со всеми основными фреймворками и библиотеками, включая Next.js, React, Vite, Vue.js, Nuxt, Preact, Express и другими.                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Управление контентом на JavaScript**<br><br>Используйте гибкость JavaScript для эффективного определения и управления вашим контентом.<br><br> - [Объявление контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Компилятор**<br><br>Компилятор Intlayer автоматически извлекает контент из компонентов и генерирует файлы словарей.<br><br> - [Компилятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Файл объявления контента для каждого языка**<br><br>Ускорьте разработку, объявив свой контент один раз перед автоматической генерацией.<br><br> - [Файл объявления контента для каждого языка](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Типобезопасная среда**<br><br>Используйте TypeScript для гарантии отсутствия ошибок в определениях контента и коде, одновременно получая преимущества автодополнения в IDE.<br><br> - [Настройка TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Упрощенная настройка**<br><br>Быстрый запуск с минимальной конфигурацией. Легко настраивайте параметры интернационализации, маршрутизации, ИИ, сборки и обработки контента.<br><br> - [Изучить интеграцию с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Упрощенное получение контента**<br><br>Нет необходимости вызывать вашу функцию `t` для каждого элемента контента. Получайте весь контент напрямую с помощью одного хука.<br><br> - [Интеграция с React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Согласованная реализация серверных компонентов**<br><br>Идеально подходит для серверных компонентов Next.js, используйте одну и ту же реализацию как для клиентских, так и для серверных компонентов, без необходимости передавать функцию `t` через каждый серверный компонент.<br><br> - [Серверные компоненты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Организованная кодовая база**<br><br>Держите вашу кодовую базу более организованной: 1 компонент = 1 словарь в той же папке. Переводы рядом с соответствующими компонентами повышают удобство поддержки и ясность.<br><br> - [Как работает Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md)                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Улучшенная маршрутизация**<br><br>Полная поддержка маршрутизации приложений, плавно адаптирующаяся к сложным структурам приложений для Next.js, React, Vite, Vue.js и т. д.<br><br> - [Изучить интеграцию с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Поддержка Markdown**<br><br>Импортируйте и интерпретируйте локальные файлы и удаленный Markdown для многоязычного контента, такого как политики конфиденциальности, документация и т. д. Интерпретируйте и делайте метаданные Markdown доступными в вашем коде.<br><br> - [Файлы контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md)                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Бесплатный визуальный редактор и Intlayer Studio**<br><br>Для авторов контента доступны бесплатный визуальный редактор и Intlayer Studio, что исключает необходимость в сторонней платформе локализации. Синхронизируйте ваш контент с помощью Git или полностью или частично переносите его во внешнее управление с помощью Intlayer Studio.<br><br> - [Редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Контент с поддержкой Tree-shaking**<br><br>Контент с поддержкой оптимизации tree-shaking, сокращающий размер финальной сборки. Загружает контент для каждого компонента, исключая любой неиспользуемый контент из вашей сборки. Поддерживает ленивую загрузку для повышения эффективности запуска приложения.<br><br> - [Оптимизация сборки приложения](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/how_works_intlayer.md#app-build-optimization)                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Статический рендеринг**<br><br>Не блокирует статический рендеринг.<br><br> - [Интеграция с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Перевод с помощью ИИ**<br><br>Превратите ваш веб-сайт на 231 язык в один клик с помощью продвинутых инструментов перевода на базе ИИ от Intlayer, используя собственного ИИ-провайдера/API-ключ.<br><br> - [Интеграция CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md) <br> - [Автозаполнение](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/autoFill.md)                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Интеграция с MCP-сервером**<br><br>Предоставляет сервер MCP (Model Context Protocol) для автоматизации вашей IDE, обеспечивая бесшовное управление контентом и рабочие процессы i18n прямо в вашей среде разработки.<br><br> - [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Расширение VSCode**<br><br>Intlayer предоставляет расширение для VSCode, которое помогает вам управлять вашим контентом и переводами, создавать словари, переводить контент и многое другое.<br><br> - [Расширение VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Совместимость**<br><br>Обеспечивает совместимость с react-i18next, next-i18next, next-intl и react-intl.<br><br> - [Intlayer и react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_react-intl.md) <br> - [Intlayer и next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-intl.md) <br> - [Intlayer и next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/intlayer_with_next-i18next.md) <br> - [Адаптеры совместимости Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) |
| Тестирование отсутствующих переводов (CLI/CI)                                                                                   | ✅ CLI: npx intlayer content test (аудит, подходящий для CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## Сравнение Intlayer с другими решениями

| Возможность                                      | `intlayer`                                                                                                                                     | `react-i18next`                                                                                                      | `react-intl` (FormatJS)                                                                                                                          | `lingui`                                                              | `next-intl`                                                                                                          | `next-i18next`                                                                                                       | `vue-i18n`                                                          |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Переводы рядом с компонентами**                | ✅ Да, контент размещается вместе с каждым компонентом                                                                                         | ❌ Нет                                                                                                               | ❌ Нет                                                                                                                                           | ❌ Нет                                                                | ❌ Нет                                                                                                               | ❌ Нет                                                                                                               | ✅ Да, при использовании `Single File Components` (SFC)             |
| **Интеграция с TypeScript**                      | ✅ Продвинутая, автоматически генерируемые строгие типы                                                                                        | ⚠️ Базовая; требуется дополнительная настройка для безопасности                                                      | ✅ Хорошая, но менее строгая                                                                                                                     | ⚠️ Типизация требует настройки                                        | ✅ Хорошая                                                                                                           | ⚠️ Базовая                                                                                                           | ✅ Хорошая (типы доступны; безопасность ключей требует настройки)   |
| **Обнаружение отсутствующих переводов**          | ✅ Подсветка ошибок в TypeScript и ошибки/предупреждения при сборке                                                                            | ⚠️ В основном резервные строки во время выполнения                                                                   | ⚠️ Резервные строки                                                                                                                              | ⚠️ Требуется дополнительная настройка                                 | ⚠️ Резервные строки во время выполнения                                                                              | ⚠️ Резервные строки во время выполнения                                                                              | ⚠️ Резервные строки/предупреждения (настраиваемые)                  |
| **Насыщенный контент (JSX/Markdown/компоненты)** | ✅ Прямая поддержка                                                                                                                            | ⚠️ Ограничено / только интерполяция                                                                                  | ⚠️ Синтаксис ICU, не настоящий JSX                                                                                                               | ⚠️ Ограничено                                                         | ❌ Не предназначено для сложных узлов                                                                                | ⚠️ Ограничено                                                                                                        | ⚠️ Ограничено (компоненты через `<i18n-t>`, Markdown через плагины) |
| **Перевод с помощью ИИ**                         | ✅ Да, поддерживает несколько ИИ-провайдеров. Используется с вашими собственными API-ключами. Учитывает контекст приложения и область контента | ❌ Нет                                                                                                               | ❌ Нет                                                                                                                                           | ❌ Нет                                                                | ❌ Нет                                                                                                               | ❌ Нет                                                                                                               | ❌ Нет                                                              |
| **Визуальный редактор**                          | ✅ Да, локальный визуальный редактор + опциональный Intlayer Studio; можно вынести контент кодовой базы; встраиваемый                          | ❌ Нет / доступно через сторонние платформы локализации                                                              | ❌ Нет / доступно через сторонние платформы локализации                                                                                          | ❌ Нет / доступно через сторонние платформы локализации               | ❌ Нет / доступно через сторонние платформы локализации                                                              | ❌ Нет / доступно через сторонние платформы локализации                                                              | ❌ Нет / доступно через сторонние платформы локализации             |
| **Маршрутизация с локализацией**                 | ✅ Да, поддерживает локализованные пути прямо из коробки (работает с Next.js и Vite)                                                           | ⚠️ Не встроенная, требуются плагины (например, `next-i18next`) или кастомный роутер                                  | ❌ Нет, только форматирование сообщений, маршрутизация вручную                                                                                   | ⚠️ Не встроенная, требуются плагины или ручная настройка              | ✅ Встроенная, App Router поддерживает сегмент `[locale]`                                                            | ✅ Встроенная                                                                                                        | ✅ Встроенная                                                       |
| **Динамическое создание маршрутов**              | ✅ Да                                                                                                                                          | ⚠️ Плагины/экосистема или ручная настройка                                                                           | ❌ Не предоставляется                                                                                                                            | ⚠️ Плагины/вручную                                                    | ✅ Да                                                                                                                | ✅ Да                                                                                                                | ❌ Не предоставляется (Nuxt i18n предоставляет)                     |
| **Множественные формы (Pluralization)**          | ✅ Шаблоны на основе перечислений (Enum)                                                                                                       | ✅ Настраиваемая (плагины вроде i18next-icu)                                                                         | ✅ (ICU)                                                                                                                                         | ✅ (ICU/messageformat)                                                | ✅ Хорошая                                                                                                           | ✅ Хорошая                                                                                                           | ✅ Встроенные правила множественного числа                          |
| **Форматирование (даты, числа, валюты)**         | ✅ Оптимизированные форматировщики (Intl под капотом)                                                                                          | ⚠️ Через плагины или пользовательское использование Intl                                                             | ✅ Форматировщики ICU                                                                                                                            | ✅ Хелперы ICU/CLI                                                    | ✅ Хорошее (хелперы Intl)                                                                                            | ✅ Хорошее (хелперы Intl)                                                                                            | ✅ Встроенные форматировщики дат/чисел (Intl)                       |
| **Формат контента**                              | ✅ .tsx, .ts, .js, .json, .md, .txt, (.yaml в разработке)                                                                                      | ⚠️ .json                                                                                                             | ✅ .json, .js                                                                                                                                    | ⚠️ .po, .json                                                         | ✅ .json, .js, .ts                                                                                                   | ⚠️ .json                                                                                                             | ✅ .json, .js                                                       |
| **Поддержка ICU**                                | ⚠️ В разработке                                                                                                                                | ⚠️ Через плагин (i18next-icu)                                                                                        | ✅ Да                                                                                                                                            | ✅ Да                                                                 | ✅ Да                                                                                                                | ⚠️ Через плагин (`i18next-icu`)                                                                                      | ⚠️ Через пользовательский форматировщик/компилятор                  |
| **SEO-помощники (hreflang, sitemap)**            | ✅ Встроенные инструменты: хелперы для sitemap, robots.txt, метаданных                                                                         | ⚠️ Плагины сообщества/вручную                                                                                        | ❌ Не является ядром                                                                                                                             | ❌ Не является ядром                                                  | ✅ Хорошо                                                                                                            | ✅ Хорошо                                                                                                            | ❌ Не является ядром (Nuxt i18n предоставляет хелперы)              |
| **Экосистема / Сообщество**                      | ⚠️ Меньше, но быстро растет и активно реагирует                                                                                                | ✅ Самая большая и зрелая                                                                                            | ✅ Большая                                                                                                                                       | ⚠️ Меньше                                                             | ✅ Средний размер, с акцентом на Next.js                                                                             | ✅ Средний размер, с акцентом на Next.js                                                                             | ✅ Большая в экосистеме Vue                                         |
| **Серверный рендеринг & Серверные компоненты**   | ✅ Да, оптимизировано для SSR / React Server Components                                                                                        | ⚠️ Поддерживается на уровне страниц, но необходимо передавать t-функции по дереву для дочерних серверных компонентов | ⚠️ Поддерживается на уровне страниц с дополнительной настройкой, но необходимо передавать t-функции по дереву для дочерних серверных компонентов | ✅ Поддерживается, требуется настройка                                | ⚠️ Поддерживается на уровне страниц, но необходимо передавать t-функции по дереву для дочерних серверных компонентов | ⚠️ Поддерживается на уровне страниц, но необходимо передавать t-функции по дереву для дочерних серверных компонентов | ✅ SSR через Nuxt/Vue SSR (без RSC)                                 |
| **Tree-shaking (загрузка только нужного)**       | ✅ Да, для каждого компонента при сборке через плагины Babel/SWC                                                                               | ⚠️ Обычно загружает все (можно улучшить с помощью пространств имен/разделения кода)                                  | ⚠️ Обычно загружает все                                                                                                                          | ❌ Не является поведением по умолчанию                                | ⚠️ Частично                                                                                                          | ⚠️ Частично                                                                                                          | ⚠️ Частично (с разделением кода/ручной настройкой)                  |
| **Ленивая загрузка (Lazy loading)**              | ✅ Да, для каждой локали / для каждого словаря                                                                                                 | ✅ Да (например, бэкенды/пространства имен по запросу)                                                               | ✅ Да (раздельные бандлы для локалей)                                                                                                            | ✅ Да (динамический импорт каталогов)                                 | ✅ Да (для каждого маршрута/локали), требуется управление пространствами имен                                        | ✅ Да (для каждого маршрута/локали), требуется управление пространствами имен                                        | ✅ Да (асинхронные сообщения локали)                                |
| **Удаление неиспользуемого контента**            | ✅ Да, для каждого словаря при сборке                                                                                                          | ❌ Нет, только через ручное сегментирование пространств имен                                                         | ❌ Нет, все объявленные сообщения объединяются                                                                                                   | ✅ Да, неиспользуемые ключи обнаруживаются и отбрасываются при сборке | ❌ Нет, можно управлять вручную с помощью пространств имен                                                           | ❌ Нет, можно управлять вручную с помощью пространств имен                                                           | ❌ Нет, возможно только с помощью ручной ленивой загрузки           |
| **Управление крупными проектами**                | ✅ Поощряет модульность, отлично подходит для дизайн-систем                                                                                    | ⚠️ Требуется хорошая файловая дисциплина                                                                             | ⚠️ Центральные каталоги могут стать большими                                                                                                     | ⚠️ Может стать сложным                                                | ✅ Модульное с настройкой                                                                                            | ✅ Модульное с настройкой                                                                                            | ✅ Модульное с настройкой Vue Router/Nuxt i18n                      |

## Звезды на GitHub

Звезды на GitHub являются сильным индикатором популярности проекта, доверия сообщества и долгосрочной актуальности. Хотя они не являются прямым измерением технического качества, они отражают то, сколько разработчиков находят проект полезным, следят за его прогрессом и, скорее всего, внедрят его. Для оценки ценности проекта звезды помогают сравнивать интерес к альтернативам и дают представление о росте экосистемы.

[![Star History Chart](https://api.star-history.com/chart?repos=aymericzip/intlayer%2Cformatjs/formatjs%2Ci18next/react-i18next%2Ci18next/i18next%2Ci18next/next-i18next%2Clingui/js-lingui%2Camannn/next-intl%2Cintlify/vue-i18n%2Ccodingcommons/typesafe-i18n%2Copral/paraglide-js&type=date&legend=top-left)](https://star-history.com/#aymericzip/intlayer&formatjs/formatjs&i18next/react-i18next&i18next/i18next&i18next/next-i18next&lingui/js-lingui&amannn/next-intl&intlify/vue-i18n&codingcommons/typesafe-i18n&opral/paraglide-js)

## Активность коммитов

Звёзды показывают популярность. Коммиты показывают, сколько работы вкладывается в проект. На момент написания у Intlayer около 7 500 коммитов: больше, чем у большинства сравниваемых здесь библиотек, и примерно в 5 раз больше, чем у `next-intl` или `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer это монорепозиторий, поэтому в счёт входят все пакеты для фреймворков, CLI и документация. Считайте коммиты показателем активности, а не качества.

## Загрузки npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Число загрузок вознаграждает самые старые решения, а не лучшие. Библиотеку, выпущенную много лет назад, до сих пор устанавливает каждый проект, который выбрал её тогда, каждый запуск CI и каждый зависящий от неё пакет. Эта цифра измеряет инерцию, а не осознанный выбор.

ИИ-ассистенты усиливают этот эффект. `next-intl`, `i18next` и `vue-i18n` повсюду встречаются в коде, на котором они обучались, поэтому ассистенты предлагают их по умолчанию, не сравнивая альтернативы. Каждая подсказка добавляет загрузки, которые подпитывают следующую. Сравнивайте по бенчмарку, а не по числу загрузок.

## Совместимость

`intlayer` также может помочь управлять вашими пространствами имен `react-intl`, `react-i18next`, `next-intl`, `next-i18next` и `vue-i18n`.

Используя `intlayer`, вы можете объявить свой контент в формате вашей любимой библиотеки i18n, и intlayer сгенерирует ваши пространства имен в выбранном вами месте (например: `/messages/{{locale}}/{{namespace}}.json`).

Если вы хотите продолжать использовать API вашей текущей библиотеки i18n, `intlayer` также предоставляет **адаптеры совместимости (compat adapters)**: пакеты, предоставляющие точно такой же API, как `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` и другие, но с содержимым из словарей Intlayer. Это позволяет мигрировать постепенно, не переписывая код. См. [документацию по адаптерам совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md).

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

Гораздо меньше, чем при подходе на основе пространств имён, потому что страница никогда не загружает каталог, который не отображает. Разметка, отрендеренная на сервере, разрешает свой контент на сервере, и компилятор во время сборки заменяет вызовы `useIntlayer` точными записями словаря, которые использует компонент, поэтому неиспользуемые ключи и неиспользуемые языки отбрасываются. [Динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md) разделяют остальное по локалям. По сравнению с обычными альтернативами Intlayer сокращает размер бандла и страницы до 50%. См. [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md) и [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md).

- [Динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)

</Question>
<Question title="Могу ли я мигрировать с `i18next`, `next-intl` или `react-i18next`, не переписывая свои компоненты?">

Да, и есть два пути. Вы можете мигрировать контент постепенно с помощью [руководства по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md) или [руководства по миграции с next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md). Или вы можете полностью сохранить свой текущий API: [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) предоставляют точно такой же API, как `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` и `Lingui`, но обслуживаемый словарями Intlayer, поэтому меняются импорты, а код компонентов - нет.

- [руководства по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)
- [руководства по миграции с next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md)
- [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Могу ли я сохранить свои существующие файлы переводов JSON?">

Да. [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) сохраняет ваши файлы `/messages/{locale}/{namespace}.json` как источник истины и генерирует из них словари Intlayer, в обоих направлениях. [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md) делает то же самое для каталогов gettext, а [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md) позволяют разделить контент по языкам вместо группировки локалей в одном файле.

- [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)
- [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md)
- [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)

</Question>
<Question title="Должен ли я переносить свой контент ключ за ключом?">

Нет. Запустите `npx intlayer extract`, и Intlayer прочитает ваши исходные файлы, извлечёт строки, видимые пользователю, и запишет файл `.content` рядом с каждым из них, так что вы просматриваете diff вместо копирования строк в каталог по одной. См. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

Для полностью автоматизированного конвейера [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) делает то же самое во время сборки на исходном коде JSX, TSX, Vue и Svelte, генерируя словари при каждом изменении, поэтому нет ключей, которые нужно поддерживать вручную. Он работает через статический анализ, поэтому строки, существующие только во время выполнения, остаются недоступными, и ему нужно несколько аннотаций, чтобы отличать текст, видимый пользователю, от логики приложения.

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

`next-intl` - это слой сообщений для Next.js: вы держите файлы сообщений JSON для каждой локали и читаете их через `useTranslations`. Intlayer - это слой контента: объявления живут рядом с компонентом, типизируются из самого объявления и компилируются по компонентам, поэтому страница поставляет только то, что отображает. Intlayer также покрывает то, что `next-intl` оставляет вам, а именно ИИ-перевод, визуальный редактор, Intlayer Studio и проверки недостающих переводов в CI. Если вы хотите сохранить API `next-intl`, [адаптер совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) обслуживает его из словарей Intlayer.

- [адаптер совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Чем Intlayer отличается от i18next и react-i18next?">

`i18next` разрешает строковые ключи по пространствам имён во время выполнения, что означает, что переименованный или написанный с опечаткой ключ ломается молча, и каждое пространство имён, которое затрагивает страница, загружается целиком. Intlayer разрешает контент во время сборки по сгенерированным типам, поэтому неверный ключ - это ошибка компиляции, и в бандл попадают только те записи, которые отображает компонент. У `i18next` больше экосистема плагинов и более длинная история; у Intlayer - типизация, размер бандла и инструменты редактирования и автоматизации. См. [руководство по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md) или [адаптер совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md).

- [руководство по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)
- [адаптер совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Быстрее или легче ли Intlayer, чем альтернативы?">

Что касается размера бандла и страницы - да: отказ от загрузки каталогов, которые страница не отображает, сокращает размер бандла и страницы до 50% по сравнению с подходами на основе пространств имён. [Бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md) публикует метод и цифры по каждому фреймворку, включая [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md) и [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md), поэтому вы можете воспроизвести их, а не принимать утверждение на веру.

- [Бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md)

</Question>
<Question title="Стоит ли мигрировать существующее приложение?">

Это зависит от того, что болит сегодня. Если ваша боль - это размер бандла, молчаливо недостающие переводы или переводчики, которые не могут работать без разработчика, миграция окупается. Если ваши каталоги маленькие и стабильные, выигрыш меньше. В любом случае миграция не обязательно должна быть переписыванием: [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) сохраняют ваш текущий API, а [плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) сохраняет ваши существующие файлы JSON как источник истины, пока оба слоя сосуществуют.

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
