---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Markdown-контент в Intlayer"
description: "Оголошуйте перекладений Markdown в Intlayer через md() або файли .content.md і рендерте його власними компонентами в будь-якому фреймворку."
keywords:
  - Markdown
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Next.js
  - JavaScript
  - React
  - Remix
  - Astro
slugs:
  - doc
  - concept
  - content
  - markdown
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Angular: render nodes with `useTrustedHTML` to keep custom tags"
  - version: 8.11.0
    date: 2026-05-28
    changes: "Дозволити попередній синтаксичний аналіз AST Markdown для SSR / гідратації"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Додано підтримку файлів `.content.md`"
  - version: 8.5.0
    date: 2026-03-24
    changes: "Додано об'єкт плагіна `intlayerMarkdown`; використовуйте `app.use(intlayerMarkdown)` замість `app.use(installIntlayerMarkdown)`. Імпорт переміщено з `{{framework}}-intlayer` до `{{framework}}-intlayer/markdown`"
  - version: 8.0.0
    date: 2026-01-22
    changes: "Додано утиліту MarkdownRenderer / useMarkdownRenderer / renderMarkdown та опцію forceInline. Автоматичне оформлення вмісту markdown, підтримка MDX та SSR"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Markdown / Вміст форматованого тексту

Intlayer підтримує форматований текст на Markdown для такого вмісту, як блоги та статті.

## Оголошення вмісту Markdown

Оголошуйте Markdown за допомогою функції `md`, у файлі `.content.md` або звичайним рядком із синтаксисом Markdown, якщо увімкнено `contentAutoTransformation`.

<Tabs>
  <Tab label=".content.md" value=".content.md">

    Починаючи з версії `8.10.0`, ви можете оголошувати вміст Markdown безпосередньо у файлах `.content.md`. Intlayer автоматично виявлятиме та аналізуватиме вміст Markdown.

    ```md fileName="markdown-file.en.content.md"
    ---
    key: my-markdown-content
    description: Мій вміст
    locale: en
    ---

    # Мій вміст

    Ось приклад вмісту markdown
    ```

    Необов'язкове поле `locale` у front-matter задає локаль вмісту. Типово це локаль за замовчуванням, яка також слугує резервною, коли для локалі немає перекладу.

    Приклад структури файлів:

    ```text
    content
    ├── markdown-file.en.content.md
    ├── markdown-file.fr.content.md
    └── markdown-file.es.content.md
    ```

    У front-matter ви можете додати будь-які властивості, визначені у [Визначенні словника](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

  </Tab>
  <Tab label="Ручне обгортання" value="manual-wrapping">
    Використовуйте функцію `md` для явного оголошення вмісту Markdown. Це корисно, якщо ви хочете переконатися, що рядок обробляється як Markdown, навіть якщо він не містить очевидного синтаксису.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, type Dictionary } from "intlayer";

    const markdownDictionary = {
      key: "app",
      content: {
        myMarkdownContent: md("## Мій заголовок \n\nLorem Ipsum"),
      },
    } satisfies Dictionary;

    export default markdownDictionary;
    ```

  </Tab>

  <Tab label="Зовнішні файли" value="external-files">
    Імпортуйте файли `.md` безпосередньо за допомогою функції `file`.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: md(file("./myMarkdown.en.md")),
          uk: md(file("./myMarkdown.uk.md")),
        }),
      },
    };
    ```

  </Tab>

  <Tab label="Автоматичне виявлення" value="automatic-detection">
    Якщо рядок містить типові індикатори Markdown (наприклад, заголовки, списки, посилання тощо), Intlayer автоматично перетворить його.

    ```typescript fileName="markdownDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // Увімкнути автоматичне виявлення вмісту Markdown - Можна налаштувати глобально в intlayer.config.ts
      content: {
        myMarkdownContent: "## Мій заголовок \n\nLorem Ipsum",
      },
    };
    ```

  </Tab>

</Tabs>

## Рендеринг Markdown

Intlayer надає два незалежні способи рендерингу Markdown:

1. **Через `useIntlayer`**
   Intlayer автоматично перетворює вузол `md` у нативний вихідний формат фреймворку (JSX, VNode, HTML-рядок).
   - Frontmatter аналізується та надається як `.metadata`. Ви можете перевизначити рендеринг на двох рівнях, глобально за допомогою `MarkdownProvider` (або еквівалента фреймворку) та локально для кожного вузла за допомогою `.use()`. Обидва підходи можна комбінувати; `.use()` має пріоритет над `MarkdownProvider`, який має пріоритет над поведінкою за замовчуванням.

2. **Допоміжні утиліти**: `<MarkdownRenderer />`, `useMarkdownRenderer()` та `renderMarkdown()` є самостійними інструментами, які приймають **тільки необроблені рядки Markdown**. Вони не залежать від `useIntlayer` і не працюють з оформленими вузлами, які він повертає.

Рендеринг Markdown підтримує **MDX**, використовуйте будь-який компонент JSX/фреймворку за назвою безпосередньо у вашому Markdown.

### 1. Автоматичний рендеринг (через `useIntlayer`)

