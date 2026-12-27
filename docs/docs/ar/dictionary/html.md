---
createdAt: 2026-01-20
updatedAt: 2026-12-26
priority: 8
title: "محتوى HTML بمكوّنات مخصّصة"
description: "عرّف محتوى HTML في Intlayer واستبدل الوسوم بمكوّناتك عند العرض، لنص منسّق مترجم دون dangerouslySetInnerHTML."
keywords:
  - HTML
  - مكونات مخصصة
  - محتوى غني
  - Intlayer
  - Next.js
  - JavaScript
  - React
  - Vue
  - Svelte
  - Remix
  - Astro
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
    changes: "Add `intlayerHTML` plugin object; use `app.use(intlayerHTML)` instead of `app.use(installIntlayerHTML)`. move import from `{{framework}}-intlayer` to `{{framework}}-intlayer/html`"
  - version: 8.0.0
    date: 2026-01-22
    changes: "إضافة HTMLRenderer / useHTMLRenderer / renderHTML كأداة. إضافة دعم تحليل HTML"
author: aymericzip
---

# محتوى HTML / HTML في Intlayer

صرّح بـ HTML في قواميسك، ثم اعرضه بالوسوم القياسية أو بمكوناتك الخاصة.

## إعلان محتوى HTML

يمكنك تعريف محتوى HTML باستخدام الدالة `html` أو ببساطة كسلسلة نصية.

<Tabs>
  <Tab label="التغليف اليدوي" value="manual-wrapping">
    استخدم الدالة `html` لتعريف محتوى HTML صراحة. هذا يضمن مطابقة الوسوم القياسية بشكل صحيح حتى إذا تم تعطيل الكشف التلقائي.

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, type Dictionary } from "intlayer";

    const htmlDictionary = {
      key: "app",
      contentAutoTransformation: true, // يمكن تعيينه في ملف التكوين
      content: {
        myHtmlContent:  html("<p>مرحبًا <strong>بالعالم</strong></p>"),
      },
    } satisfies Dictionary;

    export default htmlDictionary;
    ```

  </Tab>
  <Tab label="الكشف التلقائي" value="automatic-detection">
    إذا كانت السلسلة تحتوي على علامات HTML الشائعة (مثل `<p>`, `<div>`, `<strong>`، إلخ)، فسيقوم Intlayer بتحويلها تلقائيًا.

    ```typescript fileName="htmlDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // يمكن تعيينه في ملف التكوين
      content: {
        myHtmlContent:  "<p>مرحبًا <strong>بالعالم</strong></p>",
      },
    };
    ```

  </Tab>
  <Tab label="ملفات خارجية" value="external-files">
    استورد محتوى HTML من ملفات. لاحظ أن دالة `file()` حاليًا تُعيد سلسلة نصية، وسيتم اكتشافها تلقائيًا كمحتوى HTML إذا كانت تحتوي على علامات.

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          ar: html(file("./content.ar.html")),
          en: html(file("./content.en.html")),
          fr: html(file("./content.fr.html")),
        }),
      },
    };
    ```

  </Tab>
</Tabs>

### عقدة `html()`

الدالة `html()`، المضافة في Intlayer v8، تصرّح بـ HTML صراحةً دون الاعتماد على الاكتشاف التلقائي:

- **سلامة النوع (Type Safety)**: تتيح لك دالة `html()` تحديد الخصائص (props) المتوقعة للمكونات المخصصة، مما يوفر إكمالاً تلقائيًا وفحصًا أفضل للنوع في المحرر الخاص بك.
- **الإعلان الصريح**: يضمن معاملة السلسلة دائمًا على أنها HTML، حتى لو لم تكن تحتوي على علامات HTML قياسية من شأنها تشغيل الاكتشاف التلقائي.
- **تعريف المكونات المخصصة**: يمكنك تمرير وسيط ثانٍ إلى `html()` لتعريف المكونات المخصصة وأنواع الخصائص المتوقعة لها.

```typescript
import { html } from "intlayer";

const myContent = html(
  "<MyCustomComponent title='مرحباً'>العالم</MyCustomComponent>",
  {
    MyCustomComponent: {
      title: "string",
      children: "node",
    },
  }
);
```

عند استخدام طريقة `.use()` على عقدة HTML، سيتم التحقق من المكونات التي تقدمها مقابل التعريف المقدم في دالة `html()` (إذا كان متاحًا).

## عرض HTML

يجهّز `useIntlayer` عقد HTML لك؛ أما الأدوات الواردة لاحقًا فتعرضها يدويًا.

### العرض التلقائي (باستخدام `useIntlayer`)

