---
createdAt: 2026-01-20
updatedAt: 2026-12-26
priority: 8
title: "HTML-контент с пользовательскими компонентами"
description: "Объявляйте HTML-контент в Intlayer и заменяйте теги своими компонентами при рендеринге, для переведённого форматированного текста без dangerouslySetInnerHTML."
keywords:
  - HTML
  - Пользовательские компоненты
  - Богатый контент
  - Intlayer
  - Next.js
  - JavaScript
  - React
  - Vue
  - Svelte
  - Remix
  - Astro
  - Solid
  - Angular
slugs:
  - doc
  - concept
  - content
  - html
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Angular: render nodes with `useTrustedHTML` to keep custom tags"
  - version: 8.5.0
    date: 2026-03-24
    changes: "Add `intlayerHTML` plugin object; use `app.use(intlayerHTML)` instead of `app.use(installIntlayerHTML)`. Перенос импортов из {{framework}}-intlayer в {{framework}}-intlayer/html"
  - version: 8.0.0
    date: 2026-01-22
    changes: "Добавлены HTMLRenderer / useHTMLRenderer / renderHTML. Добавлена поддержка парсинга HTML"
author: aymericzip
---

# HTML-контент / HTML в Intlayer

Объявляйте HTML в словарях и рендерите его стандартными тегами или собственными компонентами.

## Объявление HTML-контента

Вы можете объявлять HTML-контент с помощью функции `html` или просто как строку.

<Tabs>
  <Tab label="Ручная обёртка" value="manual-wrapping">
    Используйте функцию `html`, чтобы явно объявлять HTML-контент. Это гарантирует корректную сопоставляемость стандартных тегов, даже если автоматическое обнаружение отключено.

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, type Dictionary } from "intlayer";

    const htmlDictionary = {
      key: "app",
      contentAutoTransformation: true, // можно задать в файле конфигурации
      content: {
        myHtmlContent:  html("<p>Привет <strong>Мир</strong></p>"),
      },
    } satisfies Dictionary;

    export default htmlDictionary;
    ```

  </Tab>
  <Tab label="Автоматическое обнаружение" value="automatic-detection">
    Если строка содержит распространённые HTML-теги (например, `<p>`, `<div>`, `<strong>` и т. п.), Intlayer автоматически преобразует её.

    ```typescript fileName="htmlDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // можно задать в файле конфигурации
      content: {
        myHtmlContent:  "<p>Привет <strong>Мир</strong></p>",
      },
    };
    ```

  </Tab>
  <Tab label="Внешние файлы" value="external-files">
    Импортируйте HTML-контент из файлов. Обратите внимание, что в настоящее время функция `file()` возвращает строку, которая будет автоматически распознана как HTML, если содержит теги.

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: html(file("./content.en.html")),
          fr: html(file("./content.fr.html")),
          ru: html(file("./content.ru.html")),
        }),
      },
    };
    ```

  </Tab>
</Tabs>

### Узел `html()`

`html()`, добавленная в Intlayer v8, объявляет HTML явно, не полагаясь на автоопределение:

- **Типобезопасность**: Функция `html()` позволяет определять ожидаемые пропсы для пользовательских компонентов, обеспечивая лучшее автодополнение и проверку типов в вашем редакторе.
- **Явное объявление**: Это гарантирует, что строка всегда будет рассматриваться как HTML, даже если она не содержит стандартных HTML-тегов, которые могли бы активировать автоматическое определение.
- **Определение пользовательских компонентов**: Вы можете передать второй аргумент в `html()`, чтобы определить пользовательские компоненты и ожидаемые типы их пропсов.

```typescript
import { html } from "intlayer";

const myContent = html(
  "<MyCustomComponent title='Привет'>Мир</MyCustomComponent>",
  {
    MyCustomComponent: {
      title: "string",
      children: "node",
    },
  }
);
```

При использовании метода `.use()` для HTML-узла предоставленные вами компоненты будут проверяться на соответствие определению, указанному в функции `html()` (если оно доступно).

## Рендеринг HTML

`useIntlayer` подготавливает HTML-узлы за вас; инструменты ниже рендерят их вручную.

### Автоматический рендеринг (с использованием `useIntlayer`)

