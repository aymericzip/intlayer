---
createdAt: 2026-01-20
updatedAt: 2026-12-26
priority: 8
title: "Treść HTML z własnymi komponentami"
description: "Deklaruj treść HTML w Intlayer i zastępuj tagi własnymi komponentami przy renderowaniu, dla przetłumaczonego bogatego tekstu bez dangerouslySetInnerHTML."
keywords:
  - HTML
  - Niestandardowe komponenty
  - Bogata zawartość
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
    changes: "Add `intlayerHTML` plugin object; use `app.use(intlayerHTML)` instead of `app.use(installIntlayerHTML)`. przeniesienie importu z {{framework}}-intlayer do {{framework}}-intlayer/html"
  - version: 8.0.0
    date: 2026-01-22
    changes: "Dodano HTMLRenderer / useHTMLRenderer / renderHTML. Dodano obsługę parsowania HTML"
author: aymericzip
---

# Zawartość HTML / HTML w Intlayer

Zadeklaruj HTML w słownikach i renderuj go standardowymi znacznikami lub własnymi komponentami.

## Deklarowanie treści HTML

Możesz zadeklarować treść HTML, używając funkcji `html` lub po prostu jako łańcuch znaków.

<Tabs>
  <Tab label="Ręczne opakowanie" value="manual-wrapping">
    Użyj funkcji `html`, aby jawnie zadeklarować zawartość HTML. Zapewnia to poprawne odwzorowanie standardowych tagów, nawet jeśli automatyczne wykrywanie jest wyłączone.

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, type Dictionary } from "intlayer";

    const htmlDictionary = {
      key: "app",
      contentAutoTransformation: true, // można ustawić w pliku konfiguracyjnym
      content: {
        myHtmlContent:  html("<p>Witaj <strong>świecie</strong></p>"),
      },
    } satisfies Dictionary;

    export default htmlDictionary;
    ```

  </Tab>
  <Tab label="Automatyczne wykrywanie" value="automatic-detection">
    Jeśli ciąg zawiera typowe tagi HTML (np. `<p>`, `<div>`, `<strong>` itd.), Intlayer automatycznie go przekształci.

    ```typescript fileName="htmlDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // można ustawić w pliku konfiguracyjnym
      content: {
        myHtmlContent:  "<p>Witaj <strong>świecie</strong></p>",
      },
    };
    ```

  </Tab>
  <Tab label="Pliki zewnętrzne" value="external-files">
    Importuj zawartość HTML z plików. Zauważ, że obecnie funkcja `file()` zwraca ciąg znaków, który zostanie automatycznie rozpoznany jako HTML, jeśli zawiera tagi.

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: html(file("./content.en.html")),
          fr: html(file("./content.fr.html")),
          pl: html(file("./content.pl.html")),
        }),
      },
    };
    ```

  </Tab>
</Tabs>

### Węzeł `html()`

`html()`, dodana w Intlayer v8, deklaruje HTML jawnie, bez polegania na automatycznym wykrywaniu:

- **Bezpieczeństwo typów**: Funkcja `html()` pozwala zdefiniować oczekiwane właściwości (props) dla niestandardowych komponentów, co zapewnia lepsze autouzupełnianie i sprawdzanie typów w edytorze.
- **Jawna deklaracja**: Gwarantuje, że ciąg znaków będzie zawsze traktowany jako HTML, nawet jeśli nie zawiera standardowych tagów HTML, które wyzwoliłyby automatyczne wykrywanie.
- **Definiowanie niestandardowych komponentów**: Możesz przekazać drugi argument do `html()`, aby zdefiniować niestandardowe komponenty i ich oczekiwane typy właściwości.

```typescript
import { html } from "intlayer";

const myContent = html(
  "<MyCustomComponent title='Witaj'>Świecie</MyCustomComponent>",
  {
    MyCustomComponent: {
      title: "string",
      children: "node",
    },
  }
);
```

Podczas korzystania z metody `.use()` na węźle HTML, dostarczone komponenty zostaną sprawdzone pod kątem definicji podanej w funkcji `html()` (jeśli jest dostępna).

## Renderowanie HTML

`useIntlayer` przygotowuje węzły HTML za Ciebie; narzędzia poniżej renderują je ręcznie.

### Automatyczne renderowanie (z użyciem `useIntlayer`)

