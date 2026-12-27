---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer'da Markdown içeriği"
description: "Çevrilmiş Markdown'ı Intlayer'da md() veya .content.md dosyalarıyla tanımlayın ve her framework'te kendi bileşenlerinizle render edin."
keywords:
  - Markdown
  - Uluslararasılaştırma
  - Dokümantasyon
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
    changes: "SSR / hidrasyon için Markdown AST'sinin önceden ayrıştırılmasına izin ver"
  - version: 8.10.0
    date: 2026-05-19
    changes: "`.content.md` dosyaları için destek eklendi"
  - version: 8.5.0
    date: 2026-03-24
    changes: "`intlayerMarkdown` eklenti nesnesi eklendi; `app.use(installIntlayerMarkdown)` yerine `app.use(intlayerMarkdown)` kullanın. İçe aktarma işlemi `{{framework}}-intlayer` konumundan `{{framework}}-intlayer/markdown` konumuna taşındı"
  - version: 8.0.0
    date: 2026-01-22
    changes: "MarkdownRenderer / useMarkdownRenderer / renderMarkdown yardımcı programı ve forceInline seçeneği eklendi. Markdown içeriğinin otomatik dekorasyonu, MDX ve SSR desteği"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Markdown / Zengin Metin İçeriği

Intlayer, bloglar ve makaleler gibi içerikler için Markdown ile yazılan zengin metni destekler.

## Markdown İçeriğini Bildirme

Markdown'ı `md` işleviyle, bir `.content.md` dosyasında veya `contentAutoTransformation` etkinse Markdown sözdizimi içeren düz bir string olarak bildirin.

<Tabs>
  <Tab label=".content.md" value=".content.md">

    Sürüm `8.10.0`'dan itibaren Markdown içeriğini doğrudan `.content.md` dosyalarında bildirebilirsiniz. Intlayer, Markdown içeriğini otomatik olarak algılar ve ayrıştırır.

    ```md fileName="markdown-file.en.content.md"
    ---
    key: my-markdown-content
    description: İçeriğim
    locale: en
    ---

    # İçeriğim

    İşte bir markdown içerik örneği
    ```

    İsteğe bağlı `locale` ön madde alanı içeriğin yerel ayarını belirler. Belirtilmezse varsayılan yerel ayar kullanılır; bu, çevirisi olmayan yerel ayarlar için de geri dönüş ayarıdır.

    Dosya yapısı örneği:

    ```text
    content
    ├── markdown-file.en.content.md
    ├── markdown-file.fr.content.md
    └── markdown-file.es.content.md
    ```

    Ön maddeye [Sözlük Tanımı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bölümünde tanımlanan özellikleri ekleyebilirsiniz.

  </Tab>
  <Tab label="Manuel Sarma" value="manual-wrapping">
    Markdown içeriğini açıkça bildirmek için `md` işlevini kullanın. Bu, belirgin bir sözdizimi içermese bile bir dizenin Markdown olarak ele alınmasını sağlamak istiyorsanız kullanışlıdır.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, type Dictionary } from "intlayer";

    const markdownDictionary = {
      key: "app",
      content: {
        myMarkdownContent: md("## Başlığım \n\nLorem Ipsum"),
      },
    } satisfies Dictionary;

    export default markdownDictionary;
    ```

  </Tab>

  <Tab label="Harici Dosyalar" value="external-files">
    `.md` dosyalarını doğrudan `file` işlevini kullanarak içe aktarın.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: md(file("./myMarkdown.en.md")),
          tr: md(file("./myMarkdown.tr.md")),
        }),
      },
    };
    ```

  </Tab>

  <Tab label="Otomatik Algılama" value="automatic-detection">
    Dize ortak Markdown göstergeleri (başlıklar, listeler, bağlantılar vb.) içeriyorsa, Intlayer bunu otomatik olarak dönüştürecektir.

    ```typescript fileName="markdownDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // Markdown içeriğinin otomatik algılanmasını etkinleştir - intlayer.config.ts dosyasında global olarak ayarlanabilir
      content: {
        myMarkdownContent: "## Başlığım \n\nLorem Ipsum",
      },
    };
    ```

  </Tab>

</Tabs>

## Markdown'u İşleme (Rendering)

Intlayer, Markdown'ı işlemek için iki bağımsız yol sağlar:

1. **`useIntlayer` aracılığıyla**
   Intlayer, `md` düğümünü çerçevenin yerel çıktısına (JSX, VNode, HTML dizesi) otomatik olarak dönüştürür.
   - Frontmatter ayrıştırılır ve `.metadata` olarak sunulur. İşlemeyi iki düzeyde geçersiz kılabilirsiniz, `MarkdownProvider` (veya çerçeve eşdeğeri) ile global olarak ve `.use()` ile düğüm başına yerel olarak. Her ikisi de birleştirilebilir; `.use()`, `MarkdownProvider`'dan önceliklidir ve o da varsayılandan önceliklidir.

2. **Yardımcı araçlar**: `<MarkdownRenderer />`, `useMarkdownRenderer()` ve `renderMarkdown()`, **yalnızca ham Markdown dizelerini** kabul eden bağımsız araçlardır. `useIntlayer`'dan bağımsızdırlar ve döndürdüğü süslenmiş düğümlerle çalışmazlar.

Markdown oluşturma **MDX**'i destekler, Markdown'ınızın içinde doğrudan adıyla herhangi bir JSX/çerçeve bileşenini kullanın.

### 1. Otomatik İşleme (`useIntlayer` aracılığıyla)

<Tabs group="framework">
  <Tab label="React" value="react">
    Markdown düğümleri doğrudan JSX olarak işlenebilir.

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
          MyButton: (props) => <button {...props} />, // MDX Bileşeni
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider` mevcut değilse, Intlayer varsayılan Markdown - JSX ayrıştırıcısını kullanarak markdown'ı oluşturacaktır.

    Ayrıca `.use()` yöntemini kullanarak belirli düğümler için yerel geçersiz kılmalar sağlayabilirsiniz:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Markdown'ı bir dize olarak alabilirsiniz:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">
    Markdown düğümleri doğrudan JSX olarak işlenebilir.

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
          MyButton: (props) => <button {...props} />, // MDX Bileşeni
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider` mevcut değilse, Intlayer varsayılan Markdown - JSX ayrıştırıcısını kullanarak markdown'ı oluşturacaktır.

    Ayrıca `.use()` yöntemini kullanarak belirli düğümler için yerel geçersiz kılmalar sağlayabilirsiniz:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Markdown'ı bir dize olarak alabilirsiniz:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    Vue'da, Markdown içeriği yerleşik `component` etiketi kullanılarak veya doğrudan bir düğüm olarak oluşturulabilir.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myMarkdownContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myMarkdownContent" />
    </template>
    ```

    `intlayerMarkdown` eklentisi aracılığıyla global olarak yapılandırın (MDX özel bileşenlerini destekler):

    ```ts fileName="main.ts"
    import { h } from "vue";
    import { intlayerMarkdown } from "vue-intlayer/markdown";

    app.use(intlayerMarkdown, {
      components: {
        h1: (props) => h('h1', { style: { color: 'green' } }, props.children),
        MyButton: (props) => h('button', props), // MDX Bileşeni
      },
    });
    ```

    > `intlayerMarkdown` eklentisi yüklü değilse, Intlayer varsayılan derleyiciyi kullanarak oluşturacaktır.

    Ayrıca `.use()` yöntemini kullanarak belirli düğümler için yerel geçersiz kılmalar sağlayabilirsiniz:

    ```vue
    <component :is="myMarkdownContent.use({
      h1: (props) => h('h1', { style: { color: 'red' } }, props.children),
    })" />
    ```

    Markdown'ı bir dize olarak alabilirsiniz:

    ```vue
    {{ myMarkdownContent.value }}
    {{ String(myMarkdownContent) }}
    {{ myMarkdownContent.toString() }}
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```vue
    <component :is="myMarkdownContent.metadata" />
    <component :is="myMarkdownContent.metadata.title" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    Svelte, Markdown'ı varsayılan olarak bir HTML dizesi olarak oluşturur. Oluşturmak için `{@html}` kullanın.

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

    > `MarkdownProvider` mevcut değilse, Intlayer varsayılan derleyiciyi kullanarak markdown'ı oluşturacaktır.

    Ayrıca `.use()` yöntemini kullanarak belirli düğümler için yerel geçersiz kılmalar sağlayabilirsiniz:

    ```svelte
    {@html $content.myMarkdownContent.use({ ... })}
    ```

    Markdown'ı bir dize olarak alabilirsiniz:

    ```svelte
    {$content.myMarkdownContent.value}
    {String($content.myMarkdownContent)}
    {$content.myMarkdownContent.toString()}
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```svelte
    {$content.myMarkdownContent.metadata}
    {$content.myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact, JSX'teki Markdown düğümlerini doğrudan destekler.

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
          MyButton: (props) => <button {...props} />, // MDX Bileşeni
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider` mevcut değilse, Intlayer varsayılan Markdown - JSX ayrıştırıcısını kullanarak markdown'ı oluşturacaktır.

    Ayrıca `.use()` yöntemini kullanarak belirli düğümler için yerel geçersiz kılmalar sağlayabilirsiniz:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Markdown'ı bir dize olarak alabilirsiniz:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid, JSX'teki Markdown düğümlerini doğrudan destekler.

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
          MyButton: (props) => <button {...props} />, // MDX Bileşeni
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider` mevcut değilse, Intlayer varsayılan Markdown - JSX ayrıştırıcısını kullanarak markdown'ı oluşturacaktır.

    Ayrıca `.use()` yöntemini kullanarak belirli düğümler için yerel geçersiz kılmalar sağlayabilirsiniz:

    ```tsx
    {myMarkdownContent.use({
      h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
    })}
    ```

    Markdown'ı bir dize olarak alabilirsiniz:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular, Markdown içeriğini `[innerHTML]` ve `useTrustedHTML()` ile render eder; özel etiketleriniz korunur ve bileşenlerinizle render edilir. Bkz. [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/angular-intlayer/useTrustedHTML.md).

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

    > IntlayerMarkdown sağlayıcısı yapılandırılmamışsa, Intlayer varsayılan derleyiciyi kullanarak oluşturacaktır.

    Ayrıca `.use()` yöntemini kullanarak belirli düğümler için yerel geçersiz kılmalar sağlayabilirsiniz:

    ```typescript
    content().myMarkdownContent.use({
      h1: { class: "text-3xl font-bold" },
    })
    ```

    Markdown'ı bir dize olarak alabilirsiniz:

    ```typescript
    content().myMarkdownContent.value
    String(content().myMarkdownContent)
    content().myMarkdownContent.toString()
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```typescript
    content().myMarkdownContent.metadata
    content().myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    Remix 3'te Markdown düğümleri sunucuda bir HTML dizesine işlenir. Bunu Remix JSX'in `innerHTML` özelliğiyle veya bir `html-template` görünümünde `html.raw` ile enjekte edin.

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

    > Remix varsayılan olarak enterpole edilmiş değerleri kaçırır. `innerHTML` ve `html.raw`, işlenmiş bir Markdown dizesinin ihtiyaç duyduğu iki istisnadır.

    Ayrıca `.use()` yöntemini kullanarak belirli etiketler için yerel geçersiz kılmalar sağlayabilirsiniz. Geçersiz kılmalar, bir HTML dizesi döndüren fonksiyonlardır:

    ```tsx
    <div
      innerHTML={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` işlenmiş HTML dizesidir, `String()` / `.toString()` ise ham Markdown kaynağını döndürür:

    ```tsx
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```tsx
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    Astro'da Markdown düğümleri bir HTML dizesine işlenir. Bunu şablondaki `set:html` yönergesiyle veya bir istemci `<script>` içindeki `innerHTML` ile enjekte edin.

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

    > Astro varsayılan olarak `{ifadeler}`i kaçırır. `set:html`, işlenmiş bir Markdown dizesinin ihtiyaç duyduğu istisnadır.

    Ayrıca `.use()` yöntemini kullanarak belirli etiketler için yerel geçersiz kılmalar sağlayabilirsiniz. Geçersiz kılmalar, bir HTML dizesi döndüren fonksiyonlardır:

    ```astro
    <div
      set:html={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` işlenmiş HTML dizesidir, `String()` / `.toString()` ise ham Markdown kaynağını döndürür:

    ```astro
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    Ve markdown meta verilerinize şu şekilde erişebilirsiniz:

    ```astro
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
</Tabs>

### 2. Yardımcı Araçlar (Yalnızca Markdown Dizeleri)

Bu yardımcı programlar **yalnızca ham Markdown dizelerini** oluşturur ve `useIntlayer`'dan bağımsızdır. Markdown'ı sözlükleriniz dışındaki kaynaklardan oluşturmanız gerektiğinde bunları kullanın.

<Tabs group="framework">
  <Tab label="React" value="react">

    #### `<MarkdownRenderer />` Bileşeni

    Belirli seçeneklerle bir Markdown dizesini oluşturur.

    ```tsx
    import { MarkdownRenderer } from "react-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Başlığım"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Kancası

    Önceden yapılandırılmış bir oluşturucu işlevi alın.

    ```tsx
    import { useMarkdownRenderer } from "react-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# Başlığım");
    ```

    #### `renderMarkdown()` Yardımcı Programı
    Bileşenler dışında oluşturmak için bağımsız yardımcı program.

    ```tsx
    import { renderMarkdown } from "react-intlayer/markdown";

    const jsx = renderMarkdown("# Başlığım", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    #### `<MarkdownRenderer />` Bileşeni

    Belirli seçeneklerle bir Markdown dizesini oluşturur.

    ```tsx
    import { MarkdownRenderer } from "next-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Başlığım"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Kancası

    Önceden yapılandırılmış bir oluşturucu işlevi alın.

    ```tsx
    import { useMarkdownRenderer } from "next-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# Başlığım");
    ```

    #### `renderMarkdown()` Yardımcı Programı
    Bileşenler dışında oluşturmak için bağımsız yardımcı program.

    ```tsx
    import { renderMarkdown } from "next-intlayer/markdown";

    const jsx = renderMarkdown("# Başlığım", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### `<MarkdownRenderer />` Bileşeni

    ```vue
    <script setup>
    import { MarkdownRenderer } from "vue-intlayer/markdown";
    </script>

    <template>
      <MarkdownRenderer :forceBlock="true" content="# Başlığım" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### `<MarkdownRenderer />` Bileşeni

    ```svelte
    <script lang="ts">
    import { MarkdownRenderer } from "svelte-intlayer/markdown";
    </script>

    <MarkdownRenderer forceBlock={true} value="# Başlığım" />
    ```

    #### `useMarkdownRenderer()` Kancası

    ```svelte
    <script lang="ts">
    import { useMarkdownRenderer } from "svelte-intlayer/markdown";
    const render = useMarkdownRenderer();
    </script>

    {@html render("# Başlığım")}
    ```

    #### `renderMarkdown()` Yardımcı Programı

    ```svelte
    <script lang="ts">
    import { renderMarkdown } from "svelte-intlayer/markdown";
    </script>

    {@html renderMarkdown("# Başlığım")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    #### `<MarkdownRenderer />` Bileşeni

    ```tsx
    import { MarkdownRenderer } from "preact-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Başlığım"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Kancası

    ```tsx
    import { useMarkdownRenderer } from "preact-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# Başlığım")}</div>;
    ```

    #### `renderMarkdown()` Yardımcı Programı

    ```tsx
    import { renderMarkdown } from "preact-intlayer/markdown";

    return <div>{renderMarkdown("# Başlığım")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    #### `<MarkdownRenderer />` Bileşeni

    ```tsx
    import { MarkdownRenderer } from "solid-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Başlığım"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Kancası

    ```tsx
    import { useMarkdownRenderer } from "solid-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# Başlığım")}</div>;
    ```

    #### `renderMarkdown()` Yardımcı Programı

    ```tsx
    import { renderMarkdown } from "solid-intlayer/markdown";

    return <div>{renderMarkdown("# Başlığım")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### `IntlayerMarkdownService` Hizmeti
    Hizmeti kullanarak bir Markdown dizesini oluşturur.

    ```typescript
    import { IntlayerMarkdownService } from "angular-intlayer/markdown";

    export class MyComponent {
      constructor(private markdownService: IntlayerMarkdownService) {}

      renderMarkdown(markdown: string) {
        return this.markdownService.renderMarkdown(markdown);
      }
    }
    ```

    > Servis, `providers` içinde `createIntlayerMarkdownProvider()` gerektirir. Bu olmadan string aynen döndürülür, AST ise boş string olarak işlenir.

  </Tab>
  <Tab label="Remix" value="remix">
    #### `useMarkdownRenderer()` Hook

    `installIntlayerMarkdown()` tarafından önceden yapılandırılmış bir işleyici fonksiyonu alın. Bir HTML dizesi döndürür.

    ```tsx
    import { useMarkdownRenderer } from "remix-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });

    return <div innerHTML={renderMarkdown("# My Title")} />;
    ```

    #### `renderMarkdown()` Yardımcı Aracı

    Genel yapılandırmayı yok sayan bağımsız yardımcı araç.

    ```tsx
    import { renderMarkdown } from "remix-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### `useMarkdownRenderer()` Hook

    `installIntlayerMarkdown()` tarafından önceden yapılandırılmış bir işleyici fonksiyonu alın. Bir HTML dizesi döndürür.

    ```astro
    ---
    import { useMarkdownRenderer } from "astro-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });
    ---

    <div set:html={renderMarkdown("# My Title")} />
    ```

    #### `renderMarkdown()` Yardımcı Aracı

    Genel yapılandırmayı yok sayan bağımsız yardımcı araç.

    ```astro
    ---
    import { renderMarkdown } from "astro-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## `MarkdownProvider` ile Global Yapılandırma

`MarkdownProvider` (veya çerçevedeki eşdeğeri), hem `useIntlayer` hem de yardımcı araçlar için tüm uygulamanın varsayılan işleme seçeneklerini belirler. `.use()` bunları düğüm bazında geçersiz kılar.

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


    > MDX desteklenir, Markdown'ınızın içinde kullanılan herhangi bir bileşen adı (örn. `<MyCustomJSXComponent />`) `components` haritasına göre çözümlenir.

    Kendi markdown oluşturucunuzu da kullanabilirsiniz:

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

    > Bundle boyutunu azaltmak için Markdown oluşturucunuzu dinamik olarak içe aktarın.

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


    > MDX desteklenir, Markdown'ınızın içinde kullanılan herhangi bir bileşen adı (örn. `<MyCustomJSXComponent />`) `components` haritasına göre çözümlenir.

    Kendi markdown oluşturucunuzu da kullanabilirsiniz:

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

    > Bundle boyutunu azaltmak için Markdown oluşturucunuzu dinamik olarak içe aktarın.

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


    > MDX desteklenir, Markdown'ınızın içinde kullanılan herhangi bir bileşen adı (örn. `<MyCustomJSXComponent />`) `components` haritasına göre çözümlenir.

    Kendi markdown oluşturucunuzu da kullanabilirsiniz:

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

    > Bundle boyutunu azaltmak için Markdown oluşturucunuzu dinamik olarak içe aktarın.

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


    > MDX desteklenir, Markdown'ınızın içinde kullanılan herhangi bir bileşen adı (örn. `<MyCustomJSXComponent />`) `components` haritasına göre çözümlenir.

    Kendi markdown oluşturucunuzu da kullanabilirsiniz:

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

    > Bundle boyutunu azaltmak için Markdown oluşturucunuzu dinamik olarak içe aktarın.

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


    > MDX desteklenir, Markdown'ınızın içinde kullanılan herhangi bir bileşen adı (örn. `<MyCustomJSXComponent />`) `components` haritasına göre çözümlenir.

    Kendi markdown oluşturucunuzu da kullanabilirsiniz:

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

    > Bundle boyutunu azaltmak için Markdown oluşturucunuzu dinamik olarak içe aktarın.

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


    > MDX desteklenir, Markdown'ınızın içinde kullanılan herhangi bir bileşen adı (örn. `<MyCustomJSXComponent />`) `components` haritasına göre çözümlenir.

    Kendi markdown oluşturucunuzu da kullanabilirsiniz:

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

    > Bundle boyutunu azaltmak için Markdown oluşturucunuzu dinamik olarak içe aktarın.

  </Tab>
  <Tab label="Angular" value="angular">

    Standart veya özel Markdown etiketlerinizin bileşenlerini `provideIntlayerMarkdownComponents` ile kaydedin. Her biri HTML döndürür. `useTrustedHTML()`'e verdiğiniz node'ları render ederler.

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

    > MDX desteklenir, Markdown'ınızın içinde kullanılan herhangi bir bileşen adı (örn. `<MyCustomComponent />`) bu bileşenlerle eşleştirilir. Bkz. [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/angular-intlayer/useTrustedHTML.md).

    Kendi markdown oluşturucunuzu da kullanabilirsiniz, HTML döndüren bir fonksiyon:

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

    Remix'in bir sağlayıcı tutacak bileşen ağacı yoktur, bu nedenle yapılandırma sunucu başlangıcında tekil (singleton) olarak bir kez kurulur. `useMarkdownRenderer()` tarafından döndürülen oluşturucuyu yapılandırır. `useIntlayer` tarafından döndürülen `md` düğümleri varsayılan derleyiciyle işlenir; düğüm başına etiketlerini `.use()` ile geçersiz kılın.

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });
    ```

    Ayrıca kendi markdown işleyicinizi de kullanabilirsiniz:

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > Oluşturucunun kendisini tembelce yüklemek için `installIntlayerMarkdownDynamic(async () => …)` kullanın; yükleyici yalnızca ilk çağrıda çalışır.

  </Tab>
  <Tab label="Astro" value="astro">

    Astro'nun bir sağlayıcı tutacak bileşen ağacı yoktur, bu nedenle yapılandırma ara yazılımda (sunucu) ve bir istemci `<script>` (tarayıcı) içinde tekil (singleton) olarak bir kez kurulur. `useMarkdownRenderer()` tarafından döndürülen oluşturucuyu yapılandırır. `useIntlayer` tarafından döndürülen `md` düğümleri varsayılan derleyiciyle işlenir; düğüm başına etiketlerini `.use()` ile geçersiz kılın.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";
    import { defineMiddleware } from "astro:middleware";

    // Sunucu başladığında bir kez çalışır; Intlayer ara yazılımının kendisi
    // bu dosyadan önce entegrasyon tarafından kaydedilir.
    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    Ayrıca kendi markdown işleyicinizi de kullanabilirsiniz:

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > Oluşturucunun kendisini tembelce yüklemek için `installIntlayerMarkdownDynamic(async () => …)` kullanın; yükleyici yalnızca ilk çağrıda çalışır.

  </Tab>
</Tabs>

## Suspense

Markdown oluşturucu dinamik olarak yüklenir: ayrıştırıcı parçası yaklaşık 55 kb'dir ve senkron yüklemek ilk oluşturmayı geciktirip First Contentful Paint'i (FCP) kötüleştirirdi.

Intlayer, React'in Suspense API'sini kullanır: ayrıştırıcıyı arka planda getirir ve indirme sürerken bir Promise fırlatır.

Intlayer Markdown'ı oluşturan bileşenleri bir `<Suspense>` sınırına sarın. Parça indirilirken fallback gösterilir ve DOM'un geri kalanı hemen oluşturulur.

Uyarı: `<Suspense>` sınırı olmazsa React kök seviyesinde askıya alınır ve 55 kb'lik parça yüklenene kadar tüm bileşen ağacını engeller.

<Tabs>
  <Tab label="Next.js" value="nextjs">

Next.js App Router'da, istemci bileşenleri için React `Suspense`'i veya sunucu bileşenleri için bir `loading.tsx` dosyası kullanabilirsiniz.

**İstemci Bileşeni:**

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

**`loading.tsx` ile Sunucu Bileşeni:**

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

Vue, yerleşik bir `<Suspense>` bileşenine sahiptir. Markdown içeriğini oluşturan bileşeni bir `<Suspense>` sınırına sarın.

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

Svelte'nin bir Suspense API eşdeğeri yoktur. Markdown içeriğinin asenkron olarak oluşturulmasını işlemek için bir `{#await}` bloğu kullanın.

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

Preact, `preact/compat` aracılığıyla React'in Suspense API'sini destekler.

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

Solid, `solid-js`'den kendi `<Suspense>` bileşenine sahiptir.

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

Angular'da bir Suspense API'si yoktur. Geç yüklenen Markdown içeriğini işlemek için Angular'ın ertelenebilir görünümlerini (`@defer`) kullanın (Angular 17+ gerektirir).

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

## Sunucu Tarafı İşleme (SSR) ve Hidrasyon

Remark / rehype gibi ayrıştırıcıların aksine Intlayer Markdown'ın bağımlılığı yoktur ve hem istemcide hem sunucuda çalışır.

Ayrıca Sunucu Tarafı İşleme (SSR) çerçeveleri (Next.js App Router, React Router, Nuxt, SvelteKit vb.) için ayrıştırmayı optimize eder.

Ham Markdown'ı istemciye gönderip tarayıcıda ayrıştırmak performansa mal olur. Bunun yerine sunucuda bir Soyut Sözdizimi Ağacı'na (AST) önceden ayrıştırın.

Çerçevenizin Intlayer paketindeki `parseMarkdown`, ön uca aktaracağınız serileştirilebilir bir AST (`ParsedMarkdown`) döndürür. Tüm işleme araçları (`<MarkdownRenderer>`, `useMarkdownRenderer` vb.) bunu kabul eder.

### Sunucu/İstemci Mimarisinde Örnek

<Tabs group="framework">
  <Tab label="React Router" value="react">

    ```tsx fileName="server.ts"
    import { parseMarkdown } from "react-intlayer/markdown";

    // 1. Sunucuda: Markdown'u serileştirilebilir bir AST'ye ayrıştırın
    export const loader = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // AST'yi istemciye JSON olarak döndürün
      return Response.json({ content: ast });
    };
    ```

    ```tsx fileName="client.tsx"
    import { useLoaderData } from "react-router";
    import { MarkdownRenderer } from "react-intlayer/markdown";

    // 2. İstemcide: AST'yi yeniden ayrıştırmadan doğrudan işleyin
    export default function Page() {
      const { content } = useLoaderData();

      // İşleyici, ham bir dizeyi veya ayrıştırılmış AST'yi kabul eder
      return <MarkdownRenderer>{content}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="app/page.tsx"
    import { parseMarkdown } from "next-intlayer/markdown";
    import { MarkdownRenderer } from "next-intlayer/markdown";

    export default async function Page() {
      // 1. Sunucuda Markdown'u serileştirilebilir bir AST'ye ayrıştırın
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 2. AST'yi doğrudan işleyin
      // Bir Server Component içinde bu sorunsuz çalışır ve gerekirse AST'yi
    // doğrudan alt istemci bileşenlerine iletir.
      return <MarkdownRenderer>{ast}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Vue / Nuxt" value="vue">

    ```vue fileName="pages/index.vue"
    <script setup lang="ts">
    import { parseMarkdown } from "vue-intlayer/markdown";
    import { MarkdownRenderer } from "vue-intlayer/markdown";

    // 1. Sunucuda markdown'u getirin ve bir AST'ye ayrıştırın
    const { data: ast } = await useAsyncData('markdown', () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      return parseMarkdown(markdownString);
    });
    </script>

    <template>
      <!-- 2. İstemcide: AST'yi yeniden ayrıştırmadan doğrudan işleyin -->
      <MarkdownRenderer :content="ast" />
    </template>
    ```

  </Tab>
  <Tab label="SvelteKit" value="svelte">

    ```typescript fileName="+page.server.ts"
    import { parseMarkdown } from "svelte-intlayer/markdown";

    // 1. Sunucuda: Markdown'u serileştirilebilir bir AST'ye ayrıştırın
    export const load = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // AST'yi istemciye döndürün
      return { content: ast };
    };
    ```

    ```svelte fileName="+page.svelte"
    <script lang="ts">
      import { MarkdownRenderer } from "svelte-intlayer/markdown";
      export let data;
    </script>

    <!-- 2. İstemcide: AST'yi yeniden ayrıştırmadan doğrudan işleyin -->
    <MarkdownRenderer value={data.content} />
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    Angular SSR, verileri genellikle ilk yükleme sırasında sunucuda çözümler ve istemcide hidrasyon gerçekleştirir. AST'yi iletmek için çözümleyiciler (resolvers) kullanabilirsiniz.

    ```typescript fileName="app.resolver.ts"
    import { Injectable } from "@angular/core";
    import { Resolve } from "@angular/router";
    import { parseMarkdown, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Injectable({ providedIn: "root" })
    export class MarkdownResolver implements Resolve<ParsedMarkdown> {
      resolve(): ParsedMarkdown {
        const markdownString = "## My title \n\nLorem Ipsum";
        // 1. Sunucuda: Markdown'u serileştirilebilir bir AST'ye ayrıştırın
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
        // 2. İstemcide: AST'yi yeniden ayrıştırmadan doğrudan işleyin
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

    Remix 3 sunucuda işler ve HTML akışı sağlar, bu nedenle istemciye hiçbir AST'nin geçmesi gerekmez. Bir kez ayrıştırın ve sayfanın oluşturulduğu her yerde AST'yi işleyin:

    ```tsx fileName="src/views/article.tsx"
    import { parseMarkdown, renderMarkdown } from "remix-intlayer/markdown";

    // 1. Markdown'ı serileştirilebilir bir AST'ye ayrıştırın (örneğin modül yüklenirken bir kez)
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");

    export const ArticlePage = () => () => (
      // 2. AST'yi işleyin: işleyici ham bir dizeyi veya ayrıştırılmış AST'yi kabul eder
      <article innerHTML={renderMarkdown(ast)} />
    );
    ```

  </Tab>
  <Tab label="Astro" value="astro">

    Astro sayfaları sunucuda işlenir, bu nedenle istemciye hiçbir AST'nin geçmesi gerekmez. Frontmatter'daki Markdown'ı ayrıştırın ve `set:html` ile işleyin:

    ```astro fileName="src/pages/article.astro"
    ---
    import { parseMarkdown, renderMarkdown } from "astro-intlayer/markdown";

    // 1. Markdown'ı serileştirilebilir bir AST'ye ayrıştırın
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");
    ---

    <!-- 2. AST'yi işleyin: işleyici ham bir dizeyi veya ayrıştırılmış AST'yi kabul eder -->
    <article set:html={renderMarkdown(ast)} />
    ```

  </Tab>
</Tabs>

Böylece ayrıştırma tamamen sunucuda çalışır; istemci tarafındaki yürütme süresi azalır ve hidrasyon hızlanır.

## Seçenek Referansı

Bu seçenekler `MarkdownProvider`, `MarkdownRenderer`, `useMarkdownRenderer` ve `renderMarkdown`a iletilebilir.

| Option                | Type        | Default | Açıklama                                                                                                                                                          |
| :-------------------- | :---------- | :------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `forceBlock`          | `boolean`   | `false` | Çıktının bir blok düzeyinde öğeye (örn. `<div>`) sarılmasını zorlar.                                                                                              |
| `forceInline`         | `boolean`   | `false` | Çıktının bir satır içi öğeye (örn. `<span>`) sarılmasını zorlar.                                                                                                  |
| `tagfilter`           | `boolean`   | `false` | `script`, `iframe`, `style` gibi tehlikeli HTML etiketlerini kaldırır. Kontrol etmediğiniz içerikler için etkinleştirin. Tam bir HTML sanitizer'ın yerini tutmaz. |
| `preserveFrontmatter` | `boolean`   | `false` | `true` ise, Markdown dizesinin başındaki frontmatter kaldırılmaz.                                                                                                 |
| `components`          | `Overrides` | `{}`    | HTML etiketlerinden özel bileşenlere bir eşleme (örn. `{ h1: MyHeading }`).                                                                                       |
| `wrapper`             | `Component` | `null`  | Oluşturulan Markdown'u sarmak için özel bir bileşen.                                                                                                              |
| `renderMarkdown`      | `Function`  | `null`  | Varsayılan Markdown derleyicisini tamamen değiştirmek için özel bir oluşturma işlevi.                                                                             |

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer ile Markdown render etmek için react-markdown veya remark gerekir mi?">

Hayır. Intlayer, bağımlılığı olmayan kendi Markdown parser ve compiler'ı ile gelir. `react-intlayer` veya `next-intlayer` ile `useIntlayer` üzerinden okunan bir `md()` node'u JSX olarak render edilir, ham string'ler ise `/markdown` entry point'inden `<MarkdownRenderer />` ile işlenir. Başka bir parser tercih ediyorsanız onu `MarkdownProvider`'ın veya framework karşılığının `renderMarkdown` seçeneğine verin.

</Question>

<Question title="Intlayer'da Markdown'ım neden düz metin olarak görünüyor?">

String Markdown olarak bildirilmemiş. Onu `md()` ile sarın, bir `.content.md` dosyasına taşıyın veya `contentAutoTransformation: true` ayarlayın; bu varsayılan olarak kapalıdır ve düz string'lerdeki Markdown söz dizimini algılar. Svelte'te node bir HTML string'ine çözülür, bu yüzden `{@html}` de gerekir. Astro'da `set:html` kullanın, Angular'da ise `[innerHTML]`'e bağlayın.

</Question>

<Question title="React veya Next.js'te çevrilmiş MDX tarzı bileşenler nasıl render edilir?">

Markdown'ınızın içinde `<MyButton>` gibi bileşen etiketini kullanın ve bu adı `MarkdownProvider`'ın `components` prop'unda eşleyin. Her dil etiketin etrafında kendi cümlesini korur, bileşen ise kodunuzda kalır. Tek bir node için aynı eşlemeyi `.use()`'a verin; bu provider'a göre önceliklidir.

</Question>

<Question title="Kullanıcıların gönderdiği Markdown'ı Intlayer ile render etmek güvenli mi?">

Önce sanitize edin. Compiler, link ve görsellerdeki `javascript:` ve `vbscript:` URL'lerini atar, ancak ham HTML kabul eder ve tam bir HTML sanitizer değildir. Ekibinizin kod tabanında yazdığı içerik için bu sorun değildir. Yorumlar, profiller veya diğer kullanıcı girdileri için Markdown'ı render etmeden veya saklamadan önce özel bir sanitizer çalıştırın.

</Question>

</FAQ>
