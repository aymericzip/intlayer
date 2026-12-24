---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Чому Intlayer? Переваги над іншими i18n-бібліотеками"
description: Відкрийте для себе переваги та користь використання Intlayer у ваших проектах. Зрозумійте, чому Intlayer виділяється серед інших фреймворків.
keywords:
  - Переваги
  - Користь
  - Intlayer
  - Фреймворк
  - Порівняння
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Додайте чому Intlayer поверх альтернативного розділу"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Випуск Компілятора"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Оновлення порівняльної таблиці"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Початкова історія"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Чому варто розглянути Intlayer?

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Що таке Intlayer?

**Intlayer**: це бібліотека інтернаціоналізації, розроблена спеціально для розробників JavaScript. Вона дозволяє оголошувати ваш контент будь-де у вашому коді. Вона перетворює оголошення багатомовного контенту на структуровані словники для легкої інтеграції у ваш код. Використовуючи TypeScript, **Intlayer** робить вашу розробку сильнішою та ефективнішою.

## Чому варто обрати Intlayer, а не альтернативи?

На відміну від `next-intl` чи `i18next`, в Intlayer ці оптимізації вже вбудовані:

<AccordionGroup>
<Accordion header="Розмір бандлу">

Сторінка завантажує лише той контент, який використовує, а не цілі JSON-файли. Це **зменшує бандл і сторінки до 50%**.