<Tabs group="framework">
  <Tab label="React" value="react">
    Вузли Markdown можна рендерити безпосередньо як JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "react-intlayer";
    import { MarkdownProvider } from "react-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");

      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX-компонент
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Якщо `MarkdownProvider` відсутній, Intlayer рендеритиме markdown, використовуючи стандартний парсер Markdown у JSX.

    Ви також можете надати локальні перевизначення для конкретних вузлів за допомогою методу `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Ви можете отримати Markdown як рядок:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">
    Вузли Markdown можна рендерити безпосередньо як JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "next-intlayer";
    import { MarkdownProvider } from "next-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");

      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX-компонент
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Якщо `MarkdownProvider` відсутній, Intlayer рендеритиме markdown, використовуючи стандартний парсер Markdown у JSX.

    Ви також можете надати локальні перевизначення для конкретних вузлів за допомогою методу `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Ви можете отримати Markdown як рядок:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    У Vue вміст Markdown можна рендерити за допомогою вбудованого тегу `component` або безпосередньо як вузол.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myMarkdownContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myMarkdownContent" />
    </template>
    ```

    Глобальне налаштування через плагін `intlayerMarkdown` (підтримує власні компоненти MDX):

    ```ts fileName="main.ts"
    import { h } from "vue";
    import { intlayerMarkdown } from "vue-intlayer/markdown";

    app.use(intlayerMarkdown, {
      components: {
        h1: (props) => h('h1', { style: { color: 'green' } }, props.children),
        MyButton: (props) => h('button', props), // MDX-компонент
      },
    });
    ```

    > Якщо плагін `intlayerMarkdown` не встановлено, Intlayer рендеритиме за допомогою компілятора за замовчуванням.

    Ви також можете надати локальні перевизначення для конкретних вузлів за допомогою методу `.use()`:

    ```vue
    <component :is="myMarkdownContent.use({
      h1: (props) => h('h1', { style: { color: 'red' } }, props.children),
    })" />
    ```

    Ви можете отримати Markdown як рядок:

    ```vue
    {{ myMarkdownContent.value }}
    {{ String(myMarkdownContent) }}
    {{ myMarkdownContent.toString() }}
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```vue
    <component :is="myMarkdownContent.metadata" />
    <component :is="myMarkdownContent.metadata.title" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    Svelte за замовчуванням рендерить Markdown як HTML-рядок. Використовуйте `{@html}`, щоб його відрендерити.

    ```svelte fileName="App.svelte"
    <script lang="ts">
    import { useIntlayer } from "svelte-intlayer";
    import { MarkdownProvider } from "svelte-intlayer/markdown";
    import MyHeading from "./MyHeading.svelte";

    const content = useIntlayer("app");
    </script>

    <MarkdownProvider components={{ h1: MyHeading }}>
      {@html $content.myMarkdownContent}
    </MarkdownProvider>
    ```

    > Якщо `MarkdownProvider` відсутній, Intlayer рендеритиме markdown за допомогою компілятора за замовчуванням.

    Ви також можете надати локальні перевизначення для конкретних вузлів за допомогою методу `.use()`:

    ```svelte
    {@html $content.myMarkdownContent.use({ ... })}
    ```

    Ви можете отримати Markdown як рядок:

    ```svelte
    {$content.myMarkdownContent.value}
    {String($content.myMarkdownContent)}
    {$content.myMarkdownContent.toString()}
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```svelte
    {$content.myMarkdownContent.metadata}
    {$content.myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact підтримує вузли Markdown безпосередньо у JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "preact-intlayer";
    import { MarkdownProvider } from "preact-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");
      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX-компонент
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Якщо `MarkdownProvider` відсутній, Intlayer рендеритиме markdown, використовуючи стандартний парсер Markdown у JSX.

    Ви також можете надати локальні перевизначення для конкретних вузлів за допомогою методу `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Ви можете отримати Markdown як рядок:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid підтримує вузли Markdown безпосередньо у JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "solid-intlayer";
    import { MarkdownProvider } from "solid-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");
      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX-компонент
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Якщо `MarkdownProvider` відсутній, Intlayer рендеритиме markdown, використовуючи стандартний парсер Markdown у JSX.

    Ви також можете надати локальні перевизначення для конкретних вузлів за допомогою методу `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
    })}
    ```

    Ви можете отримати Markdown як рядок:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular рендерить Markdown-контент через `[innerHTML]` і `useTrustedHTML()`: ваші кастомні теги зберігаються й рендеряться вашими компонентами. Див. [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/angular-intlayer/useTrustedHTML.md).

    ```typescript fileName="app.component.ts"
    import { Component } from "@angular/core";
    import { useIntlayer } from "angular-intlayer";
    import { useTrustedHTML } from "angular-intlayer/markdown";

    @Component({
      selector: "app-root",
      template: `<div [innerHTML]="renderHTML(content().myMarkdownContent)"></div>`,
    })
    export class AppComponent {
      content = useIntlayer("app");
      renderHTML = useTrustedHTML();
    }
    ```

    > Якщо провайдер IntlayerMarkdown не налаштовано, Intlayer рендеритиме за допомогою компілятора за замовчуванням.

    Ви також можете надати локальні перевизначення для конкретних вузлів за допомогою методу `.use()`:

    ```typescript
    content().myMarkdownContent.use({
      h1: { class: "text-3xl font-bold" },
    })
    ```

    Ви можете отримати Markdown як рядок:

    ```typescript
    content().myMarkdownContent.value
    String(content().myMarkdownContent)
    content().myMarkdownContent.toString()
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```typescript
    content().myMarkdownContent.metadata
    content().myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    У Remix 3 вузли Markdown відтворюються на сервері в рядок HTML. Вставте його за допомогою пропу `innerHTML` у Remix JSX або за допомогою `html.raw` у поданні `html-template`.

    ```tsx fileName="src/views/home.tsx"
    import { useIntlayer } from "remix-intlayer";

    export const HomePage = () => () => {
      const { myMarkdownContent } = useIntlayer("app");

      return <div innerHTML={myMarkdownContent.value} />;
    };
    ```

    ```ts fileName="src/views/home.ts"
    import { html } from "remix/html-template";
    import { useIntlayer } from "remix-intlayer";

    export const renderHomePage = () => {
      const { myMarkdownContent } = useIntlayer("app");

      return html.raw`<div>${myMarkdownContent.value}</div>`;
    };
    ```

    > Remix екранує інтерпольовані значення за замовчуванням. `innerHTML` та `html.raw` це два способи відмови від екранування, що й потрібно для відтвореного рядка Markdown.

    Ви також можете надати локальні перевизначення для певних тегів за допомогою методу `.use()`. Перевизначення це функції, які повертають рядок HTML:

    ```tsx
    <div
      innerHTML={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value`: це відрендерений HTML-рядок, тоді як `String()` / `.toString()` повертають необроблений вихідний код Markdown:

    ```tsx
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```tsx
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    В Astro вузли Markdown відтворюються в рядок HTML. Вставте його за допомогою директиви `set:html` у шаблоні або за допомогою `innerHTML` у клієнтському тегу `<script>`.

    ```astro fileName="src/pages/index.astro"
    ---
    import { useIntlayer } from "astro-intlayer";

    const { myMarkdownContent } = useIntlayer("app");
    ---

    <div set:html={myMarkdownContent.value} />
    ```

    ```astro fileName="src/components/Content.astro"
    <div id="content"></div>

    <script>
      import { useIntlayer } from "astro-intlayer";

      const { myMarkdownContent } = useIntlayer("app");

      document.querySelector("#content")!.innerHTML = myMarkdownContent.value;
    </script>
    ```

    > Astro екранує `{вирази}` за замовчуванням. `set:html` це спосіб відмови від екранування, що й потрібно для відтвореного рядка Markdown.

    Ви також можете надати локальні перевизначення для певних тегів за допомогою методу `.use()`. Перевизначення це функції, які повертають рядок HTML:

    ```astro
    <div
      set:html={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value`: це відрендерений HTML-рядок, тоді як `String()` / `.toString()` повертають необроблений вихідний код Markdown:

    ```astro
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    І ви можете отримати доступ до метаданих markdown наступним чином:

    ```astro
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
</Tabs>