Когда вы получаете контент через `useIntlayer`, HTML-узлы уже подготовлены для рендеринга.

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    HTML-узлы можно рендерить напрямую как JSX. Стандартные теги работают автоматически.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "react-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

    Используйте метод `.use()` для предоставления пользовательских компонентов или переопределения тегов:

    ```tsx
    {myHtmlContent.use({
      p: (props) => <p className="prose" {...props} />,
      CustomLink: ({ children }) => <a href="/details">{children}</a>,
    })}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    Во Vue HTML-контент можно рендерить с помощью встроенного `component`.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myHtmlContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myHtmlContent" />
    </template>
    ```

    Используйте `.use()` для переопределений:
    ```vue
    <component :is="myHtmlContent.use({ h1: 'h2' })" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    Svelte рендерит HTML-узлы в виде строк. Используйте `{@html}`, чтобы их отобразить.

    ```svelte
    <script lang="ts">
    import { useIntlayer } from "svelte-intlayer";
    const content = useIntlayer("app");
    </script>

    {@html $content.myHtmlContent}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact поддерживает HTML-узлы непосредственно в JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "preact-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid поддерживает HTML-узлы непосредственно в JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "solid-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular рендерит HTML-контент через `[innerHTML]` и `useTrustedHTML()`: ваши кастомные теги сохраняются и рендерятся вашими компонентами. См. [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/angular-intlayer/useTrustedHTML.md).

    ```typescript fileName="app.component.ts"
    import { Component } from "@angular/core";
    import { useIntlayer } from "angular-intlayer";
    import { useTrustedHTML } from "angular-intlayer/html";

    @Component({
      selector: "app-root",
      template: `<div [innerHTML]="renderHTML(content().myHtmlContent)"></div>`,
    })
    export class AppComponent {
      content = useIntlayer("app");
      renderHTML = useTrustedHTML();
    }
    ```

    Используйте метод `.use()` для предоставления пользовательских компонентов или переопределения тегов:

    ```typescript
    content().myHtmlContent.use({
      p: { class: "prose" },
      CustomLink: { href: "/details" },
    })
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    В Remix 3 узлы HTML преобразуются в строку HTML. Внедрите ее с помощью пропа `innerHTML` в Remix JSX или с помощью `html.raw` в представлении `html-template`.

    ```tsx fileName="src/views/home.tsx"
    import { useIntlayer } from "remix-intlayer";

    export const HomePage = () => () => {
      const { myHtmlContent } = useIntlayer("app");

      return <div innerHTML={myHtmlContent.value} />;
    };
    ```

    ```ts fileName="src/views/home.ts"
    import { html } from "remix/html-template";
    import { useIntlayer } from "remix-intlayer";

    export const renderHomePage = () => {
      const { myHtmlContent } = useIntlayer("app");

      return html.raw`<div>${myHtmlContent.value}</div>`;
    };
    ```

    > Remix экранирует интерполированные значения по умолчанию. `innerHTML` и `html.raw` это два способа отказа от экранирования, что и требуется для строки HTML.

    Используйте метод `.use()` для переопределения тегов или сопоставления пользовательских компонентов. Переопределения это функции, возвращающие строку HTML:

    ```tsx
    <div
      innerHTML={myHtmlContent.use({
        p: ({ children }) => `<p class="prose">${children}</p>`,
        CustomLink: ({ children }) => `<a href="/details">${children}</a>`,
      })}
    />
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    В Astro узлы HTML преобразуются в строку HTML. Внедрите ее с помощью директивы `set:html` в шаблоне или с помощью `innerHTML` в клиентском теге `<script>`.

    ```astro fileName="src/pages/index.astro"
    ---
    import { useIntlayer } from "astro-intlayer";

    const { myHtmlContent } = useIntlayer("app");
    ---

    <div set:html={myHtmlContent.value} />
    ```

    ```astro fileName="src/components/Content.astro"
    <div id="content"></div>

    <script>
      import { useIntlayer } from "astro-intlayer";

      const { myHtmlContent } = useIntlayer("app");

      document.querySelector("#content")!.innerHTML = myHtmlContent.value;
    </script>
    ```

    > Astro экранирует `{выражения}` по умолчанию. `set:html` это способ отказа от экранирования, что и требуется для строки HTML.

    Используйте метод `.use()` для переопределения тегов или сопоставления пользовательских компонентов. Переопределения это функции, возвращающие строку HTML:

    ```astro
    <div
      set:html={myHtmlContent.use({
        p: ({ children }) => `<p class="prose">${children}</p>`,
        CustomLink: ({ children }) => `<a href="/details">${children}</a>`,
      })}
    />
    ```

  </Tab>