عند الوصول إلى المحتوى عبر `useIntlayer`، تكون عقد HTML جاهزة بالفعل للعرض.

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    يمكن عرض عقد HTML مباشرةً كـ JSX. تعمل الوسوم القياسية تلقائيًا.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "react-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

    استخدم الأسلوب `.use()` لتوفير مكونات مخصصة أو لتجاوز الوسوم:

    ```tsx
    {myHtmlContent.use({
      p: (props) => <p className="prose" {...props} />,
      CustomLink: ({ children }) => <a href="/details">{children}</a>,
    })}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    في Vue، يمكن عرض محتوى HTML باستخدام العنصر المدمج `component`.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myHtmlContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myHtmlContent" />
    </template>
    ```

    استخدم `.use()` للتجاوز:
    ```vue
    <component :is="myHtmlContent.use({ h1: 'h2' })" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    يقوم Svelte بعرض عناصر HTML كسلاسل نصية. استخدم `{@html}` لعرضها.

    ```svelte
    <script lang="ts">
    import { useIntlayer } from "svelte-intlayer";
    const content = useIntlayer("app");
    </script>

    {@html $content.myHtmlContent}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    يدعم Preact عناصر HTML مباشرةً داخل JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "preact-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    يدعم Solid عناصر HTML مباشرةً داخل JSX.

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "solid-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    يعرض Angular محتوى HTML عبر `[innerHTML]` و`useTrustedHTML()`، الذي يحتفظ بوسومك المخصصة ويعرضها بمكوناتك. راجع [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/useTrustedHTML.md).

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

    استخدم الأسلوب `.use()` لتوفير مكونات مخصصة أو لتجاوز الوسوم:

    ```typescript
    content().myHtmlContent.use({
      p: { class: "prose" },
      CustomLink: { href: "/details" },
    })
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    في Remix 3، يتم تحليل عقد HTML إلى سلسلة HTML. قم بحقنها باستخدام خاصية `innerHTML` في Remix JSX، أو باستخدام `html.raw` في عرض `html-template`.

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

    > يقوم Remix بتهريب القيم المدرجة افتراضيًا. `innerHTML` و `html.raw` هما خيارا إلغاء الاشتراك، وهو ما تحتاجه سلسلة HTML.

    استخدم طريقة `.use()` لتجاوز العلامات أو تعيين المكونات المخصصة. التجاوزات هي دوال تُرجع سلسلة HTML:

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
    في Astro، يتم تحليل عقد HTML إلى سلسلة HTML. قم بحقنها باستخدام توجيه `set:html` في القالب، أو باستخدام `innerHTML` في `<script>` من جانب العميل.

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

    > يقوم Astro بتهريب `{التعبيرات}` افتراضيًا. `set:html` هو خيار إلغاء الاشتراك، وهو ما تحتاجه سلسلة HTML.

    استخدم طريقة `.use()` لتجاوز العلامات أو تعيين المكونات المخصصة. التجاوزات هي دوال تُرجع سلسلة HTML:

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

## التكوين العام باستخدام `HTMLProvider`

عرّف المكونات المخصصة مرة واحدة لكل محتوى HTML.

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

    يمكنك أيضًا استخدام محرك تصيير HTML الخاص بك:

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

    > استورد عارض HTML ديناميكيًا لتقليل حجم الحزمة.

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

    يمكنك أيضًا استخدام محرك تصيير HTML الخاص بك:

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

    > استورد عارض HTML ديناميكيًا لتقليل حجم الحزمة.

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

    يمكنك أيضًا استخدام محرك تصيير HTML الخاص بك:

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

    > استورد عارض HTML ديناميكيًا لتقليل حجم الحزمة.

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

    يمكنك أيضًا استخدام محرك تصيير HTML الخاص بك:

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

    > استورد عارض HTML ديناميكيًا لتقليل حجم الحزمة.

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

    يمكنك أيضًا استخدام محرك تصيير HTML الخاص بك:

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

    > استورد عارض HTML ديناميكيًا لتقليل حجم الحزمة.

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

    يمكنك أيضًا استخدام محرك تصيير HTML الخاص بك:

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

    > استورد عارض HTML ديناميكيًا لتقليل حجم الحزمة.

  </Tab>
  <Tab label="Remix" value="remix">

    لا يحتوي Remix على شجرة مكونات للاحتفاظ بمزود، لذلك يتم تثبيت التكوين مرة واحدة، كعنصر فريد (singleton)، عند بدء تشغيل الخادم. يقوم بتكوين أداة العرض التي تُرجعها `useHTMLRenderer()`. يتم عرض عقد `html` التي تُرجعها `useIntlayer` كما هي؛ قم بتجاوز علاماتها لكل عقدة باستخدام `.use()`.

    ```typescript fileName="src/router.ts"
    import { installIntlayerHTML } from "remix-intlayer/html";

    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });
    ```

    > استخدم `installIntlayerHTMLDynamic(async () => …)` لتحميل أداة العرض بشكل متكاسل؛ يتم تشغيل أداة التحميل عند الاستدعاء الأول فقط.

  </Tab>
  <Tab label="Astro" value="astro">

    لا يحتوي Astro على شجرة مكونات للاحتفاظ بمزود، لذلك يتم تثبيت التكوين مرة واحدة، كعنصر فريد (singleton)، في البرمجيات الوسيطة (الخادم) وفي `<script>` من جانب العميل (المتصفح). يقوم بتكوين أداة العرض التي تُرجعها `useHTMLRenderer()`. يتم عرض عقد `html` التي تُرجعها `useIntlayer` كما هي؛ قم بتجاوز علاماتها لكل عقدة باستخدام `.use()`.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerHTML } from "astro-intlayer/html";
    import { defineMiddleware } from "astro:middleware";

    // يتم التشغيل مرة واحدة عند بدء تشغيل الخادم؛ يتم تسجيل برمجية Intlayer الوسيطة نفسها
    // بواسطة التكامل قبل هذا الملف.
    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    > استخدم `installIntlayerHTMLDynamic(async () => …)` لتحميل أداة العرض بشكل متكاسل؛ يتم تشغيل أداة التحميل عند الاستدعاء الأول فقط.

  </Tab>
</Tabs>

### التصيير اليدوي والأدوات المتقدمة

لعرض سلاسل HTML الخام أو التحكم في ربط المكونات:

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    #### المكوّن `<HTMLRenderer />`
    عرض سلسلة HTML باستخدام مكونات محددة.

    ```tsx
    import { HTMLRenderer } from "react-intlayer/html";

    <HTMLRenderer components={{ p: MyCustomP }}>
      {"<p>Hello World</p>"}
    </HTMLRenderer>
    ```

    #### Hook `useHTMLRenderer()`

    احصل على دالة renderer مهيأة مسبقًا.

    ```tsx
    import { useHTMLRenderer } from "react-intlayer/html";

    const renderHTML = useHTMLRenderer({
      components: { strong: (props) => <strong {...props} className="text-red-500" /> }
    });

    return renderHTML("<p>مرحبًا <strong>العالم</strong></p>");
    ```

    #### أداة `renderHTML()`

    أداة مستقلة للـ rendering خارج المكونات.

    ```tsx
    import { renderHTML } from "react-intlayer/html";

    const jsx = renderHTML("<p>مرحبًا</p>", { components: { p: 'div' } });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### مكوّن `<HTMLRenderer />`

    ```vue
    <script setup>
    import { HTMLRenderer } from "vue-intlayer/html";
    </script>

    <template>
      <HTMLRenderer content="<p>مرحبًا بالعالم</p>" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### المكوّن `<HTMLRenderer />`

    ```svelte
    <script lang="ts">
    import { HTMLRenderer } from "svelte-intlayer/html";
    </script>

    <HTMLRenderer value="<p>مرحبًا بالعالم</p>" />
    ```

    #### Hook `useHTMLRenderer()`

    ```svelte
    <script lang="ts">
    import { useHTMLRenderer } from "svelte-intlayer/html";
    const render = useHTMLRenderer();
    </script>

    {@html render("<p>مرحبًا بالعالم</p>")}
    ```

    #### أداة `renderHTML()`

    ```svelte
    <script lang="ts">
    import { renderHTML } from "svelte-intlayer/html";
    </script>

    {@html renderHTML("<p>مرحبًا بالعالم</p>")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    #### مكوّن `<HTMLRenderer />`

    ```tsx
    import { HTMLRenderer } from "preact-intlayer/html";

    <HTMLRenderer>
      {"<p>مرحبًا بالعالم</p>"}
    </HTMLRenderer>
    ```

    #### Hook `useHTMLRenderer()`

    ```tsx
    import { useHTMLRenderer } from "preact-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>مرحبًا بالعالم</p>")}</div>;
    ```

    #### أداة `renderHTML()`

    ```tsx
    import { renderHTML } from "preact-intlayer/html";

    return <div>{renderHTML("<p>مرحبًا بالعالم</p>")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    #### مكوّن `<HTMLRenderer />`

    ```tsx
    import { HTMLRenderer } from "solid-intlayer/html";

    <HTMLRenderer>
      {"<p>مرحبًا بالعالم</p>"}
    </HTMLRenderer>
    ```

    #### Hook `useHTMLRenderer()`

    ```tsx
    import { useHTMLRenderer } from "solid-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>مرحبًا بالعالم</p>")}</div>;
    ```

    #### أداة `renderHTML()`

    ```tsx
    import { renderHTML } from "solid-intlayer/html";

    return <div>{renderHTML("<p>مرحبًا بالعالم</p>")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### خدمة `IntlayerHTMLService`
    عرض سلسلة HTML باستخدام الخدمة.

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

    احصل على دالة عرض مهيأة مسبقًا بواسطة `installIntlayerHTML()`. تُرجع سلسلة HTML.

    ```tsx
    import { useHTMLRenderer } from "remix-intlayer/html";

    const renderHTML = useHTMLRenderer();

    return <div innerHTML={renderHTML("<p>Hello <strong>World</strong></p>")} />;
    ```

    #### أداة `renderHTML()`

    أداة قائمة بذاتها تتجاهل التكوين العام.

    ```tsx
    import { renderHTML } from "remix-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### Hook `useHTMLRenderer()`

    احصل على دالة عرض مهيأة مسبقًا بواسطة `installIntlayerHTML()`. تُرجع سلسلة HTML.

    ```astro
    ---
    import { useHTMLRenderer } from "astro-intlayer/html";

    const renderHTML = useHTMLRenderer();
    ---

    <div set:html={renderHTML("<p>Hello <strong>World</strong></p>")} />
    ```

    #### أداة `renderHTML()`

    أداة قائمة بذاتها تتجاهل التكوين العام.

    ```astro
    ---
    import { renderHTML } from "astro-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## مرجع الخيارات

يمكن تمرير هذه الخيارات إلى `HTMLProvider` و`HTMLRenderer` و`useHTMLRenderer` و`renderHTML`.

| الخيار       | النوع                 | الافتراضي | الوصف                                                                                |
| :----------- | :-------------------- | :------- | :----------------------------------------------------------------------------------- |
| `components` | `Record<string, any>` | `{}`     | خريطة تربط علامات HTML أو أسماء المكونات المخصصة بالمكونات.                           |
| `renderHTML` | `Function`            | `null`   | دالة عرض مخصصة لاستبدال محلل HTML الافتراضي بالكامل (موفرو Vue وSvelte وRemix وAstro). |

> ملاحظة: بالنسبة لـ React و Preact، يتم توفير علامات HTML القياسية تلقائيًا. تحتاج فقط إلى تمرير الخاصية `components` إذا أردت تجاوزها أو إضافة مكونات مخصصة.

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أضع رابطًا أو مكوّنًا داخل جملة مترجمة في React؟">

اكتب وسمًا مخصصًا في السلسلة المترجمة واربطه عبر `.use()`. يحتفظ المترجمون بالجملة كاملة ويمكنهم نقل الوسم حيث تقتضي لغتهم.

```tsx
// content: html("Read our <TermsLink>terms</TermsLink> first.")
myHtmlContent.use({
  TermsLink: ({ children }) => <a href="/terms">{children}</a>,
});
```

</Question>

<Question title="لماذا تُعرض وسوم HTML كنص في Intlayer؟">

تحقق من أمرين. يجب أن يكون المحتوى عقدة HTML: صرّح به عبر `html()`، أو فعّل `contentAutoTransformation` حتى تُكتشف الوسوم في السلاسل العادية. ويجب أن يصيّر إطار العمل الترميز أيضًا: يحتاج Svelte إلى `{@html}`، وAstro إلى `set:html`، وRemix إلى الخاصية `innerHTML`، وAngular إلى `[innerHTML]` مع [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/useTrustedHTML.md).

</Question>

<Question title="ما الفرق بين `html()` و`md()` في Intlayer؟">

تحلل `html()` الوسوم، فاستخدمها عندما يحتوي النص على ترميز أصلًا أو يحتاج إلى مكونات مخصصة داخل جملة. أما `md()` فتحلل [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)، وهي أسهل في الكتابة للنصوص الطويلة مثل المقالات والقوائم والعناوين. كلتاهما تقبل المكونات المخصصة عبر `.use()`، ويمكن تغليف كلتيهما بـ `t()` لحمل نسخة لكل لغة.

</Question>

<Question title="هل تقوم `html()` بتنقية HTML غير الموثوق؟">

لا، تعامل معها كأداة تصيير لا كأداة تنقية. فهي مخصصة لمحتوى تتحكم فيه، مثل القواميس في قاعدة الكود أو الإدخالات التي يحررها فريقك. إذا جاءت السلسلة من زوارك أو من مصدر لا تثق به، فنظّفها بأداة تنقية HTML مخصصة قبل تمريرها إلى `html()` أو `<HTMLRenderer />` أو `renderHTML()`.

</Question>

</FAQ>