### 2. Допоміжні утиліти (тільки рядки Markdown)

Ці утиліти рендерять **тільки необроблені рядки Markdown** і не залежать від `useIntlayer`. Використовуйте їх, коли вам потрібно відрендерити Markdown з джерел, відмінних від ваших словників.

<Tabs group="framework">
  <Tab label="React" value="react">

    #### Компонент `<MarkdownRenderer />`

    Рендерить рядок Markdown з певними опціями.

    ```tsx
    import { MarkdownRenderer } from "react-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Мій Заголовок"}
    </MarkdownRenderer>
    ```

    #### Хук `useMarkdownRenderer()`

    Отримайте попередньо налаштовану функцію рендерингу.

    ```tsx
    import { useMarkdownRenderer } from "react-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# Мій Заголовок");
    ```

    #### Утиліта `renderMarkdown()`
    Окрема утиліта для рендерингу поза компонентами.

    ```tsx
    import { renderMarkdown } from "react-intlayer/markdown";

    const jsx = renderMarkdown("# Мій Заголовок", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    #### Компонент `<MarkdownRenderer />`

    Рендерить рядок Markdown з певними опціями.

    ```tsx
    import { MarkdownRenderer } from "next-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Мій Заголовок"}
    </MarkdownRenderer>
    ```

    #### Хук `useMarkdownRenderer()`

    Отримайте попередньо налаштовану функцію рендерингу.

    ```tsx
    import { useMarkdownRenderer } from "next-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# Мій Заголовок");
    ```

    #### Утиліта `renderMarkdown()`
    Окрема утиліта для рендерингу поза компонентами.

    ```tsx
    import { renderMarkdown } from "next-intlayer/markdown";

    const jsx = renderMarkdown("# Мій Заголовок", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### Компонент `<MarkdownRenderer />`

    ```vue
    <script setup>
    import { MarkdownRenderer } from "vue-intlayer/markdown";
    </script>

    <template>
      <MarkdownRenderer :forceBlock="true" content="# Мій Заголовок" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### Компонент `<MarkdownRenderer />`

    ```svelte
    <script lang="ts">
    import { MarkdownRenderer } from "svelte-intlayer/markdown";
    </script>

    <MarkdownRenderer forceBlock={true} value="# Мій Заголовок" />
    ```

    #### Хук `useMarkdownRenderer()`

    ```svelte
    <script lang="ts">
    import { useMarkdownRenderer } from "svelte-intlayer/markdown";
    const render = useMarkdownRenderer();
    </script>

    {@html render("# Мій Заголовок")}
    ```

    #### Утиліта `renderMarkdown()`

    ```svelte
    <script lang="ts">
    import { renderMarkdown } from "svelte-intlayer/markdown";
    </script>

    {@html renderMarkdown("# Мій Заголовок")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    #### Компонент `<MarkdownRenderer />`

    ```tsx
    import { MarkdownRenderer } from "preact-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Мій Заголовок"}
    </MarkdownRenderer>
    ```

    #### Хук `useMarkdownRenderer()`

    ```tsx
    import { useMarkdownRenderer } from "preact-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# Мій Заголовок")}</div>;
    ```

    #### Утиліта `renderMarkdown()`

    ```tsx
    import { renderMarkdown } from "preact-intlayer/markdown";

    return <div>{renderMarkdown("# Мій Заголовок")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    #### Компонент `<MarkdownRenderer />`

    ```tsx
    import { MarkdownRenderer } from "solid-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Мій Заголовок"}
    </MarkdownRenderer>
    ```

    #### Хук `useMarkdownRenderer()`

    ```tsx
    import { useMarkdownRenderer } from "solid-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# Мій Заголовок")}</div>;
    ```

    #### Утиліта `renderMarkdown()`

    ```tsx
    import { renderMarkdown } from "solid-intlayer/markdown";

    return <div>{renderMarkdown("# Мій Заголовок")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### Сервіс `IntlayerMarkdownService`
    Рендерить рядок Markdown за допомогою сервісу.

    ```typescript
    import { IntlayerMarkdownService } from "angular-intlayer/markdown";

    export class MyComponent {
      constructor(private markdownService: IntlayerMarkdownService) {}

      renderMarkdown(markdown: string) {
        return this.markdownService.renderMarkdown(markdown);
      }
    }
    ```

    > Сервісу потрібен `createIntlayerMarkdownProvider()` у `providers`. Без нього рядок повертається без змін, а AST перетворюється на порожній рядок.

  </Tab>
  <Tab label="Remix" value="remix">
    #### Хук `useMarkdownRenderer()`

    Отримайте функцію рендерингу, попередньо налаштовану за допомогою `installIntlayerMarkdown()`. Вона повертає рядок HTML.

    ```tsx
    import { useMarkdownRenderer } from "remix-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });

    return <div innerHTML={renderMarkdown("# My Title")} />;
    ```

    #### Утиліта `renderMarkdown()`

    Автономна утиліта, яка ігнорує глобальну конфігурацію.

    ```tsx
    import { renderMarkdown } from "remix-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### Хук `useMarkdownRenderer()`

    Отримайте функцію рендерингу, попередньо налаштовану за допомогою `installIntlayerMarkdown()`. Вона повертає рядок HTML.

    ```astro
    ---
    import { useMarkdownRenderer } from "astro-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });
    ---

    <div set:html={renderMarkdown("# My Title")} />
    ```

    #### Утиліта `renderMarkdown()`

    Автономна утиліта, яка ігнорує глобальну конфігурацію.

    ```astro
    ---
    import { renderMarkdown } from "astro-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## Глобальне налаштування за допомогою `MarkdownProvider`

`MarkdownProvider` (або його еквівалент у фреймворку) задає типові налаштування рендерингу для всього застосунку, як для `useIntlayer`, так і для допоміжних утиліт. `.use()` перевизначає їх на рівні вузла.

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "react-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 style={{color: 'green'}} {...props} />,
          a: ({ href, ...props }) => <a style={{color: 'red'}} {...props} />,
          MyCustomJSXComponent: (props) => <span style={{color: 'red'}} {...props} />,
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```


    > Підтримується MDX, будь-яка назва компонента, яка використовується всередині вашого Markdown (наприклад, `<MyCustomJSXComponent />`), розпізнається відповідно до карти `components`.

    Ви також можете використовувати власний рендерер markdown:

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "react-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          // Use dynamic import to reduce the bundle size of your application
          const { renderMarkdown } = await import('react-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```

    > Імпортуйте рендерер Markdown динамічно, щоб зменшити розмір бандлу.

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "next-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 style={{color: 'green'}} {...props} />,
          a: ({ href, ...props }) => <a style={{color: 'red'}} {...props} />,
          MyCustomJSXComponent: (props) => <span style={{color: 'red'}} {...props} />,
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```


    > Підтримується MDX, будь-яка назва компонента, яка використовується всередині вашого Markdown (наприклад, `<MyCustomJSXComponent />`), розпізнається відповідно до карти `components`.

    Ви також можете використовувати власний рендерер markdown:

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "next-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          // Use dynamic import to reduce the bundle size of your application
          const { renderMarkdown } = await import('next-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```

    > Імпортуйте рендерер Markdown динамічно, щоб зменшити розмір бандлу.

  </Tab>
  <Tab label="Vue" value="vue">

    ```typescript fileName="main.ts"
    import { createApp, h } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerMarkdown } from "vue-intlayer/markdown";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerMarkdown, {
      components: {
        h1: (props) =>
        h('h1', { style: { color: 'orange' }, ...props }, props.children),
        ComponentDemo: () => h('div', { style: { background: 'grey' } }, 'DEMO'),
        bold: (props) => h('strong', props),
        code: (props) => h('code', props),
      },
    });

    app.mount("#app");
    ```


    > Підтримується MDX, будь-яка назва компонента, яка використовується всередині вашого Markdown (наприклад, `<MyCustomJSXComponent />`), розпізнається відповідно до карти `components`.

    Ви також можете використовувати власний рендерер markdown:

    ```typescript fileName="main.ts"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerMarkdown } from "vue-intlayer/markdown";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerMarkdown, {
      renderMarkdown: async (md) => {
        const { renderMarkdown } = await import('vue-intlayer/markdown');
        return renderMarkdown(md);
      },
    });

    app.mount("#app");
    ```

    > Імпортуйте рендерер Markdown динамічно, щоб зменшити розмір бандлу.

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { MarkdownProvider } from "svelte-intlayer/markdown";
      import MyHeading from "./MyHeading.svelte";
    </script>

    <MarkdownProvider
      components={{
        h1: MyHeading,
      }}
    >
      <slot />
    </MarkdownProvider>
    ```


    > Підтримується MDX, будь-яка назва компонента, яка використовується всередині вашого Markdown (наприклад, `<MyCustomJSXComponent />`), розпізнається відповідно до карти `components`.

    Ви також можете використовувати власний рендерер markdown:

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { MarkdownProvider } from "svelte-intlayer/markdown";
    </script>

    <MarkdownProvider
      renderMarkdown={async (md) => {
        const { renderMarkdown } = await import('svelte-intlayer/markdown');
        return renderMarkdown(md);
      }}
    >
      <slot />
    </MarkdownProvider>
    ```

    > Імпортуйте рендерер Markdown динамічно, щоб зменшити розмір бандлу.

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "preact-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 className="text-2xl font-bold">{children}</h1>,
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```


    > Підтримується MDX, будь-яка назва компонента, яка використовується всередині вашого Markdown (наприклад, `<MyCustomJSXComponent />`), розпізнається відповідно до карти `components`.

    Ви також можете використовувати власний рендерер markdown:

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "preact-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          const { renderMarkdown } = await import('preact-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```

    > Імпортуйте рендерер Markdown динамічно, щоб зменшити розмір бандлу.

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "solid-intlayer/markdown";

    export const AppProvider = (props) => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 class="text-2xl font-bold">{props.children}</h1>,
        }}
      >
        {props.children}
      </MarkdownProvider>
    );
    ```


    > Підтримується MDX, будь-яка назва компонента, яка використовується всередині вашого Markdown (наприклад, `<MyCustomJSXComponent />`), розпізнається відповідно до карти `components`.

    Ви також можете використовувати власний рендерер markdown:

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "solid-intlayer/markdown";

    export const AppProvider = (props) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          const { renderMarkdown } = await import('solid-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {props.children}
      </MarkdownProvider>
    );
    ```

    > Імпортуйте рендерер Markdown динамічно, щоб зменшити розмір бандлу.

  </Tab>
  <Tab label="Angular" value="angular">

    Зареєструйте компоненти тегів Markdown, стандартних або власних, через `provideIntlayerMarkdownComponents`. Кожен повертає HTML. Вони рендерять вузли, які ви передаєте в `useTrustedHTML()`.

    ```typescript fileName="app.config.ts"
    import type { ApplicationConfig } from "@angular/core";
    import { provideIntlayerMarkdownComponents } from "angular-intlayer/markdown";

    export const appConfig: ApplicationConfig = {
      providers: [
        provideIntlayerMarkdownComponents({
          h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
          MyCustomComponent: ({ children }) =>
            `<aside class="callout">${children}</aside>`,
        }),
      ],
    };
    ```

    > Підтримується MDX, будь-яка назва компонента, яка використовується всередині вашого Markdown (наприклад `<MyCustomComponent />`), зіставляється з цими компонентами. Див. [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/angular-intlayer/useTrustedHTML.md).

    Ви також можете використовувати власний рендерер markdown, функцію, яка повертає HTML:

    ```typescript fileName="app.config.ts"
    import type { ApplicationConfig } from "@angular/core";
    import {
      compileMarkdown,
      createIntlayerMarkdownProvider,
    } from "angular-intlayer/markdown";

    export const appConfig: ApplicationConfig = {
      providers: [
        createIntlayerMarkdownProvider((markdown) =>
          compileMarkdown(markdown, { forceBlock: true })
        ),
      ],
    };
    ```

  </Tab>
  <Tab label="Remix" value="remix">

    У Remix немає дерева компонентів для розміщення провайдера, тому конфігурація встановлюється один раз як синглтон під час запуску сервера. Вона налаштовує рендерер, що повертається `useMarkdownRenderer()`. Вузли `md`, що повертаються `useIntlayer`, відтворюються за допомогою компілятора за замовчуванням; перевизначайте їхні теги для кожного вузла за допомогою `.use()`.

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });
    ```

    Ви також можете використовувати власний рендерер markdown:

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > Використовуйте `installIntlayerMarkdownDynamic(async () => …)` для відкладеного завантаження самого рендерера; завантажувач виконується лише під час першого виклику.

  </Tab>
  <Tab label="Astro" value="astro">

    В Astro немає дерева компонентів для розміщення провайдера, тому конфігурація встановлюється один раз як синглтон у middleware (сервер) та в клієнтському тегу `<script>` (браузер). Вона налаштовує рендерер, що повертається `useMarkdownRenderer()`. Вузли `md`, що повертаються `useIntlayer`, відтворюються за допомогою компілятора за замовчуванням; перевизначайте їхні теги для кожного вузла за допомогою `.use()`.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";
    import { defineMiddleware } from "astro:middleware";

    // Запускається один раз під час запуску сервера; сам middleware Intlayer
    // реєструється інтеграцією перед цим файлом.
    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    Ви також можете використовувати власний рендерер markdown:

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > Використовуйте `installIntlayerMarkdownDynamic(async () => …)` для відкладеного завантаження самого рендерера; завантажувач виконується лише під час першого виклику.

  </Tab>
</Tabs>

## Suspense

Рендерер Markdown завантажується динамічно: фрагмент парсера займає близько 55 кБ, і його синхронне завантаження затримало б перший рендеринг та погіршило First Contentful Paint (FCP).

Intlayer використовує API Suspense від React: завантажує парсер у фоні та викидає Promise під час завантаження.

Оберніть компоненти, що рендерять Intlayer Markdown, у межу `<Suspense>`. Поки фрагмент завантажується, показується fallback, а решта DOM рендериться одразу.

Попередження: без межі `<Suspense>` React призупиняється на кореневому рівні та блокує все дерево компонентів, доки не завантажиться фрагмент у 55 кБ.

<Tabs>
  <Tab label="Next.js" value="nextjs">

У маршрутизаторі Next.js App Router ви можете використовувати або React `Suspense` для клієнтських компонентів, або файл `loading.tsx` для серверних компонентів.

**Клієнтський компонент:**

```tsx fileName="components/MyComponent.tsx"
"use client";
import { useIntlayer } from "next-intlayer";
import { Suspense } from "react";