</Tabs>

## Глобальная конфигурация с `HTMLProvider`

Определите пользовательские компоненты один раз для всего HTML-контента.

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "react-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        components={{
          p: (props) => <p className="prose" {...props} />,
          CustomLink: ({ children }) => <a href="/details">{children}</a>,
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    Вы также можете использовать свой собственный рендерер HTML:

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "react-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        renderHTML={async (html) => {
          const { renderHTML } = await import('react-intlayer/html');
          return renderHTML(html);
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    > Импортируйте HTML-рендерер динамически, чтобы уменьшить размер бандла.

  </Tab>
  <Tab label="Vue" value="vue">

    ```typescript fileName="main.ts"
    import { createApp, h } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerHTML } from "vue-intlayer/html";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerHTML, {
      components: {
        p: (props, { slots }) => h("p", { class: "prose", ...props }, slots.default?.()),
        CustomLink: (props, { slots }) => h("a", { href: "/details", ...props }, slots.default?.()),
      },
    });

    app.mount("#app");
    ```

    Вы также можете использовать свой собственный рендерер HTML:

    ```typescript fileName="main.ts"
    import { createApp, h } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerHTML } from "vue-intlayer/html";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerHTML, {
      renderHTML: async (html) => {
        const { renderHTML } = await import('vue-intlayer/html');
        return renderHTML(html);
      },
    });

    app.mount("#app");
    ```

    > Импортируйте HTML-рендерер динамически, чтобы уменьшить размер бандла.

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { HTMLProvider } from "svelte-intlayer/html";
      import MyCustomP from "./MyCustomP.svelte";
    </script>

    <HTMLProvider
      components={{
        p: MyCustomP,
      }}
    >
      <slot />
    </HTMLProvider>
    ```

    Вы также можете использовать свой собственный рендерер HTML:

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { HTMLProvider } from "svelte-intlayer/html";
    </script>

    <HTMLProvider
      renderHTML={async (html) => {
        const { renderHTML } = await import('svelte-intlayer/html');
        return renderHTML(html);
      }}
    >
      <slot />
    </HTMLProvider>
    ```

    > Импортируйте HTML-рендерер динамически, чтобы уменьшить размер бандла.

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "preact-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        components={{
          p: (props) => <p className="prose" {...props} />,
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    Вы также можете использовать свой собственный рендерер HTML:

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "preact-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        renderHTML={async (html) => {
          const { renderHTML } = await import('preact-intlayer/html');
          return renderHTML(html);
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    > Импортируйте HTML-рендерер динамически, чтобы уменьшить размер бандла.

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "solid-intlayer/html";

    export const AppProvider = (props) => (
      <HTMLProvider
        components={{
          p: (props) => <p className="prose" {...props} />,
        }}
      >
        {props.children}
      </HTMLProvider>
    );
    ```

    Вы также можете использовать свой собственный рендерер HTML:

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "solid-intlayer/html";

    export const AppProvider = (props) => (
      <HTMLProvider
        renderHTML={async (html) => {
          const { renderHTML } = await import('solid-intlayer/html');
          return renderHTML(html);
        }}
      >
        {props.children}
      </HTMLProvider>
    );
    ```

    > Импортируйте HTML-рендерер динамически, чтобы уменьшить размер бандла.

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="app.config.ts"
    import { createIntlayerHTMLProvider } from "angular-intlayer/html";

    export const appConfig: ApplicationConfig = {
      providers: [
        createIntlayerHTMLProvider({
          components: {
            p: { class: "prose" },
            CustomLink: { href: "/details" },
          },
        }),
      ],
    };
    ```

    Вы также можете использовать свой собственный рендерер HTML:

    ```typescript fileName="app.config.ts"
    import { createIntlayerHTMLProvider } from "angular-intlayer/html";

    export const appConfig: ApplicationConfig = {
      providers: [
        createIntlayerHTMLProvider({
          renderHTML: async (html) => {
            const { renderHTML } = await import('angular-intlayer/html');
            return renderHTML(html);
          },
        }),
      ],
    };
    ```

    > Импортируйте HTML-рендерер динамически, чтобы уменьшить размер бандла.

  </Tab>
  <Tab label="Remix" value="remix">

    В Remix нет дерева компонентов для размещения провайдера, поэтому конфигурация устанавливается один раз как синглтон при запуске сервера. Она настраивает рендерер, возвращаемый `useHTMLRenderer()`. Узлы `html`, возвращаемые `useIntlayer`, отображаются как есть; переопределяйте их теги для каждого узла с помощью `.use()`.

    ```typescript fileName="src/router.ts"
    import { installIntlayerHTML } from "remix-intlayer/html";

    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });
    ```

    > Используйте `installIntlayerHTMLDynamic(async () => …)` для отложенной загрузки самого рендерера; загрузчик выполняется только при первом вызове.

  </Tab>
  <Tab label="Astro" value="astro">

    В Astro нет дерева компонентов для размещения провайдера, поэтому конфигурация устанавливается один раз как синглтон в middleware (сервер) и в клиентском теге `<script>` (браузер). Она настраивает рендерер, возвращаемый `useHTMLRenderer()`. Узлы `html`, возвращаемые `useIntlayer`, отображаются как есть; переопределяйте их теги для каждого узла с помощью `.use()`.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerHTML } from "astro-intlayer/html";
    import { defineMiddleware } from "astro:middleware";

    // Запускается один раз при старте сервера; сам middleware Intlayer
    // регистрируется интеграцией перед этим файлом.
    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    > Используйте `installIntlayerHTMLDynamic(async () => …)` для отложенной загрузки самого рендерера; загрузчик выполняется только при первом вызове.

  </Tab>
</Tabs>

### Ручной рендеринг и расширенные инструменты

Чтобы рендерить сырые HTML-строки или управлять сопоставлением компонентов:

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    #### Компонент `<HTMLRenderer />`

Отрендерить HTML-строку с конкретными компонентами.

    ```tsx
    import { HTMLRenderer } from "react-intlayer/html";

    <HTMLRenderer components={{ p: MyCustomP }}>
      {"<p>Привет, мир</p>"}
    </HTMLRenderer>
    ```

    #### Хук `useHTMLRenderer()`

    Возвращает предварительно настроенную функцию рендеринга.

    ```tsx
    import { useHTMLRenderer } from "react-intlayer/html";

    const renderHTML = useHTMLRenderer({
      components: { strong: (props) => <strong {...props} className="text-red-500" /> }
    });

    return renderHTML("<p>Привет <strong>Мир</strong></p>");
    ```

    #### Утилита `renderHTML()`

    Утилита для рендеринга вне компонентов.

    ```tsx
    import { renderHTML } from "react-intlayer/html";

    const jsx = renderHTML("<p>Привет</p>", { components: { p: 'div' } });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### Компонент `<HTMLRenderer />`

    ```vue
    <script setup>
    import { HTMLRenderer } from "vue-intlayer/html";
    </script>

    <template>
      <HTMLRenderer content="<p>Привет, мир</p>" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### Компонент `<HTMLRenderer />`

    ```svelte
    <script lang="ts">
    import { HTMLRenderer } from "svelte-intlayer/html";
    </script>

    <HTMLRenderer value="<p>Привет, мир</p>" />
    ```

    #### Хук `useHTMLRenderer()`

    ```svelte
    <script lang="ts">
    import { useHTMLRenderer } from "svelte-intlayer/html";
    const render = useHTMLRenderer();
    </script>

    {@html render("<p>Привет, мир</p>")}
    ```

    #### Утилита `renderHTML()`

    ```svelte
    <script lang="ts">
    import { renderHTML } from "svelte-intlayer/html";
    </script>

    {@html renderHTML("<p>Привет, мир</p>")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    #### Компонент `<HTMLRenderer />`

    ```tsx
    import { HTMLRenderer } from "preact-intlayer/html";

    <HTMLRenderer>
      {"<p>Привет, мир</p>"}
    </HTMLRenderer>
    ```

    #### Хук `useHTMLRenderer()`

    ```tsx
    import { useHTMLRenderer } from "preact-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>Привет, мир</p>")}</div>;
    ```

    #### Утилита `renderHTML()`

    ```tsx
    import { renderHTML } from "preact-intlayer/html";

    return <div>{renderHTML("<p>Привет, мир</p>")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    #### Компонент `<HTMLRenderer />`

    ```tsx
    import { HTMLRenderer } from "solid-intlayer/html";

    <HTMLRenderer>
      {"<p>Привет, мир</p>"}
    </HTMLRenderer>
    ```

    #### Хук `useHTMLRenderer()`

    ```tsx
    import { useHTMLRenderer } from "solid-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>Привет, мир</p>")}</div>;
    ```

    #### Утилита `renderHTML()`

    ```tsx
    import { renderHTML } from "solid-intlayer/html";

    return <div>{renderHTML("<p>Привет, мир</p>")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### Сервис `IntlayerHTMLService`
    Рендерит HTML-строку с помощью сервиса.

    ```typescript
    import { IntlayerHTMLService } from "angular-intlayer/html";

    export class MyComponent {
      constructor(private markdownService: IntlayerHTMLService) {}

      renderHTML(html: string) {
        return this.markdownService.renderHTML(html);
      }
    }
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    #### Хук `useHTMLRenderer()`

    Получите функцию рендеринга, предварительно настроенную с помощью `installIntlayerHTML()`. Она возвращает строку HTML.

    ```tsx
    import { useHTMLRenderer } from "remix-intlayer/html";

    const renderHTML = useHTMLRenderer();

    return <div innerHTML={renderHTML("<p>Hello <strong>World</strong></p>")} />;
    ```

    #### Утилита `renderHTML()`

    Автономная утилита, игнорирующая глобальную конфигурацию.

    ```tsx
    import { renderHTML } from "remix-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### Хук `useHTMLRenderer()`

    Получите функцию рендеринга, предварительно настроенную с помощью `installIntlayerHTML()`. Она возвращает строку HTML.

    ```astro
    ---
    import { useHTMLRenderer } from "astro-intlayer/html";

    const renderHTML = useHTMLRenderer();
    ---

    <div set:html={renderHTML("<p>Hello <strong>World</strong></p>")} />
    ```

    #### Утилита `renderHTML()`

    Автономная утилита, игнорирующая глобальную конфигурацию.

    ```astro
    ---
    import { renderHTML } from "astro-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## Справочник опций

Эти опции могут быть переданы в `HTMLProvider`, `HTMLRenderer`, `useHTMLRenderer` и `renderHTML`.

| Опция        | Тип                   | По умолчанию | Описание                                                                                                                 |
| :----------- | :-------------------- | :----------- | :----------------------------------------------------------------------------------------------------------------------- |
| `components` | `Record<string, any>` | `{}`         | Отображение HTML-тегов или имён пользовательских компонентов на соответствующие компоненты.                              |
| `renderHTML` | `Function`            | `null`       | Пользовательская функция рендеринга для полной замены стандартного HTML-парсера (провайдеры Vue, Svelte, Remix и Astro). |

> Примечание: для React и Preact стандартные HTML-теги предоставляются автоматически. Вам нужно передавать проп `components` только если вы хотите переопределить их или добавить пользовательские компоненты.

## Часто задаваемые вопросы

<FAQ>

<Question title="Как вставить ссылку или компонент в переведённое предложение в React?">

Напишите в переведённой строке пользовательский тег и сопоставьте его через `.use()`. Переводчики сохраняют всё предложение целиком и могут переставить тег туда, где требует их язык.

```tsx
// content: html("Read our <TermsLink>terms</TermsLink> first.")
myHtmlContent.use({
  TermsLink: ({ children }) => <a href="/terms">{children}</a>,
});
```

</Question>

<Question title="Почему HTML-теги отображаются как текст в Intlayer?">

Проверьте две вещи. Контент должен быть HTML-узлом: объявите его через `html()` или включите `contentAutoTransformation`, чтобы теги в обычных строках распознавались. Фреймворк тоже должен рендерить разметку: в Svelte нужен `{@html}`, в Astro `set:html`, в Remix проп `innerHTML`, а в Angular `[innerHTML]` с [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/angular-intlayer/useTrustedHTML.md).

</Question>

<Question title="Чем `html()` отличается от `md()` в Intlayer?">

`html()` разбирает теги, поэтому используйте его, когда текст уже содержит разметку или внутри предложения нужны пользовательские компоненты. `md()` разбирает [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md), на котором проще писать длинные тексты вроде статей, списков и заголовков. Оба принимают пользовательские компоненты через `.use()`, и оба можно обернуть в `t()`, чтобы хранить по версии на язык.

</Question>

<Question title="Очищает ли `html()` недоверенный HTML?">

Нет, считайте его рендерером, а не санитайзером. Он предназначен для контента под вашим контролем, например словарей в кодовой базе или записей, редактируемых вашей командой. Если строка приходит от посетителей или из источника, которому вы не доверяете, очистите её отдельным HTML-санитайзером перед передачей в `html()`, `<HTMLRenderer />` или `renderHTML()`.

</Question>

</FAQ>