Kiedy uzyskujesz dostęp do treści za pomocą `useIntlayer`, węzły HTML są już przygotowane do renderowania.

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    Węzły HTML można renderować bezpośrednio jako JSX. Standardowe tagi działają automatycznie.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "react-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

    Użyj metody `.use()`, aby dostarczyć własne komponenty lub nadpisać tagi:

    ```tsx
    {myHtmlContent.use({
      p: (props) => <p className="prose" {...props} />,
      CustomLink: ({ children }) => <a href="/details">{children}</a>,
    })}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    W Vue zawartość HTML można renderować przy użyciu wbudowanego komponentu `component`.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myHtmlContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myHtmlContent" />
    </template>
    ```

    Użyj `.use()` do nadpisania:
    ```vue
    <component :is="myHtmlContent.use({ h1: 'h2' })" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    Svelte renderuje węzły HTML jako ciągi znaków. Użyj `{@html}`, aby je wyrenderować.

    ```svelte
    <script lang="ts">
    import { useIntlayer } from "svelte-intlayer";
    const content = useIntlayer("app");
    </script>

    {@html $content.myHtmlContent}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact obsługuje węzły HTML bezpośrednio w JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "preact-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid obsługuje węzły HTML bezpośrednio w JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "solid-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular renderuje treść HTML przez `[innerHTML]` i `useTrustedHTML()`, które zachowuje twoje własne tagi i renderuje je twoimi komponentami. Zobacz [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/angular-intlayer/useTrustedHTML.md).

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

    Użyj metody `.use()`, aby dostarczyć własne komponenty lub nadpisać tagi:

    ```typescript
    content().myHtmlContent.use({
      p: { class: "prose" },
      CustomLink: { href: "/details" },
    })
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    W Remix 3 węzły HTML są rozwiązywane do ciągu znaków HTML. Wstrzyknij go za pomocą właściwości `innerHTML` w Remix JSX lub za pomocą `html.raw` w widoku `html-template`.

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

    > Remix domyślnie eskapuje interpolowane wartości. `innerHTML` i `html.raw` to dwa wyjątki, które są potrzebne dla ciągu znaków HTML.

    Użyj metody `.use()`, aby nadpisać znaczniki lub zmapować niestandardowe komponenty. Nadpisania to funkcje zwracające ciąg znaków HTML:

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
    W Astro węzły HTML są rozwiązywane do ciągu znaków HTML. Wstrzyknij go za pomocą dyrektywy `set:html` w szablonie lub za pomocą `innerHTML` w tagu `<script>` klienta.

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

    > Astro domyślnie eskapuje `{wyrażenia}`. `set:html` jest wyjątkiem, którego potrzebuje ciąg znaków HTML.

    Użyj metody `.use()`, aby nadpisać znaczniki lub zmapować niestandardowe komponenty. Nadpisania to funkcje zwracające ciąg znaków HTML:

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

## Konfiguracja globalna z `HTMLProvider`

Zdefiniuj własne komponenty raz dla całej treści HTML.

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

    Możesz również użyć własnego silnika renderującego HTML:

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

    > Importuj renderer HTML dynamicznie, aby zmniejszyć rozmiar bundla.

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

    Możesz również użyć własnego silnika renderującego HTML:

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

    > Importuj renderer HTML dynamicznie, aby zmniejszyć rozmiar bundla.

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

    Możesz również użyć własnego silnika renderującego HTML:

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

    > Importuj renderer HTML dynamicznie, aby zmniejszyć rozmiar bundla.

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

    Możesz również użyć własnego silnika renderującego HTML:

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

    > Importuj renderer HTML dynamicznie, aby zmniejszyć rozmiar bundla.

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

    Możesz również użyć własnego silnika renderującego HTML:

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

    > Importuj renderer HTML dynamicznie, aby zmniejszyć rozmiar bundla.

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

    Możesz również użyć własnego silnika renderującego HTML:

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

    > Importuj renderer HTML dynamicznie, aby zmniejszyć rozmiar bundla.

  </Tab>
  <Tab label="Remix" value="remix">

    Remix nie ma drzewa komponentów, które mogłoby pomieścić providera, więc konfiguracja jest instalowana raz, jako singleton, przy starcie serwera. Konfiguruje ona renderer zwracany przez `useHTMLRenderer()`. Węzły `html` zwracane przez `useIntlayer` są renderowane w obecnej postaci; nadpisuj ich znaczniki dla każdego węzła za pomocą `.use()`.

    ```typescript fileName="src/router.ts"
    import { installIntlayerHTML } from "remix-intlayer/html";

    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });
    ```

    > Użyj `installIntlayerHTMLDynamic(async () => …)`, aby załadować sam renderer leniwie; moduł ładujący uruchamia się tylko przy pierwszym wywołaniu.

  </Tab>
  <Tab label="Astro" value="astro">

    Astro nie ma drzewa komponentów, które mogłoby pomieścić providera, więc konfiguracja jest instalowana raz, jako singleton, w middleware (serwer) oraz w tagu `<script>` klienta (przeglądarka). Konfiguruje ona renderer zwracany przez `useHTMLRenderer()`. Węzły `html` zwracane przez `useIntlayer` są renderowane w obecnej postaci; nadpisuj ich znaczniki dla każdego węzła za pomocą `.use()`.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerHTML } from "astro-intlayer/html";
    import { defineMiddleware } from "astro:middleware";

    // Uruchamia się raz przy starcie serwera; sam middleware Intlayer jest
    // rejestrowany przez integrację przed tym plikiem.
    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    > Użyj `installIntlayerHTMLDynamic(async () => …)`, aby załadować sam renderer leniwie; moduł ładujący uruchamia się tylko przy pierwszym wywołaniu.

  </Tab>
</Tabs>

### Ręczne renderowanie i zaawansowane narzędzia

Aby renderować surowe ciągi HTML lub kontrolować mapowanie komponentów:

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    #### Komponent `<HTMLRenderer />`
    Renderuj łańcuch HTML przy użyciu określonych komponentów.

    ```tsx
    import { HTMLRenderer } from "react-intlayer/html";

    <HTMLRenderer components={{ p: MyCustomP }}>
      {"<p>Hello World</p>"}
    </HTMLRenderer>
    ```

    #### Hook `useHTMLRenderer()`

    Uzyskaj wstępnie skonfigurowaną funkcję renderującą.

    ```tsx
    import { useHTMLRenderer } from "react-intlayer/html";

    const renderHTML = useHTMLRenderer({
      components: { strong: (props) => <strong {...props} className="text-red-500" /> }
    });

    return renderHTML("<p>Witaj <strong>świecie</strong></p>");
    ```

    #### Narzędzie `renderHTML()`

    Samodzielne narzędzie do renderowania poza komponentami.

    ```tsx
    import { renderHTML } from "react-intlayer/html";

    const jsx = renderHTML("<p>Hello</p>", { components: { p: 'div' } });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### Komponent `<HTMLRenderer />`

    ```vue
    <script setup>
    import { HTMLRenderer } from "vue-intlayer/html";
    </script>

    <template>
      <HTMLRenderer content="<p>Hello World</p>" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### Komponent `<HTMLRenderer />`

    ```svelte
    <script lang="ts">
    import { HTMLRenderer } from "svelte-intlayer/html";
    </script>

    <HTMLRenderer value="<p>Hello World</p>" />
    ```

    #### Hook `useHTMLRenderer()`

    ```svelte
    <script lang="ts">
    import { useHTMLRenderer } from "svelte-intlayer/html";
    const render = useHTMLRenderer();
    </script>

    {@html render("<p>Hello World</p>")}
    ```

    #### Narzędzie `renderHTML()`

    ```svelte
    <script lang="ts">
    import { renderHTML } from "svelte-intlayer/html";
    </script>

    {@html renderHTML("<p>Hello World</p>")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    #### Komponent `<HTMLRenderer />`

    ```tsx
    import { HTMLRenderer } from "preact-intlayer/html";

    <HTMLRenderer>
      {"<p>Hello World</p>"}
    </HTMLRenderer>
    ```

    #### Hook `useHTMLRenderer()`

    ```tsx
    import { useHTMLRenderer } from "preact-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>Hello World</p>")}</div>;
    ```

    #### Narzędzie `renderHTML()`

    ```tsx
    import { renderHTML } from "preact-intlayer/html";

    return <div>{renderHTML("<p>Hello World</p>")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    #### Komponent `<HTMLRenderer />`

    ```tsx
    import { HTMLRenderer } from "solid-intlayer/html";

    <HTMLRenderer>
      {"<p>Hello World</p>"}
    </HTMLRenderer>
    ```

    #### Hook `useHTMLRenderer()`

    ```tsx
    import { useHTMLRenderer } from "solid-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>Hello World</p>")}</div>;
    ```

    #### Narzędzie `renderHTML()`

    ```tsx
    import { renderHTML } from "solid-intlayer/html";

    return <div>{renderHTML("<p>Hello World</p>")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### Usługa `IntlayerHTMLService`
    Renderuje ciąg HTML przy użyciu usługi.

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
    #### Hook `useHTMLRenderer()`

    Uzyskaj funkcję renderującą wstępnie skonfigurowaną przez `installIntlayerHTML()`. Zwraca ona ciąg znaków HTML.

    ```tsx
    import { useHTMLRenderer } from "remix-intlayer/html";

    const renderHTML = useHTMLRenderer();

    return <div innerHTML={renderHTML("<p>Hello <strong>World</strong></p>")} />;
    ```

    #### Narzędzie `renderHTML()`

    Autonomiczne narzędzie, które ignoruje globalną konfigurację.

    ```tsx
    import { renderHTML } from "remix-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### Hook `useHTMLRenderer()`

    Uzyskaj funkcję renderującą wstępnie skonfigurowaną przez `installIntlayerHTML()`. Zwraca ona ciąg znaków HTML.

    ```astro
    ---
    import { useHTMLRenderer } from "astro-intlayer/html";

    const renderHTML = useHTMLRenderer();
    ---

    <div set:html={renderHTML("<p>Hello <strong>World</strong></p>")} />
    ```

    #### Narzędzie `renderHTML()`

    Autonomiczne narzędzie, które ignoruje globalną konfigurację.

    ```astro
    ---
    import { renderHTML } from "astro-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## Referencja opcji

Te opcje mogą być przekazane do `HTMLProvider`, `HTMLRenderer`, `useHTMLRenderer` i `renderHTML`.

| Opcja        | Typ                   | Domyślnie | Opis                                                                                                        |
| :----------- | :-------------------- | :-------- | :---------------------------------------------------------------------------------------------------------- |
| `components` | `Record<string, any>` | `{}`      | Mapa tagów HTML lub niestandardowych nazw komponentów do odpowiadających im komponentów.                    |
| `renderHTML` | `Function`            | `null`    | Funkcja renderująca, która całkowicie zastąpi domyślny parser HTML (providerzy Vue, Svelte, Remix i Astro). |

> Uwaga: Dla React i Preact standardowe tagi HTML są dostarczane automatycznie. Prop `components` trzeba przekazać tylko wtedy, gdy chcesz je nadpisać lub dodać niestandardowe komponenty.

## Często Zadawane Pytania

<FAQ>

<Question title="Jak wstawić link lub komponent do przetłumaczonego zdania w React?">

Wpisz w przetłumaczonym stringu własny tag i zmapuj go przez `.use()`. Tłumacze zachowują całe zdanie i mogą przesunąć tag tam, gdzie wymaga tego ich język.

```tsx
// content: html("Read our <TermsLink>terms</TermsLink> first.")
myHtmlContent.use({
  TermsLink: ({ children }) => <a href="/terms">{children}</a>,
});
```

</Question>

<Question title="Dlaczego tagi HTML wyświetlają się jako tekst w Intlayer?">

Sprawdź dwie rzeczy. Treść musi być węzłem HTML: zadeklaruj ją przez `html()` albo włącz `contentAutoTransformation`, aby tagi w zwykłych stringach były wykrywane. Framework musi też renderować markup: Svelte wymaga `{@html}`, Astro `set:html`, Remix propa `innerHTML`, a Angular `[innerHTML]` z [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/angular-intlayer/useTrustedHTML.md).

</Question>

<Question title="Jaka jest różnica między `html()` a `md()` w Intlayer?">

`html()` parsuje tagi, więc używaj go, gdy tekst zawiera już markup lub wymaga własnych komponentów wewnątrz zdania. `md()` parsuje [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md), który łatwiej pisać w długich tekstach, takich jak artykuły, listy i nagłówki. Oba przyjmują własne komponenty przez `.use()` i oba można opakować w `t()`, aby trzymać po jednej wersji na język.

</Question>

<Question title="Czy `html()` sanityzuje niezaufany HTML?">

Nie, traktuj go jako renderer, a nie sanitizer. Jest przeznaczony dla treści, którą kontrolujesz, takiej jak słowniki w bazie kodu lub wpisy edytowane przez zespół. Jeśli string pochodzi od odwiedzających lub z niezaufanego źródła, oczyść go dedykowanym sanitizerem HTML przed przekazaniem do `html()`, `<HTMLRenderer />` lub `renderHTML()`.

</Question>

</FAQ>