const MyComponent = () => {
  const markdownContent = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

**Серверний компонент з `loading.tsx`:**

```tsx fileName="app/loading.tsx"
export default function Loading() {
  return <div>Loading...</div>;
}
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "next-intlayer/server";

const MyPage = () => {
  const markdownContent = useIntlayer("my-markdown");
  return <div>{markdownContent}</div>;
};

export default MyPage;
```

  </Tab>

  <Tab label="React" value="react">

```tsx
import { useIntlayer } from "react-intlayer";
import { Suspense } from "react";

const MyComponent = () => {
  const markdownContent = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

  </Tab>

  <Tab label="Vue" value="vue">

Vue має вбудований компонент `<Suspense>`. Оберніть компонент, який відображає вміст Markdown, у межу `<Suspense>`.

```vue fileName="MyComponent.vue"
<script setup>
import { useIntlayer } from "vue-intlayer";

const { markdownContent } = useIntlayer("my-markdown");
</script>

<template>
  <Suspense>
    <component :is="markdownContent" />
    <template #fallback>
      <div>Loading...</div>
    </template>
  </Suspense>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Svelte не має еквівалента API Suspense. Використовуйте блок `{#await}` для обробки асинхронного рендерингу вмісту Markdown.

```svelte fileName="MyComponent.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-markdown");
</script>

{#await $content.markdownContent}
  <div>Loading...</div>
{:then rendered}
  {@html rendered}
{/await}
```

  </Tab>
  <Tab label="Preact" value="preact">

Preact підтримує API React Suspense через `preact/compat`.

```tsx fileName="MyComponent.tsx"
import { useIntlayer } from "preact-intlayer";
import { Suspense } from "preact/compat";

const MyComponent = () => {
  const markdownContent = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

  </Tab>
  <Tab label="Solid" value="solid">

Solid має власний компонент `<Suspense>` від `solid-js`.

```tsx fileName="MyComponent.tsx"
import { useIntlayer } from "solid-intlayer";
import { Suspense } from "solid-js";

const MyComponent = () => {
  const { markdownContent } = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

  </Tab>
  <Tab label="Angular" value="angular">

Angular не має API Suspense. Використовуйте відкладені представлення (`@defer`) в Angular для обробки вмісту Markdown із відкладеним завантаженням (потрібен Angular 17+).

```typescript fileName="my.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my",
  template: `
    @defer {
      <div [innerHTML]="content().markdownContent"></div>
    } @loading {
      <div>Loading...</div>
    }
  `,
})
export class MyComponent {
  content = useIntlayer("my-markdown");
}
```

  </Tab>
</Tabs>

## Рендеринг на стороні сервера (SSR) та гідратація

На відміну від таких парсерів, як remark / rehype, Intlayer Markdown не має залежностей і працює і на клієнті, і на сервері.

Він також оптимізує розбір для фреймворків серверного рендерингу (SSR) (Next.js App Router, React Router, Nuxt, SvelteKit тощо).

Замість надсилання сирого Markdown клієнту та розбору в браузері, що коштує продуктивності, заздалегідь розберіть його на сервері в абстрактне синтаксичне дерево (AST).

`parseMarkdown` з пакета Intlayer вашого фреймворку повертає серіалізовне AST (`ParsedMarkdown`), яке передається на фронтенд. Його приймають усі утиліти рендерингу (`<MarkdownRenderer>`, `useMarkdownRenderer` тощо).

### Приклад в архітектурі Сервер/Клієнт

<Tabs group="framework">
  <Tab label="React Router" value="react">

    ```tsx fileName="server.ts"
    import { parseMarkdown } from "react-intlayer/markdown";

    // 1. На сервері: перетворити markdown на серіалізоване AST
    export const loader = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // Повернути AST клієнту у форматі JSON
      return Response.json({ content: ast });
    };
    ```

    ```tsx fileName="client.tsx"
    import { useLoaderData } from "react-router";
    import { MarkdownRenderer } from "react-intlayer/markdown";

    // 2. На клієнті: відрендерити AST безпосередньо без повторного аналізу
    export default function Page() {
      const { content } = useLoaderData();

      // Рендерер приймає або необроблений рядок, або проаналізоване AST
      return <MarkdownRenderer>{content}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="app/page.tsx"
    import { parseMarkdown } from "next-intlayer/markdown";
    import { MarkdownRenderer } from "next-intlayer/markdown";

    export default async function Page() {
      // 1. Перетворити markdown на серіалізоване AST на сервері
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 2. Відрендерити AST безпосередньо
      // У серверному компоненті це працює безшовно і передає AST
    // безпосередньо в базові клієнтські компоненти, якщо це необхідно.
      return <MarkdownRenderer>{ast}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Vue / Nuxt" value="vue">

    ```vue fileName="pages/index.vue"
    <script setup lang="ts">
    import { parseMarkdown } from "vue-intlayer/markdown";
    import { MarkdownRenderer } from "vue-intlayer/markdown";

    // 1. Отримати та перетворити markdown на AST на сервері
    const { data: ast } = await useAsyncData('markdown', () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      return parseMarkdown(markdownString);
    });
    </script>

    <template>
      <!-- 2. На клієнті: відрендерити AST безпосередньо без повторного аналізу -->
      <MarkdownRenderer :content="ast" />
    </template>
    ```

  </Tab>
  <Tab label="SvelteKit" value="svelte">

    ```typescript fileName="+page.server.ts"
    import { parseMarkdown } from "svelte-intlayer/markdown";

    // 1. На сервері: перетворити markdown на серіалізоване AST
    export const load = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // Повернути AST клієнту
      return { content: ast };
    };
    ```

    ```svelte fileName="+page.svelte"
    <script lang="ts">
      import { MarkdownRenderer } from "svelte-intlayer/markdown";
      export let data;
    </script>

    <!-- 2. На клієнті: відрендерити AST безпосередньо без повторного аналізу -->
    <MarkdownRenderer value={data.content} />
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    Angular SSR зазвичай отримує дані на сервері під час початкового завантаження та виконує гідратацію на клієнті. Ви можете використовувати резолвери для передачі AST.

    ```typescript fileName="app.resolver.ts"
    import { Injectable } from "@angular/core";
    import { Resolve } from "@angular/router";
    import { parseMarkdown, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Injectable({ providedIn: "root" })
    export class MarkdownResolver implements Resolve<ParsedMarkdown> {
      resolve(): ParsedMarkdown {
        const markdownString = "## My title \n\nLorem Ipsum";
        // 1. На сервері: перетворити markdown на серіалізоване AST
        return parseMarkdown(markdownString);
      }
    }
    ```

    ```typescript fileName="app.component.ts"
    import { Component } from "@angular/core";
    import { ActivatedRoute } from "@angular/router";
    import { IntlayerMarkdownService, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Component({
      selector: "app-root",
      template: `<div [innerHTML]="renderedMarkdown"></div>`,
    })
    export class AppComponent {
      renderedMarkdown: string = "";

      constructor(
        private route: ActivatedRoute,
        private markdownService: IntlayerMarkdownService
      ) {
        // 2. На клієнті: відрендерити AST безпосередньо без повторного аналізу
        this.route.data.subscribe((data) => {
          this.renderedMarkdown = this.markdownService.renderMarkdown(
            data.markdownAst
          ) as string;
        });
      }
    }
    ```

  </Tab>
  <Tab label="Remix" value="remix">

    Remix 3 виконує рендеринг на сервері та передає HTML потоком, тому жоден AST не повинен передаватися клієнту. Виконайте парсинг один раз і рендеріть AST скрізь, де створюється сторінка:

    ```tsx fileName="src/views/article.tsx"
    import { parseMarkdown, renderMarkdown } from "remix-intlayer/markdown";

    // 1. Парсинг markdown у серіалізований AST (наприклад, один раз під час завантаження модуля)
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");

    export const ArticlePage = () => () => (
      // 2. Рендеринг AST: рендерер приймає вихідний рядок або розібраний AST
      <article innerHTML={renderMarkdown(ast)} />
    );
    ```

  </Tab>
  <Tab label="Astro" value="astro">

    Сторінки Astro рендеряться на сервері, тому жоден AST не повинен передаватися клієнту. Виконайте парсинг Markdown у frontmatter і рендеріть його за допомогою `set:html`:

    ```astro fileName="src/pages/article.astro"
    ---
    import { parseMarkdown, renderMarkdown } from "astro-intlayer/markdown";

    // 1. Парсинг markdown у серіалізований AST
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");
    ---

    <!-- 2. Рендеринг AST: рендерер приймає вихідний рядок або розібраний AST -->
    <article set:html={renderMarkdown(ast)} />
    ```

  </Tab>