![JavaScript, завантажений на сторінку, для 13 варіантів i18n у Next.js, static і scoped dynamic: від 145,2 КБ з next-intlayer до 281,4 КБ з tolgee, проти 144,3 КБ без i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Підтримуваність">

Контент ізольований за фічами, що **полегшує підтримку** великих застосунків: копіюйте чи видаляйте папку, не переглядаючи весь контент. До того ж Intlayer **повністю типізований**, тож контент лишається коректним.

</Accordion>
<Accordion header="Агент AI">

Колокація контенту **зменшує контекст**, потрібний великій мовній моделі (LLM). ШІ-агентам також доступні **CLI** для пошуку відсутніх перекладів, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** та **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Функція">

Можливості, яких немає в інших i18n-рішеннях: [підтримка Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md), [отримання зовнішнього контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/function_fetching.md), [завантаження контенту з файлів](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/file.md), [оновлення контенту наживо](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/live.md), [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) та інше.

- [підтримка Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [отримання зовнішнього контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/function_fetching.md)
- [завантаження вмісту файлу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/file.md)
- [оновлення контенту в реальному часі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/live.md)
- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Автоматизація">

Перекладайте у CI/CD-пайплайні з будь-якою LLM за ціною вашого ШІ-провайдера. **Компілятор** видобуває контент автоматично, а [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) допомагає **перекладати у фоні**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення великих JSON-файлів до компонентів може погіршити продуктивність і реактивність. Intlayer оптимізує завантаження контенту під час збірки.

</Accordion>
<Accordion header="Співпраця з не-розробниками">

Self-hosted **[візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)** та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)** дають перекладачам, копірайтерам і колегам керувати контентом у **реальному часі**. Контент зберігається локально, віддалено або і так і так.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Крос фреймворк дизайн">

Використовуєте кілька фреймворків (React, React Native, Vue, Angular, Svelte тощо)? Intlayer дає **єдиний синтаксис і реалізацію для основних frontend-фреймворків**, а оголошеннями контенту можна ділитися між дизайн-системою, застосунками й бекендом.

</Accordion>
</AccordionGroup>

## Чому було створено Intlayer?

Intlayer вирішує спільну проблему i18n-бібліотек на кшталт `next-intl`, `react-i18next`, `react-intl`, `next-i18next` та `vue-i18n`: вони керують контентом в одному центральному місці. Наприклад:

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

Або тут з використанням простору імен:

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

Така архітектура сповільнює розробку та ускладнює підтримку codebase:

1. **Для кожного нового створеного компонента ви повинні:**
   - Створити новий ресурс/простір імен в папці `locales`
   - Пам'ятати про імпорт нового простору імен на вашій сторінці
   - Перекласти ваш контент (часто робиться вручну через копіювання від постачальників AI)

2. **Для будь-яких змін, внесених у ваші компоненти, ви повинні:**
   - Шукати пов'язаний ресурс/простір імен (далеко від компонента)
   - Перекласти ваш контент
   - Переконатися, що ваш контент актуальний для будь-якої локалі
   - Перевірити, що ваш простір імен не містить невикористаних ключів/значень
   - Переконатися, що структура ваших JSON файлів однакова для всіх локалей

Професійні проєкти часто додають платформу локалізації для керування перекладами, і зі зростанням проєкту це стає дорого.

Intlayer ізолює контент за компонентами й тримає його поруч із компонентом, як ми часто робимо з CSS (`styled-components`), типами, документацією (`storybook`) чи юніт-тестами (`jest`).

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

// Вміст прикладу компонента
const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      uk: "Привіт Світ",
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

Цей підхід дозволяє вам:

1. **Підвищити швидкість розробки**
   - `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` файли можна створити за допомогою розширення VSCode
   - Інструменти автодоповнення AI в вашій IDE (такі як GitHub Copilot) можуть допомогти вам оголосити ваш контент, зменшуючи копіювання/вставлення

2. **Очистити ваш codebase**
   - Зменшити складність
   - Підвищити підтримуваність

3. **Дублювати ваші компоненти та їх пов'язаний контент більш легко (Приклад: компоненти входу/реєстрації тощо)**
   - Обмежуючи ризик впливу на контент інших компонентів
   - Копіюючи/вставляючи ваш контент з однієї програми в іншу без зовнішніх залежностей

4. **Уникнути забруднення вашого codebase невикористаними ключами/значеннями для невикористаних компонентів**
   - Якщо ви не використовуєте компонент, Intlayer не буде імпортувати його пов'язаний контент
   - Якщо ви видалите компонент, вам буде легше пам'ятати про видалення його пов'язаного контенту, оскільки він буде присутній у тій самій папці

5. **Зменшити витрати обробки для AI агентів при оголошенні вашого багатомовного контенту**
   - AI агент не потребуватиме сканування всього вашого codebase, щоб знати, де реалізувати ваш контент
   - Переклади можна легко робити за допомогою інструментів автодоповнення AI в вашій IDE (такі як GitHub Copilot)

6. **Оптимізувати продуктивність завантаження**
   - Якщо компонент ліниво завантажується, його пов'язаний контент буде завантажено одночасно

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Додаткові можливості Intlayer

| Функція                                                                                                                         | Опис                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Підтримка кількох фреймворків**<br><br>Працює з усіма основними фреймворками та бібліотеками, зокрема Next.js, React, Vite, Vue.js, Nuxt, Preact, Express та іншими.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Управління контентом на основі JavaScript**<br><br>Визначайте й керуйте контентом із гнучкістю JavaScript. <br><br> - [Декларація контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Компілятор**<br><br>Видобуває контент із компонентів і генерує файли словників.<br><br> - [Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Файл декларації контенту для кожної локалізації**<br><br>Оголосіть контент один раз, до автогенерації, і розробляйте швидше.<br><br> - [Файл декларації контенту для кожної локалізації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Середовище з безпекою типів**<br><br>TypeScript ловить помилки в контенті та коді, а IDE пропонує автодоповнення.<br><br> - [Конфігурація TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Спрощена установка**<br><br>Старт із мінімальною конфігурацією. Інтернаціоналізація, роутинг, ШІ, збірка й обробка контенту налаштовуються. <br><br> - [Дослідіть інтеграцію Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Спрощене отримання контенту**<br><br>Один hook повертає весь контент без виклику `t` для кожного рядка.<br><br> - [Інтеграція React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Послідовна реалізація серверних компонентів**<br><br>Клієнтські та серверні компоненти Next.js використовують той самий код, без передавання функції `t`. <br><br> - [Серверні компоненти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Організована кодова база**<br><br>1 компонент = 1 словник у тій самій папці: переклади легко знайти й підтримувати. <br><br> - [Як працює Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Покращена маршрутизація**<br><br>Повна підтримка роутингу, включно зі складними структурами, для Next.js, React, Vite, Vue.js тощо.<br><br> - [Дослідіть інтеграцію Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Підтримка Markdown**<br><br>Імпортуйте локальні файли та віддалений Markdown для багатомовних сторінок (політики конфіденційності, документація) і читайте метадані Markdown у коді.<br><br> - [Файли контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/file.md)                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Безкоштовний візуальний редактор та Intlayer Studio**<br><br>Автори контенту працюють у безкоштовному візуальному редакторі та Intlayer Studio без платформи локалізації. Синхронізуйте контент через Git або перенесіть його частково чи повністю в Intlayer Studio.<br><br> - [Redactor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Вміст, придатний до Tree-shaking**<br><br>Завантажує контент за компонентами й не включає невикористаний у бандл. Підтримує lazy loading. <br><br> - [Оптимізація збірки додатку](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Статичне рендерування**<br><br>Не блокує статичне рендерування. <br><br> - [Інтеграція Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Переклад на основі штучного інтелекту**<br><br>Перекладіть сайт на 231 мову в один клік із власним ШІ-провайдером та API-ключем. <br><br> - [Інтеграція CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md) <br> - [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) <br> - [Автоматичне заповнення](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/autoFill.md)                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Інтеграція MCP Server**<br><br>MCP-сервер (Model Context Protocol) для керування контентом та i18n-процесами з IDE. <br><br> - [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Розширення VSCode**<br><br>Керуйте контентом і перекладами, збирайте словники, перекладайте та інше. <br><br> - [Розширення VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Взаємосумісність**<br><br>Працює з react-i18next, next-i18next, next-intl та react-intl. <br><br> - [Intlayer та react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_react-intl.md) <br> - [Intlayer та next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_next-intl.md) <br> - [Intlayer та next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/intlayer_with_next-i18next.md) <br> - [Адаптери сумісності Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) |
| Тестування відсутніх перекладів (CLI/CI)                                                                                        | ✅ CLI: npx intlayer content test (дружній до CI аудит)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

## Порівняння Intlayer з іншими рішеннями

| Функція                                                     | `intlayer`                                                                                                                          | `react-i18next`                                                                                                              | `react-intl` (FormatJS)                                                                                                                                 | `lingui`                                                          | `next-intl`                                                  | `next-i18next`                                                                                                               | `vue-i18n`                                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Переклади поблизу компонентів**                           | ✅ Так, вміст знаходиться разом з кожним компонентом                                                                                | ❌ Ні                                                                                                                        | ❌ Ні                                                                                                                                                   | ❌ Ні                                                             | ❌ Ні                                                        | ❌ Ні                                                                                                                        | ✅ Так - за допомогою `Single File Components` (SFCs)                   |
| **Інтеграція TypeScript**                                   | ✅ Просунута, автоматично генеровані строгі типи                                                                                    | ⚠️ Базова; додатковий конфіг для безпеки                                                                                     | ✅ Хороша, але менш сувора                                                                                                                              | ⚠️ Типізація, потрібен конфіг                                     | ✅ Хороша                                                    | ⚠️ Базова                                                                                                                    | ✅ Хороша (типи доступні; безпека ключів потребує налаштування)         |
| **Виявлення відсутніх перекладів**                          | ✅ Помилка TypeScript та помилка/попередження на етапі збірки                                                                       | ⚠️ Переважно резервні рядки під час виконання                                                                                | ⚠️ Резервні рядки                                                                                                                                       | ⚠️ Потрібен додатковий конфіг                                     | ⚠️ Резервне значення під час виконання                       | ⚠️ Резервне значення під час виконання                                                                                       | ⚠️ Резервне значення/попередження під час виконання (можна налаштувати) |
| **Багатий вміст (JSX/Markdown/компоненти)**                 | ✅ Прямої підтримці                                                                                                                 | ⚠️ Обмежена / тільки інтерполяція                                                                                            | ⚠️ ICU синтаксис, не справжній JSX                                                                                                                      | ⚠️ Обмежена                                                       | ❌ Не розроблено для багатих вузлів                          | ⚠️ Обмежена                                                                                                                  | ⚠️ Обмежена (компоненти через `<i18n-t>`, Markdown через плагіни)       |
| **Переклад на базі AI**                                     | ✅ Так, підтримує кілька постачальників AI. Використовується з вашими ключами API. Враховує контекст вашої програми та обсяг вмісту | ❌ Ні                                                                                                                        | ❌ Ні                                                                                                                                                   | ❌ Ні                                                             | ❌ Ні                                                        | ❌ Ні                                                                                                                        | ❌ Ні                                                                   |
| **Візуальний редактор**                                     | ✅ Так, локальний візуальний редактор + опціональний Intlayer Studio; можна зовнішнє розміщення вмісту codebase; вбудовуваний       | ❌ Ні / доступна через зовнішні платформи локалізації                                                                        | ❌ Ні / доступна через зовнішні платформи локалізації                                                                                                   | ❌ Ні / доступна через зовнішні платформи локалізації             | ❌ Ні / доступна через зовнішні платформи локалізації        | ❌ Ні / доступна через зовнішні платформи локалізації                                                                        | ❌ Ні / доступна через зовнішні платформи локалізації                   |
| **Локалізований маршрутинг**                                | ✅ Так, підтримує локалізовані шляхи (працює з Next.js та Vite)                                                                     | ⚠️ Немає вбудованого, потребує плагінів (наприклад `next-i18next`) або власне налаштування маршрутизатора                    | ❌ Ні, тільки форматування повідомлень, маршрутизація має бути ручною                                                                                   | ⚠️ Немає вбудованого, потребує плагінів або ручного налаштування  | ✅ Вбудований, App Router підтримує сегмент `[locale]`       | ✅ Вбудований                                                                                                                | ❌ Не передбачено (Nuxt i18n надає)                                     |
| **Динамічна генерація маршрутів**                           | ✅ Так                                                                                                                              | ⚠️ Плагін/екосистема або ручне налаштування                                                                                  | ❌ Не передбачено                                                                                                                                       | ⚠️ Плагін/ручне                                                   | ✅ Так                                                       | ✅ Так                                                                                                                       | ❌ Не передбачено (Nuxt i18n надає)                                     |
| **Плюралізація**                                            | ✅ `plural()` (CLDR), `enu()`                                                                                                       | ✅ Можна налаштовувати (плагіни як i18next-icu)                                                                              | ✅ (ICU)                                                                                                                                                | ✅ (ICU/messageformat)                                            | ✅ Хороша                                                    | ✅ Хороша                                                                                                                    | ✅ Вбудовані правила плюралізації                                       |
| **Форматування (дати, числа, валюти)**                      | ✅ Оптимізовані форматери (Intl під капотом)                                                                                        | ⚠️ Через плагіни або власне використання Intl                                                                                | ✅ ICU форматери                                                                                                                                        | ✅ ICU/CLI помічники                                              | ✅ Хороша (помічники Intl)                                   | ✅ Хороша (помічники Intl)                                                                                                   | ✅ Вбудовані форматери дат/чисел (Intl)                                 |
| **Формат вмісту**                                           | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                          | ⚠️ .json                                                                                                                     | ✅ .json, .js                                                                                                                                           | ⚠️ .po, .json                                                     | ✅ .json, .js, .ts                                           | ⚠️ .json                                                                                                                     | ✅ .json, .js                                                           |
| **Підтримка ICU**                                           | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                   | ⚠️ Через плагін (i18next-icu)                                                                                                | ✅ Так                                                                                                                                                  | ✅ Так                                                            | ✅ Так                                                       | ⚠️ Через плагін (`i18next-icu`)                                                                                              | ⚠️ Через власний форматер/компілятор                                    |
| **SEO помічники (hreflang, sitemap)**                       | ✅ Вбудовані інструменти: помічники для sitemap, robots.txt, метаданих                                                              | ⚠️ Плагіни спільноти/ручне                                                                                                   | ❌ Не основне                                                                                                                                           | ❌ Не основне                                                     | ✅ Хороша                                                    | ✅ Хороша                                                                                                                    | ❌ Не основне (Nuxt i18n надає помічники)                               |
| **Екосистема / Спільнота**                                  | ⚠️ Менша, але швидко зростає та реактивна                                                                                           | ✅ Найбільша та зріла                                                                                                        | ✅ Велика                                                                                                                                               | ⚠️ Менша                                                          | ✅ Середня, сфокусована на Next.js                           | ✅ Середня, сфокусована на Next.js                                                                                           | ✅ Велика в екосистемі Vue                                              |
| **Рендеринг на сервері та серверні компоненти**             | ✅ Так, оптимізовано для SSR / React Server Components                                                                              | ⚠️ Підтримується на рівні сторінки, але потребує передачі t-функцій по дереву компонентів для дочірніх серверних компонентів | ⚠️ Підтримується на рівні сторінки з додатковим налаштуванням, але потребує передачі t-функцій по дереву компонентів для дочірніх серверних компонентів | ✅ Підтримується, потребує налаштування                           | ✅ `useTranslations` / `getTranslations` (Server Components) | ⚠️ Підтримується на рівні сторінки, але потребує передачі t-функцій по дереву компонентів для дочірніх серверних компонентів | ✅ SSR через Nuxt/Vue SSR (без RSC)                                     |
| **Tree-shaking (завантаження тільки використаного вмісту)** | ✅ Так, за компонентом під час збірки через плагіни Babel/SWC                                                                       | ⚠️ Зазвичай завантажує все (можна поліпшити з namespace/кодом розділення)                                                    | ⚠️ Зазвичай завантажує все                                                                                                                              | ❌ За замовчуванням ні                                            | ⚠️ Часткова                                                  | ⚠️ Часткова                                                                                                                  | ⚠️ Часткова (з розділенням коду/ручним налаштуванням)                   |
| **Ледача завантаження**                                     | ✅ Так, за локалею / за словником                                                                                                   | ✅ Так (наприклад, backends/namespaces за запитом)                                                                           | ✅ Так (розділені пакети локалей)                                                                                                                       | ✅ Так (динамічне імпортування каталогу)                          | ✅ Так (за маршрутом/локалю), потрібне управління namespace  | ✅ Так (за маршрутом/локалю), потрібне управління namespace                                                                  | ✅ Так (асинхронні повідомлення локалей)                                |
| **Очищення невикористаного вмісту**                         | ✅ Так, за словником під час збірки                                                                                                 | ❌ Ні, тільки через ручне розділення namespace                                                                               | ❌ Ні, всі оголошені повідомлення включені в bundle                                                                                                     | ✅ Так, невикористовані ключі виявлені та видалені під час збірки | ❌ Ні, можна керувати вручну з управлінням namespace         | ❌ Ні, можна керувати вручну з управлінням namespace                                                                         | ❌ Ні, можливо тільки через ручне ледаче завантаження                   |
| **Управління великими проектами**                           | ✅ Заохочує модульну структуру, підходить для дизайн-системи                                                                        | ⚠️ Потрібна хороша дисципліна у файлах                                                                                       | ⚠️ Центральні каталоги можуть стати великими                                                                                                            | ⚠️ Може стати складною                                            | ✅ Модульна з налаштуванням                                  | ✅ Модульна з налаштуванням                                                                                                  | ✅ Модульна з Vue Router/Nuxt i18n налаштуванням                        |

## Зірки на GitHub

Зірки GitHub відображають популярність, довіру спільноти та довгострокову актуальність. Вони не вимірюють технічну якість, але показують, скільки розробників вважають проєкт корисним, стежать за ним і можуть його впровадити. Це допомагає порівнювати інтерес і зростання екосистеми.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Активність комітів

Зірки показують популярність. Коміти показують, скільки роботи вкладено в проєкт. На момент написання Intlayer має близько 7 500 комітів: більше, ніж більшість порівнюваних тут бібліотек, і приблизно в 5 разів більше, ніж `next-intl` чи `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer це монорепозиторій, тож до підрахунку входять усі пакети для фреймворків, CLI та документація. Сприймайте коміти як показник активності, а не якості.

## Завантаження npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Завантаження грають на руку старим рішенням: бібліотеку, випущену роки тому, досі встановлює кожен проєкт, що обрав її тоді, кожен запуск CI та кожен залежний від неї package. Це число вимірює радше інерцію, ніж новий вибір.

ШІ-асистенти посилюють ефект. `next-intl`, `i18next` та `vue-i18n` широко представлені в їхньому навчальному коді, тож вони пропонують їх за замовчуванням, не порівнюючи альтернативи, і кожна підказка живить наступну. Порівнюйте за бенчмарком, а не за завантаженнями.

## Взаємосумісність

`intlayer` може керувати й вашими namespaces `react-intl`, `react-i18next`, `next-intl`, `next-i18next` та `vue-i18n`: оголошуйте контент у форматі своєї бібліотеки, а Intlayer згенерує namespaces там, де потрібно (наприклад, `/messages/{{locale}}/{{namespace}}.json`).

Щоб зберегти API поточної бібліотеки, використовуйте **compat-адаптери**: пакети з тим самим API, що в `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` та інших, але на словниках Intlayer. Ви мігруєте поступово, не переписуючи код. Див. [документацію compat-адаптерів](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md).

- [документацію адаптерів сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

## Поширені запитання

<FAQ>

<Question title="Які є різні рішення для інтернаціоналізації додатків JavaScript?">

Співіснують три покоління:

- **Бібліотеки каталогів часу виконання (runtime)**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`.
- **Бібліотеки повідомлень часу компіляції**: `Lingui`, `Paraglide`, `react-intl` та `next-intl`.
- **Бібліотеки з шаром контенту (Content layer)**: `Intlayer`. Оголошення поруч із компонентом, tree-shaking, типи TypeScript, переклад за допомогою AI та візуальний редактор.

</Question>
<Question title="Скільки i18n додає до розміру бандла?">

Набагато менше, ніж конфігурація на namespaces: сторінка ніколи не завантажує каталог, який не відображає. Розмітка, відрендерена на сервері, отримує контент на сервері, а компілятор під час збірки замінює виклики `useIntlayer` саме тими записами словника, які використовує компонент, відкидаючи невикористані ключі та мови. [Динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) ділять решту за локалями. Порівняно зі звичними альтернативами бандл і сторінки менші до 50%. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [Динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Чи можу я мігрувати з i18next, next-intl або react-i18next без переписування моїх компонентів?">

Так, двома шляхами. Переносьте контент поступово за [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md) або [посібником з міграції з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md). Або збережіть поточний API: [compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) повторюють API `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` та `Lingui` на словниках Intlayer. Змінюються імпорти, а не код компонентів.

- [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [посібником з міграції з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md)
- [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. Спрямуйте на них [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), наприклад `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Ваші файли лишаються джерелом істини, і переклади записуються назад у них. Каталоги gettext `.po` працюють так само, а [файли за локалями](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дають змогу розділити контент за мовами, а не тримати всі локалі в одному файлі. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) і [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) ще працюють у v10, але застаріли й будуть вилучені в одній із наступних версій.

- [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)
- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. `npx intlayer extract` виносить рядки для користувача з вихідних файлів у `.content`-файл поруч із кожним, тож ви переглядаєте diff, а не копіюєте рядки вручну. Див. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Для повної автоматизації [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збірки для JSX, TSX, Vue та Svelte, перегенеровуючи словники за кожної зміни, без ключів для підтримки. Він спирається на статичний аналіз, тож рядки, що існують лише в runtime, йому недоступні, і потрібні кілька анотацій, щоб відрізняти текст для користувача від логіки застосунку.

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
<Question title="Чим Intlayer відрізняється від next-intl?">

`next-intl` — це шар повідомлень для Next.js: JSON-файли за локалями, які читаються через `useTranslations`. Intlayer — це шар контенту: оголошення лежать поруч із компонентом, типізуються з самого оголошення й компілюються за компонентами, тож сторінка віддає лише те, що відображає. Він також покриває те, що `next-intl` лишає вам: ШІ-переклад, візуальний редактор, Intlayer Studio та перевірку відсутніх перекладів у CI. Щоб зберегти API `next-intl`, скористайтеся [compat-адаптером](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md).

- [адаптер сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

</Question>
<Question title="Чим Intlayer відрізняється від i18next та react-i18next?">

`i18next` розв'язує рядкові ключі за namespaces у runtime: перейменований чи помилковий ключ тихо не спрацьовує, а кожен namespace, якого торкається сторінка, завантажується повністю. Intlayer розв'язує контент під час збірки за згенерованими типами: хибний ключ — це помилка компіляції, і в бандл потрапляють лише відображувані записи. У `i18next` більше плагінів і довша історія; в Intlayer — типізація, розмір бандла та інструменти редагування й автоматизації. Див. [посібник з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md) або [compat-адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md).

- [посібник з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [адаптер сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

</Question>
<Question title="Чи є Intlayer швидшим або легшим за альтернативи?">

За розміром бандла та сторінок — так: до 50% менше, ніж конфігурації на namespaces. [Бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md) публікує методику й цифри за фреймворками, зокрема [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md) та [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md), тож їх можна відтворити.

- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)
- [Найкраще i18n рішення для Next.js у 2027 році - Звіт бенчмарку](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)
- [Найкраще i18n-рішення для TanStack Start: бенчмарк 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)
- [Найкраще i18n рішення для Vue у 2027 році - Звіт про бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/vue.md)
- [Найкраще i18n рішення для Svelte у 2027 році - Звіт про бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/svelte.md)

</Question>
<Question title="Чи варто мігрувати наявний додаток?">

Залежить від того, що болить зараз. Якщо це розмір бандла, тихо пропущені переклади чи перекладачі, залежні від розробника, міграція окупається. Якщо каталоги малі й стабільні, виграш менший. Переписувати не потрібно: [compat-адаптери](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) зберігають ваш API, а [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) лишають JSON-файли джерелом істини, поки обидва шари співіснують ([sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) у v10 застарів).

- [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)
- [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)
- [плагін sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)

</Question>
<Question title="Що пропонує Intlayer, чого немає в інших бібліотеках i18n?">

Підтримку [Markdown вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md), завантаження контенту з CMS, інтегрований візуальний редактор, автоматичний переклад через AI з прапорцем `--git-diff` та автодоповнення TypeScript на основі структури компонентів. А також: завантаження контенту з файлів, [оновлення наживо](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/live.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md), [компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md), [варіанти контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/variants.md) для A/B-тестів, [аналітику](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md), [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md) та [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md).

- [Markdown вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- [Файли оголошення контенту (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)
- [intlayer live: синхронізація контенту CMS у рантаймі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/live.md)
- [Візуальний редактор Intlayer: редагування контенту в контексті](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Intlayer Compiler | Автоматизоване витягування контенту для i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)
- [Варіанти: A/B-тести та альтернативний контент](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/variants.md)
- [Intlayer Analytics: покази контенту та A/B-тести](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md)
- [MCP-сервер Intlayer для ШІ-асистентів](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [Мовний сервер Intlayer (LSP) для вашої IDE](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [Intlayer Agent Skills для ШІ-агентів розробки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Question>
<Question title="Чи можу я використовувати Intlayer лише як менеджер перекладів і зберегти поточну бібліотеку?">

Так. Intlayer може генерувати простори імен у форматі та шляху, очікуваному вашою поточною бібліотекою (наприклад `/messages/{locale}/{namespace}.json`), що дозволяє використовувати CLI та редактор Intlayer без зміни коду додатку.

</Question>
<Question title="Чи є Intlayer безкоштовним та відкритим кодом?">

Так, під ліцензією Apache 2.0, включно з комерційним використанням. Хмарна Studio - це додаткова послуга, яку також можна [розгорнути на власному сервері](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md).

- [розгорнути на власному сервері](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)

</Question>

</FAQ>
