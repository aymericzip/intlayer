---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "محتوى Markdown في Intlayer"
description: "عرّف Markdown مترجمًا في Intlayer باستخدام md() أو ملفات .content.md، واعرضه بمكوّناتك في أي إطار عمل."
keywords:
  - Markdown
  - تدويل
  - وثائق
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
    changes: "السماح بالتحليل المسبق لـ Markdown AST من أجل SSR / الترطيب"
  - version: 8.10.0
    date: 2026-05-19
    changes: "تمت إضافة دعم لملفات `.content.md`"
  - version: 8.5.0
    date: 2026-03-24
    changes: "تمت إضافة كائن إضافة `intlayerMarkdown` ؛ استخدم `app.use(intlayerMarkdown)` بدلاً من `app.use(installIntlayerMarkdown)`. تم نقل الاستيراد من `{{framework}}-intlayer` إلى `{{framework}}-intlayer/markdown`"
  - version: 8.0.0
    date: 2026-01-22
    changes: "إضافة أدوات MarkdownRenderer / useMarkdownRenderer / renderMarkdown وخيار forceInline. تزيين تلقائي لمحتوى markdown ، دعم MDX و SSR"
  - version: 5.5.10
    date: 2025-06-29
    changes: "تم تهيئة السجل"
author: aymericzip
---

# Markdown / محتوى نصي غني

يدعم Intlayer النص الغني المكتوب بصيغة Markdown، لمحتوى مثل المدونات والمقالات.

## الإعلان عن محتوى Markdown

أعلن عن Markdown باستخدام الدالة `md`، أو في ملف `.content.md`، أو كسلسلة نصية عادية تحتوي على صيغة Markdown عند تفعيل `contentAutoTransformation`.

<Tabs>
  <Tab label=".content.md" value=".content.md">

    بدءًا من الإصدار `8.10.0` ، يمكنك الإعلان عن محتوى Markdown مباشرةً في ملفات `.content.md`. سيكتشف Intlayer محتوى Markdown ويحلله تلقائيًا.

    ```md fileName="markdown-file.en.content.md"
    ---
    key: my-markdown-content
    description: محتواي
    locale: en
    ---

    # محتواي

    فيما يلي مثال على محتوى markdown
    ```

    يحدد حقل front-matter الاختياري `locale` لغة المحتوى. وعند غيابه تُستخدم اللغة الافتراضية، وهي أيضًا اللغة الاحتياطية عندما لا تتوفر ترجمة للغة ما.

    مثال على بنية الملفات:

    ```text
    content
    ├── markdown-file.en.content.md
    ├── markdown-file.fr.content.md
    └── markdown-file.es.content.md
    ```

    يمكنك إضافة أي خصائص معرفة في [تعريف القاموس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md) في front-matter

  </Tab>
  <Tab label="التغليف اليدوي" value="manual-wrapping">
    استخدم الوظيفة `md` للإعلان بشكل صريح عن محتوى Markdown. يكون هذا مفيدًا إذا كنت تريد التأكد من التعامل مع سلسلة نصية على أنها Markdown حتى لو كانت لا تحتوي على بناء جملة واضح.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, type Dictionary } from "intlayer";

    const markdownDictionary = {
      key: "app",
      content: {
        myMarkdownContent: md("## عنواني \n\nLorem Ipsum"),
      },
    } satisfies Dictionary;

    export default markdownDictionary;
    ```

  </Tab>

  <Tab label="الملفات الخارجية" value="external-files">
    قم باستيراد ملفات `.md` مباشرة باستخدام وظيفة `file`.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: md(file("./myMarkdown.en.md")),
          ar: md(file("./myMarkdown.ar.md")),
        }),
      },
    };
    ```

  </Tab>

  <Tab label="الاكتشاف التلقائي" value="automatic-detection">
    إذا كانت السلسلة النصية تحتوي على مؤشرات Markdown شائعة (مثل العناوين والقوائم والروابط وما إلى ذلك) ، فسيقوم Intlayer بتحويلها تلقائيًا.

    ```typescript fileName="markdownDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // تمكين الاكتشاف التلقائي لمحتوى Markdown - يمكن تعيينه عالميًا في intlayer.config.ts
      content: {
        myMarkdownContent: "## عنواني \n\nLorem Ipsum",
      },
    };
    ```

  </Tab>

</Tabs>

## عرض Markdown

يوفر Intlayer طريقتين مستقلتين لعرض Markdown:

1. **عبر `useIntlayer`**
   يحول Intlayer تلقائيًا عقدة `md` إلى الإخراج الأصلي لإطار العمل (JSX ، VNode ، سلسلة HTML).
   - يتم تحليل Frontmatter وكشفه كـ `.metadata`. يمكنك تجاوز التقديم على مستويين، عالميًا باستخدام `MarkdownProvider` (أو ما يعادله في إطار العمل) ومحليًا لكل عقدة باستخدام `.use()`. يمكن دمج كليهما ؛ `.use()` له الأسبقية على `MarkdownProvider` ، والذي له الأسبقية على الافتراضي.

2. **الأدوات المساعدة**: `<MarkdownRenderer />` ، `useMarkdownRenderer()` ، و `renderMarkdown()` هي أدوات مستقلة لا تقبل سوى **سلاسل Markdown الخام**. إنها مستقلة عن `useIntlayer` ولا تعمل مع العقد المزخرفة التي تعيدها.

يدعم عرض Markdown **MDX**، استخدم أي مكون JSX/framework بالاسم مباشرة داخل Markdown الخاص بك.

### 1. العرض التلقائي (عبر `useIntlayer`)

<Tabs group="framework">
  <Tab label="React" value="react">
    يمكن عرض عقد Markdown مباشرة كـ JSX.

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
          MyButton: (props) => <button {...props} />, // مكون MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > إذا لم يكن `MarkdownProvider` موجودًا ، فسيقوم Intlayer بعرض markdown باستخدام المحلل اللغوي الافتراضي من Markdown إلى JSX.

    يمكنك أيضًا توفير تجاوزات محلية لعقد معينة باستخدام طريقة `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    يمكنك استرداد Markdown كسلسلة نصية:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    ويمكنك الوصول إلى بيانات markdown الوصفية الخاصة بك على النحو التالي:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">
    يمكن عرض عقد Markdown مباشرة كـ JSX.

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
          MyButton: (props) => <button {...props} />, // مكون MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > إذا لم يكن `MarkdownProvider` موجودًا ، فسيقوم Intlayer بعرض markdown باستخدام المحلل اللغوي الافتراضي من Markdown إلى JSX.

    يمكنك أيضًا توفير تجاوزات محلية لعقد معينة باستخدام طريقة `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    يمكنك استرداد Markdown كسلسلة نصية:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    ويمكنك الوصول إلى بيانات markdown الوصفية الخاصة بك على النحو التالي:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    في Vue ، يمكن عرض محتوى Markdown باستخدام علامة `component` المضمنة أو مباشرة كعقدة.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myMarkdownContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myMarkdownContent" />
    </template>
    ```

    التكوين العالمي عبر إضافة `intlayerMarkdown` (يدعم مكونات MDX المخصصة):

    ```ts fileName="main.ts"
    import { h } from "vue";
    import { intlayerMarkdown } from "vue-intlayer/markdown";

    app.use(intlayerMarkdown, {
      components: {
        h1: (props) => h('h1', { style: { color: 'green' } }, props.children),
        MyButton: (props) => h('button', props), // مكون MDX
      },
    });
    ```

    > إذا لم يتم تثبيت إضافة `intlayerMarkdown` ، فسيقوم Intlayer بالعرض باستخدام المترجم الافتراضي.

    يمكنك أيضًا توفير تجاوزات محلية لعقد معينة باستخدام طريقة `.use()`:

    ```vue
    <component :is="myMarkdownContent.use({
      h1: (props) => h('h1', { style: { color: 'red' } }, props.children),
    })" />
    ```

    يمكنك استرداد Markdown كسلسلة نصية:

    ```vue
    {{ myMarkdownContent.value }}
    {{ String(myMarkdownContent) }}
    {{ myMarkdownContent.toString() }}
    ```

    ويمكنك الوصول إلى بيانات markdown الوصفية الخاصة بك على النحو التالي:

    ```vue
    <component :is="myMarkdownContent.metadata" />
    <component :is="myMarkdownContent.metadata.title" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    يعرض Svelte Markdown كسلسلة HTML افتراضيًا. استخدم `{@html}` لعرضه.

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

    > إذا لم يكن `MarkdownProvider` موجودًا ، فسيقوم Intlayer بعرض markdown باستخدام المترجم الافتراضي.

    يمكنك أيضًا توفير تجاوزات محلية لعقد معينة باستخدام طريقة `.use()`:

    ```svelte
    {@html $content.myMarkdownContent.use({ ... })}
    ```

    يمكنك استرداد Markdown كسلسلة نصية:

    ```svelte
    {$content.myMarkdownContent.value}
    {String($content.myMarkdownContent)}
    {$content.myMarkdownContent.toString()}
    ```

    ويمكنك الوصول إلى بيانات markdown الوصفية الخاصة بك على النحو التالي:

    ```svelte
    {$content.myMarkdownContent.metadata}
    {$content.myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    يدعم Preact عقد Markdown مباشرة في JSX.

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
          MyButton: (props) => <button {...props} />, // مكون MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > إذا لم يكن `MarkdownProvider` موجودًا ، فسيقوم Intlayer بعرض markdown باستخدام المحلل اللغوي الافتراضي من Markdown إلى JSX.

    يمكنك أيضًا توفير تجاوزات محلية لعقد معينة باستخدام طريقة `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    يمكنك استرداد Markdown كسلسلة نصية:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    ويمكنك الوصول إلى بيانات markdown الوصفية الخاصة بك على النحو التالي:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    يدعم Solid عقد Markdown مباشرة في JSX.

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
          MyButton: (props) => <button {...props} />, // مكون MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > إذا لم يكن `MarkdownProvider` موجودًا ، فسيقوم Intlayer بعرض markdown باستخدام المحلل اللغوي الافتراضي من Markdown إلى JSX.

    يمكنك أيضًا توفير تجاوزات محلية لعقد معينة باستخدام طريقة `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
    })}
    ```

    يمكنك استرداد Markdown كسلسلة نصية:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    ويمكنك الوصول إلى بيانات markdown الوصفية الخاصة بك على النحو التالي:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    يعرض Angular محتوى Markdown عبر `[innerHTML]` و`useTrustedHTML()`، الذي يحتفظ بوسومك المخصصة ويعرضها بمكوناتك. راجع [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/useTrustedHTML.md).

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

    > إذا لم يتم تكوين مزود IntlayerMarkdown ، فسيقوم Intlayer بالعرض باستخدام المترجم الافتراضي.

    يمكنك أيضًا توفير تجاوزات محلية لعقد معينة باستخدام طريقة `.use()`:

    ```typescript
    content().myMarkdownContent.use({
      h1: { class: "text-3xl font-bold" },
    })
    ```

    يمكنك استرداد Markdown كسلسلة نصية:

    ```typescript
    content().myMarkdownContent.value
    String(content().myMarkdownContent)
    content().myMarkdownContent.toString()
    ```

    ويمكنك الوصول إلى بيانات markdown الوصفية الخاصة بك على النحو التالي:

    ```typescript
    content().myMarkdownContent.metadata
    content().myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    في Remix 3، يتم عرض عقد Markdown على الخادم في سلسلة HTML. قم بحقنها باستخدام خاصية `innerHTML` في Remix JSX، أو باستخدام `html.raw` في عرض `html-template`.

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

    > يقوم Remix بتهريب القيم المدرجة افتراضيًا. `innerHTML` و `html.raw` هما خيارا إلغاء الاشتراك، وهو ما تحتاجه سلسلة Markdown المعروضة.

    يمكنك أيضًا توفير تجاوزات محلية لعلامات معينة باستخدام طريقة `.use()`. التجاوزات هي دوال تُرجع سلسلة HTML:

    ```tsx
    <div
      innerHTML={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` هي سلسلة HTML المعروضة، بينما `String()` / `.toString()` تعيد مصدر Markdown الخام:

    ```tsx
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    ويمكنك الوصول إلى بيانات تعريف markdown الخاصة بك مثل:

    ```tsx
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    في Astro، يتم عرض عقد Markdown في سلسلة HTML. قم بحقنها باستخدام توجيه `set:html` في القالب، أو باستخدام `innerHTML` في `<script>` من جانب العميل.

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

    > يقوم Astro بتهريب `{التعبيرات}` افتراضيًا. `set:html` هو خيار إلغاء الاشتراك، وهو ما تحتاجه سلسلة Markdown المعروضة.

    يمكنك أيضًا توفير تجاوزات محلية لعلامات معينة باستخدام طريقة `.use()`. التجاوزات هي دوال تُرجع سلسلة HTML:

    ```astro
    <div
      set:html={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` هي سلسلة HTML المعروضة، بينما `String()` / `.toString()` تعيد مصدر Markdown الخام:

    ```astro
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    ويمكنك الوصول إلى بيانات تعريف markdown الخاصة بك مثل:

    ```astro
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
</Tabs>

### 2. الأدوات المساعدة (سلاسل Markdown فقط)

هذه الأدوات تعرض **فقط سلاسل Markdown الخام** وهي مستقلة عن `useIntlayer`. استخدمها عندما تحتاج إلى عرض Markdown من مصادر أخرى غير قواميسك.

<Tabs group="framework">
  <Tab label="React" value="react">

    #### مكون `<MarkdownRenderer />`

    يعرض سلسلة Markdown مع خيارات محددة.

    ```tsx
    import { MarkdownRenderer } from "react-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# عنواني"}
    </MarkdownRenderer>
    ```

    #### خطاف `useMarkdownRenderer()`

    احصل على وظيفة عارض مكونة مسبقًا.

    ```tsx
    import { useMarkdownRenderer } from "react-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# عنواني");
    ```

    #### أداة `renderMarkdown()`
    أداة مستقلة للعرض خارج المكونات.

    ```tsx
    import { renderMarkdown } from "react-intlayer/markdown";

    const jsx = renderMarkdown("# عنواني", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    #### مكون `<MarkdownRenderer />`

    يعرض سلسلة Markdown مع خيارات محددة.

    ```tsx
    import { MarkdownRenderer } from "next-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# عنواني"}
    </MarkdownRenderer>
    ```

    #### خطاف `useMarkdownRenderer()`

    احصل على وظيفة عارض مكونة مسبقًا.

    ```tsx
    import { useMarkdownRenderer } from "next-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# عنواني");
    ```

    #### أداة `renderMarkdown()`
    أداة مستقلة للعرض خارج المكونات.

    ```tsx
    import { renderMarkdown } from "next-intlayer/markdown";

    const jsx = renderMarkdown("# عنواني", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### مكون `<MarkdownRenderer />`

    ```vue
    <script setup>
    import { MarkdownRenderer } from "vue-intlayer/markdown";
    </script>

    <template>
      <MarkdownRenderer :forceBlock="true" content="# عنواني" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### مكون `<MarkdownRenderer />`

    ```svelte
    <script lang="ts">
    import { MarkdownRenderer } from "svelte-intlayer/markdown";
    </script>

    <MarkdownRenderer forceBlock={true} value="# عنواني" />
    ```

    #### خطاف `useMarkdownRenderer()`

    ```svelte
    <script lang="ts">
    import { useMarkdownRenderer } from "svelte-intlayer/markdown";
    const render = useMarkdownRenderer();
    </script>

    {@html render("# عنواني")}
    ```

    #### أداة `renderMarkdown()`

    ```svelte
    <script lang="ts">
    import { renderMarkdown } from "svelte-intlayer/markdown";
    </script>

    {@html renderMarkdown("# عنواني")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    #### مكون `<MarkdownRenderer />`

    ```tsx
    import { MarkdownRenderer } from "preact-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# عنواني"}
    </MarkdownRenderer>
    ```

    #### خطاف `useMarkdownRenderer()`

    ```tsx
    import { useMarkdownRenderer } from "preact-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# عنواني")}</div>;
    ```

    #### أداة `renderMarkdown()`

    ```tsx
    import { renderMarkdown } from "preact-intlayer/markdown";

    return <div>{renderMarkdown("# عنواني")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    #### مكون `<MarkdownRenderer />`

    ```tsx
    import { MarkdownRenderer } from "solid-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# عنواني"}
    </MarkdownRenderer>
    ```

    #### خطاف `useMarkdownRenderer()`

    ```tsx
    import { useMarkdownRenderer } from "solid-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# عنواني")}</div>;
    ```

    #### أداة `renderMarkdown()`

    ```tsx
    import { renderMarkdown } from "solid-intlayer/markdown";

    return <div>{renderMarkdown("# عنواني")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### خدمة `IntlayerMarkdownService`
    تعرض سلسلة Markdown باستخدام الخدمة.

    ```typescript
    import { IntlayerMarkdownService } from "angular-intlayer/markdown";

    export class MyComponent {
      constructor(private markdownService: IntlayerMarkdownService) {}

      renderMarkdown(markdown: string) {
        return this.markdownService.renderMarkdown(markdown);
      }
    }
    ```

    > تحتاج الخدمة إلى `createIntlayerMarkdownProvider()` ضمن `providers`. بدونها تُعاد السلسلة النصية كما هي، ويُعرض AST كسلسلة فارغة.

  </Tab>
  <Tab label="Remix" value="remix">
    #### Hook `useMarkdownRenderer()`

    احصل على دالة عرض مهيأة مسبقًا بواسطة `installIntlayerMarkdown()`. تُرجع سلسلة HTML.

    ```tsx
    import { useMarkdownRenderer } from "remix-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });

    return <div innerHTML={renderMarkdown("# My Title")} />;
    ```

    #### أداة `renderMarkdown()`

    أداة قائمة بذاتها تتجاهل التكوين العام.

    ```tsx
    import { renderMarkdown } from "remix-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### Hook `useMarkdownRenderer()`

    احصل على دالة عرض مهيأة مسبقًا بواسطة `installIntlayerMarkdown()`. تُرجع سلسلة HTML.

    ```astro
    ---
    import { useMarkdownRenderer } from "astro-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });
    ---

    <div set:html={renderMarkdown("# My Title")} />
    ```

    #### أداة `renderMarkdown()`

    أداة قائمة بذاتها تتجاهل التكوين العام.

    ```astro
    ---
    import { renderMarkdown } from "astro-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## التكوين العالمي باستخدام `MarkdownProvider`

يضبط `MarkdownProvider` (أو ما يعادله في إطار العمل) إعدادات العرض الافتراضية للتطبيق كله، لكل من `useIntlayer` والأدوات المساعدة. ويتجاوزها `.use()` لكل عقدة.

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


    > MDX مدعوم، يتم حل أي اسم مكون يستخدم داخل Markdown الخاص بك (على سبيل المثال `<MyCustomJSXComponent />`) مقابل خريطة `components`.

    يمكنك أيضًا استخدام عارض markdown الخاص بك:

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

    > استورد عارض Markdown ديناميكيًا لتقليل حجم الحزمة.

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


    > MDX مدعوم، يتم حل أي اسم مكون يستخدم داخل Markdown الخاص بك (على سبيل المثال `<MyCustomJSXComponent />`) مقابل خريطة `components`.

    يمكنك أيضًا استخدام عارض markdown الخاص بك:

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

    > استورد عارض Markdown ديناميكيًا لتقليل حجم الحزمة.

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


    > MDX مدعوم، يتم حل أي اسم مكون يستخدم داخل Markdown الخاص بك (على سبيل المثال `<MyCustomJSXComponent />`) مقابل خريطة `components`.

    يمكنك أيضًا استخدام عارض markdown الخاص بك:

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

    > استورد عارض Markdown ديناميكيًا لتقليل حجم الحزمة.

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


    > MDX مدعوم، يتم حل أي اسم مكون يستخدم داخل Markdown الخاص بك (على سبيل المثال `<MyCustomJSXComponent />`) مقابل خريطة `components`.

    يمكنك أيضًا استخدام عارض markdown الخاص بك:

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

    > استورد عارض Markdown ديناميكيًا لتقليل حجم الحزمة.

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


    > MDX مدعوم، يتم حل أي اسم مكون يستخدم داخل Markdown الخاص بك (على سبيل المثال `<MyCustomJSXComponent />`) مقابل خريطة `components`.

    يمكنك أيضًا استخدام عارض markdown الخاص بك:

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

    > استورد عارض Markdown ديناميكيًا لتقليل حجم الحزمة.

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


    > MDX مدعوم، يتم حل أي اسم مكون يستخدم داخل Markdown الخاص بك (على سبيل المثال `<MyCustomJSXComponent />`) مقابل خريطة `components`.

    يمكنك أيضًا استخدام عارض markdown الخاص بك:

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

    > استورد عارض Markdown ديناميكيًا لتقليل حجم الحزمة.

  </Tab>
  <Tab label="Angular" value="angular">

    سجّل مكونات وسوم Markdown الخاصة بك، القياسية أو المخصصة، باستخدام `provideIntlayerMarkdownComponents`. يعيد كل مكون HTML، وتُستخدم لعرض العقد التي تمررها إلى `useTrustedHTML()`.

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

    > MDX مدعوم، أي اسم مكون يُستخدم داخل Markdown (مثل `<MyCustomComponent />`) يتم حله باستخدام هذه المكونات. راجع [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/angular-intlayer/useTrustedHTML.md).

    يمكنك أيضًا استخدام markdown renderer الخاص بك، وهو دالة تعيد HTML:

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

    لا يحتوي Remix على شجرة مكونات للاحتفاظ بمزود، لذلك يتم تثبيت التكوين مرة واحدة، كعنصر فريد (singleton)، عند بدء تشغيل الخادم. يقوم بتكوين أداة العرض التي تُرجعها `useMarkdownRenderer()`. يتم عرض عقد `md` التي تُرجعها `useIntlayer` باستخدام المترجم الافتراضي؛ قم بتجاوز علاماتها لكل عقدة باستخدام `.use()`.

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });
    ```

    يمكنك أيضًا استخدام أداة عرض markdown الخاصة بك:

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > استخدم `installIntlayerMarkdownDynamic(async () => …)` لتحميل أداة العرض بشكل متكاسل؛ يتم تشغيل أداة التحميل عند الاستدعاء الأول فقط.

  </Tab>
  <Tab label="Astro" value="astro">

    لا يحتوي Astro على شجرة مكونات للاحتفاظ بمزود، لذلك يتم تثبيت التكوين مرة واحدة، كعنصر فريد (singleton)، في البرمجيات الوسيطة (الخادم) وفي `<script>` من جانب العميل (المتصفح). يقوم بتكوين أداة العرض التي تُرجعها `useMarkdownRenderer()`. يتم عرض عقد `md` التي تُرجعها `useIntlayer` باستخدام المترجم الافتراضي؛ قم بتجاوز علاماتها لكل عقدة باستخدام `.use()`.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";
    import { defineMiddleware } from "astro:middleware";

    // يتم التشغيل مرة واحدة عند بدء تشغيل الخادم؛ يتم تسجيل برمجية Intlayer الوسيطة نفسها
    // بواسطة التكامل قبل هذا الملف.
    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    يمكنك أيضًا استخدام أداة عرض markdown الخاصة بك:

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > استخدم `installIntlayerMarkdownDynamic(async () => …)` لتحميل أداة العرض بشكل متكاسل؛ يتم تشغيل أداة التحميل عند الاستدعاء الأول فقط.

  </Tab>
</Tabs>

## التعليق (Suspense)

يُحمَّل عارض Markdown ديناميكيًا: حجم جزء المحلل نحو 55 كيلوبايت، وتحميله بشكل متزامن يؤخر العرض الأول ويضعف First Contentful Paint (FCP).

يستخدم Intlayer واجهة Suspense في React: يجلب المحلل في الخلفية ويرمي Promise أثناء التنزيل.

غلّف المكونات التي تعرض Markdown الخاص بـ Intlayer بحدود `<Suspense>`. يظهر المحتوى الاحتياطي أثناء تنزيل الجزء، ويُعرض باقي DOM فورًا.

تحذير: بدون حدود `<Suspense>` يتوقف React على مستوى الجذر، فيحجب شجرة المكونات كلها حتى يُحمَّل جزء الـ 55 كيلوبايت.

<Tabs>
  <Tab label="Next.js" value="nextjs">

في Next.js App Router، يمكنك استخدام إما React `Suspense` لمكونات العميل أو ملف `loading.tsx` لمكونات الخادم.

**مكون العميل:**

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

**مكون الخادم مع `loading.tsx`:**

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

يحتوي Vue على مكون `<Suspense>` مضمن. قم بتغليف المكون الذي يعرض محتوى Markdown في حدود `<Suspense>`.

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

لا يحتوي Svelte على واجهة برمجة تطبيقات Suspense مماثلة. استخدم كتلة `{#await}` للتعامل مع العرض غير المتزامن لمحتوى Markdown.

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

يدعم Preact واجهة برمجة تطبيقات Suspense الخاصة بـ React عبر `preact/compat`.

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

يحتوي Solid على مكون `<Suspense>` الخاص به من `solid-js`.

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

لا يحتوي Angular على واجهة برمجة تطبيقات Suspense. استخدم طرق العرض المؤجلة (`@defer`) للتعامل مع محتوى Markdown المحمل ببطء (يتطلب Angular 17+).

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

## العرض من جانب الخادم (SSR) والترطيب (Hydration)

على عكس محللات مثل remark / rehype، لا يعتمد Intlayer Markdown على أي مكتبات، ويعمل على العميل والخادم.

كما يحسّن التحليل لأطر العرض من جانب الخادم (SSR) (مثل Next.js App Router وReact Router وNuxt وSvelteKit وغيرها).

بدلًا من إرسال Markdown الخام إلى العميل وتحليله في المتصفح، وهو ما يكلف الأداء، حلّله مسبقًا على الخادم إلى شجرة بناء جملة مجردة (AST).

تُرجع `parseMarkdown`، من حزمة Intlayer الخاصة بإطار عملك، كائن AST قابلًا للتسلسل (`ParsedMarkdown`) تمرره إلى الواجهة الأمامية. وتقبله جميع أدوات العرض (`<MarkdownRenderer>` و`useMarkdownRenderer` وغيرها).

### مثال في بنية خادم/عميل

<Tabs group="framework">
  <Tab label="React Router" value="react">

    ```tsx fileName="server.ts"
    import { parseMarkdown } from "react-intlayer/markdown";

    // 1. على الخادم: تحليل markdown إلى AST قابل للتسلسل
    export const loader = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // إرجاع AST كـ JSON إلى العميل
      return Response.json({ content: ast });
    };
    ```

    ```tsx fileName="client.tsx"
    import { useLoaderData } from "react-router";
    import { MarkdownRenderer } from "react-intlayer/markdown";

    // 2. على العميل: عرض AST مباشرة دون إعادة تحليل
    export default function Page() {
      const { content } = useLoaderData();

      // يقبل العارض إما سلسلة خام أو AST الذي تم تحليله
      return <MarkdownRenderer>{content}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="app/page.tsx"
    import { parseMarkdown } from "next-intlayer/markdown";
    import { MarkdownRenderer } from "next-intlayer/markdown";

    export default async function Page() {
      // 1. تحليل markdown إلى AST قابل للتسلسل على الخادم
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 2. عرض AST مباشرة
      // في مكون الخادم (Server Component)، يعمل هذا بسلاسة ويمرر AST
    // مباشرة إلى مكونات العميل الأساسية إذا لزم الأمر.
      return <MarkdownRenderer>{ast}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Vue / Nuxt" value="vue">

    ```vue fileName="pages/index.vue"
    <script setup lang="ts">
    import { parseMarkdown } from "vue-intlayer/markdown";
    import { MarkdownRenderer } from "vue-intlayer/markdown";

    // 1. جلب وتحليل markdown إلى AST على الخادم
    const { data: ast } = await useAsyncData('markdown', () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      return parseMarkdown(markdownString);
    });
    </script>

    <template>
      <!-- 2. على العميل: عرض AST مباشرة دون إعادة تحليل -->
      <MarkdownRenderer :content="ast" />
    </template>
    ```

  </Tab>
  <Tab label="SvelteKit" value="svelte">

    ```typescript fileName="+page.server.ts"
    import { parseMarkdown } from "svelte-intlayer/markdown";

    // 1. على الخادم: تحليل markdown إلى AST قابل للتسلسل
    export const load = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // إرجاع AST إلى العميل
      return { content: ast };
    };
    ```

    ```svelte fileName="+page.svelte"
    <script lang="ts">
      import { MarkdownRenderer } from "svelte-intlayer/markdown";
      export let data;
    </script>

    <!-- 2. على العميل: عرض AST مباشرة دون إعادة تحليل -->
    <MarkdownRenderer value={data.content} />
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    يعمل Angular SSR عادةً على حل البيانات على الخادم أثناء التحميل الأولي وترطيبها على العميل. يمكنك استخدام أدوات الحل (resolvers) لتمرير AST.

    ```typescript fileName="app.resolver.ts"
    import { Injectable } from "@angular/core";
    import { Resolve } from "@angular/router";
    import { parseMarkdown, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Injectable({ providedIn: "root" })
    export class MarkdownResolver implements Resolve<ParsedMarkdown> {
      resolve(): ParsedMarkdown {
        const markdownString = "## My title \n\nLorem Ipsum";
        // 1. على الخادم: تحليل markdown إلى AST قابل للتسلسل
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
        // 2. على العميل: عرض AST مباشرة دون إعادة تحليل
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

    يقوم Remix 3 بالعرض على الخادم وبث HTML، لذلك لا يلزم عبور أي AST إلى العميل. قم بالتحليل مرة واحدة، واعرض AST أينما تم بناء الصفحة:

    ```tsx fileName="src/views/article.tsx"
    import { parseMarkdown, renderMarkdown } from "remix-intlayer/markdown";

    // 1. تحليل markdown إلى AST قابل للتسلسل (على سبيل المثال مرة واحدة عند تحميل الوحدة)
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");

    export const ArticlePage = () => () => (
      // 2. عرض AST: يقبل العارض سلسلة خام أو AST الذي تم تحليله
      <article innerHTML={renderMarkdown(ast)} />
    );
    ```

  </Tab>
  <Tab label="Astro" value="astro">

    يتم عرض صفحات Astro على الخادم، لذلك لا يلزم عبور أي AST إلى العميل. قم بتحليل Markdown في frontmatter واعرضه باستخدام `set:html`:

    ```astro fileName="src/pages/article.astro"
    ---
    import { parseMarkdown, renderMarkdown } from "astro-intlayer/markdown";

    // 1. تحليل markdown إلى AST قابل للتسلسل
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");
    ---

    <!-- 2. عرض AST: يقبل العارض سلسلة خام أو AST الذي تم تحليله -->
    <article set:html={renderMarkdown(ast)} />
    ```

  </Tab>
</Tabs>

وهكذا يجري التحليل بالكامل على الخادم، مما يقلل وقت التنفيذ على العميل ويسرّع الترطيب.

## مرجع الخيارات

يمكن تمرير هذه الخيارات إلى `MarkdownProvider` و `MarkdownRenderer` و `useMarkdownRenderer` و `renderMarkdown`.

| الخيار                | النوع       | القيمة الافتراضية | الوصف                                                                                                                   |
| :-------------------- | :---------- | :--------------- | :---------------------------------------------------------------------------------------------------------------------- |
| `forceBlock`          | `boolean`   | `false`          | يجبر الإخراج على الالتفاف في عنصر على مستوى الكتلة (مثل `<div>`).                                                         |
| `forceInline`         | `boolean`   | `false`          | يجبر الإخراج على الالتفاف في عنصر مضمن (مثل `<span>`).                                                                    |
| `tagfilter`           | `boolean`   | `false`          | يزيل وسوم HTML الخطيرة مثل `script`, `iframe`, `style`. فعّله للمحتوى الذي لا تتحكم فيه. لا يغني عن أداة تنقية HTML كاملة. |
| `preserveFrontmatter` | `boolean`   | `false`          | إذا كان `true`، فلن يتم إزالة البيانات الأولية (frontmatter) في بداية سلسلة Markdown.                                    |
| `components`          | `Overrides` | `{}`             | خريطة لعلامات HTML إلى مكونات مخصصة (مثل `{ h1: MyHeading }`).                                                           |
| `wrapper`             | `Component` | `null`           | مكون مخصص لتغليف Markdown المعروض.                                                                                      |
| `renderMarkdown`      | `Function`  | `null`           | وظيفة عرض مخصصة لاستبدال مترجم Markdown الافتراضي بالكامل.                                                                |

## الأسئلة الشائعة

<FAQ>

<Question title="هل أحتاج إلى react-markdown أو remark لتصيير Markdown مع Intlayer؟">

لا. يأتي Intlayer بمحلل ومصرّف Markdown خاصين به دون أي اعتماديات. مع `react-intlayer` أو `next-intlayer`، تُصيَّر عقدة `md()` المقروءة عبر `useIntlayer` كـ JSX، وتمر السلاسل الخام عبر `<MarkdownRenderer />` من نقطة الدخول `/markdown`. وإذا كنت تفضل محللًا آخر، فمرّره إلى خيار `renderMarkdown` في `MarkdownProvider` أو ما يعادله في إطار عملك.

</Question>

<Question title="لماذا يظهر Markdown كنص عادي في Intlayer؟">

لم يُصرَّح بالسلسلة على أنها Markdown. غلّفها بـ `md()`، أو انقلها إلى ملف `.content.md`، أو اضبط `contentAutoTransformation: true`، وهو معطل افتراضيًا ويكتشف صيغة Markdown في السلاسل العادية. في Svelte، تتحول العقدة إلى سلسلة HTML، لذا تحتاج أيضًا إلى `{@html}`. في Astro استخدم `set:html`، وفي Angular اربطها بـ `[innerHTML]`.

</Question>

<Question title="كيف أصيّر مكونات مترجمة بأسلوب MDX في React أو Next.js؟">

استخدم وسم المكوّن داخل Markdown، مثل `<MyButton>`، واربط ذلك الاسم في خاصية `components` الخاصة بـ `MarkdownProvider`. تحتفظ كل لغة بجملتها حول الوسم، بينما يبقى المكوّن في كودك. ولعقدة واحدة، مرّر الخريطة نفسها إلى `.use()`، التي لها الأولوية على الـ provider.

</Question>

<Question title="هل من الآمن تصيير Markdown يرسله المستخدمون مع Intlayer؟">

نقّه أولًا. يحذف المصرّف عناوين `javascript:` و`vbscript:` في الروابط والصور، لكنه يقبل HTML الخام وليس أداة تنقية HTML كاملة. هذا مقبول للمحتوى الذي يكتبه فريقك في قاعدة الكود. أما للتعليقات والملفات الشخصية وغيرها من مدخلات المستخدمين، فشغّل أداة تنقية مخصصة قبل تصيير Markdown أو تخزينه.

</Question>

</FAQ>