</Tabs>

Тоді розбір повністю виконується на сервері, що скорочує час виконання на клієнті та пришвидшує гідратацію.

## Довідник опцій

Ці параметри можна передати до `MarkdownProvider`, `MarkdownRenderer`, `useMarkdownRenderer` та `renderMarkdown`.

| Option                | Type        | Default | Опис                                                                                                                                                    |
| :-------------------- | :---------- | :------ | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `forceBlock`          | `boolean`   | `false` | Примушує вивід обгортатися блочним елементом (наприклад, `<div>`).                                                                                      |
| `forceInline`         | `boolean`   | `false` | Примушує вивід обгортатися вбудованим елементом (наприклад, `<span>`).                                                                                  |
| `tagfilter`           | `boolean`   | `false` | Видаляє небезпечні HTML-теги, як-от `script`, `iframe`, `style`. Вмикайте для контенту, який ви не контролюєте. Не замінює повноцінний HTML-санітайзер. |
| `preserveFrontmatter` | `boolean`   | `false` | Якщо `true`, початкові метадані (frontmatter) на початку рядка Markdown не будуть видалені.                                                             |
| `components`          | `Overrides` | `{}`    | Карта тегів HTML до власних компонентів (наприклад, `{ h1: MyHeading }`).                                                                               |
| `wrapper`             | `Component` | `null`  | Спеціальний компонент для обгортання відображеного Markdown.                                                                                            |
| `renderMarkdown`      | `Function`  | `null`  | Власна функція рендерингу для повної заміни компілятора Markdown за замовчуванням.                                                                      |

## Поширені запитання

<FAQ>

<Question title="Чи потрібні react-markdown або remark, щоб рендерити Markdown з Intlayer?">

Ні. Intlayer має власний парсер і компілятор Markdown без залежностей. З `react-intlayer` або `next-intlayer` вузол `md()`, прочитаний через `useIntlayer`, рендериться як JSX, а звичайні strings проходять через `<MarkdownRenderer />` з точки входу `/markdown`. Якщо ви віддаєте перевагу іншому парсеру, передайте його в опцію `renderMarkdown` у `MarkdownProvider` або його відповіднику у вашому фреймворку.

</Question>

<Question title="Чому мій Markdown відображається як звичайний текст в Intlayer?">

String не оголошено як Markdown. Обгорніть його в `md()`, перенесіть у файл `.content.md` або задайте `contentAutoTransformation: true`, який за замовчуванням вимкнений і визначає синтаксис Markdown у звичайних strings. У Svelte вузол резолвиться в HTML string, тому потрібен ще й `{@html}`. В Astro використовуйте `set:html`, а в Angular прив'яжіть його до `[innerHTML]`.

</Question>

<Question title="Як рендерити перекладені компоненти в стилі MDX у React або Next.js?">

Використайте тег компонента всередині Markdown, наприклад `<MyButton>`, і зіставте це ім'я в prop `components` у `MarkdownProvider`. Кожна мова зберігає власне речення навколо тега, а компонент залишається у вашому коді. Для окремого вузла передайте ту саму мапу в `.use()`, яка має пріоритет над provider.

</Question>

<Question title="Чи безпечно рендерити Markdown від користувачів з Intlayer?">

Спершу санітизуйте його. Компілятор відкидає URL `javascript:` та `vbscript:` у посиланнях і зображеннях, але приймає сирий HTML і не є повноцінним HTML-санітайзером. Це нормально для контенту, який ваша команда пише в codebase. Для коментарів, профілів чи іншого користувацького вводу запустіть окремий санітайзер перед рендером або збереженням Markdown.

</Question>

</FAQ>
