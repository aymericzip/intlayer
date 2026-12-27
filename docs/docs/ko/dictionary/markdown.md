---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer의 마크다운 콘텐츠"
description: "md() 또는 .content.md 파일로 번역된 마크다운을 선언하고 어떤 프레임워크에서든 직접 만든 컴포넌트로 렌더링합니다."
keywords:
  - Markdown
  - Internationalization
  - Documentation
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
    changes: "SSR / 하이드레이션을 위한 Markdown AST 사전 파싱 허용"
  - version: 8.10.0
    date: 2026-05-19
    changes: "`.content.md` 파일 지원 추가"
  - version: 8.5.0
    date: 2026-03-24
    changes: "`intlayerMarkdown` 플러그인 객체 추가; `app.use(installIntlayerMarkdown)` 대신 `app.use(intlayerMarkdown)` 사용. 가져오기를 `{{framework}}-intlayer`에서 `{{framework}}-intlayer/markdown`으로 이동"
  - version: 8.0.0
    date: 2026-01-22
    changes: "MarkdownRenderer / useMarkdownRenderer / renderMarkdown 유틸리티 및 forceInline 옵션 추가. Markdown 콘텐츠의 자동 장식, MDX 및 SSR 지원"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 기록 생성"
author: aymericzip
---

# Markdown / 서식 있는 텍스트 콘텐츠

Intlayer는 블로그, 기사 같은 콘텐츠를 위해 Markdown으로 작성한 서식 있는 텍스트를 지원합니다.

## Markdown 콘텐츠 선언

Markdown은 `md` 함수, `.content.md` 파일, 또는 `contentAutoTransformation`을 켠 경우 Markdown 구문이 담긴 일반 문자열로 선언합니다.

<Tabs>
  <Tab label=".content.md" value=".content.md">

    버전 `8.10.0`부터 `.content.md` 파일에서 직접 Markdown 콘텐츠를 선언할 수 있습니다. Intlayer가 Markdown 콘텐츠를 자동으로 감지하고 구문 분석합니다.

    ```md fileName="markdown-file.en.content.md"
    ---
    key: my-markdown-content
    description: 내 콘텐츠
    locale: en
    ---

    # 내 콘텐츠

    여기에 마크다운 콘텐츠 예시가 있습니다.
    ```

    선택 사항인 `locale` 프런트매터 필드는 콘텐츠의 로캘을 지정합니다. 생략하면 기본 로캘이 되며, 기본 로캘은 번역이 없는 로캘의 대체 로캘이기도 합니다.

    파일 구조 예시:

    ```text
    content
    ├── markdown-file.en.content.md
    ├── markdown-file.fr.content.md
    └── markdown-file.es.content.md
    ```

    [사전 정의](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)에 정의된 속성을 프런트매터에 추가할 수 있습니다.

  </Tab>
  <Tab label="수동 래핑" value="manual-wrapping">
    `md` 함수를 사용하여 Markdown 콘텐츠를 명시적으로 선언하세요. 이는 명백한 구문이 포함되어 있지 않더라도 문자열이 Markdown으로 처리되도록 하려는 경우에 유용합니다.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, type Dictionary } from "intlayer";

    const markdownDictionary = {
      key: "app",
      content: {
        myMarkdownContent: md("## 내 제목 \n\nLorem Ipsum"),
      },
    } satisfies Dictionary;

    export default markdownDictionary;
    ```

  </Tab>

  <Tab label="외부 파일" value="external-files">
    `file` 함수를 사용하여 `.md` 파일을 직접 가져옵니다.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: md(file("./myMarkdown.en.md")),
          ko: md(file("./myMarkdown.ko.md")),
        }),
      },
    };
    ```

  </Tab>

  <Tab label="자동 감지" value="automatic-detection">
    문자열에 일반적인 Markdown 표시기(예: 제목, 목록, 링크 등)가 포함된 경우 Intlayer가 자동으로 이를 변환합니다.

    ```typescript fileName="markdownDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // Markdown 콘텐츠의 자동 감지 활성화 - intlayer.config.ts에서 전역으로 설정할 수 있습니다
      content: {
        myMarkdownContent: "## 내 제목 \n\nLorem Ipsum",
      },
    };
    ```

  </Tab>

</Tabs>

## Markdown 렌더링

Intlayer는 Markdown을 렌더링하는 두 가지 독립적인 방법을 제공합니다:

1. **`useIntlayer`를 통한 방식**
   Intlayer는 프레임워크의 네이티브 출력(JSX, VNode, HTML 문자열)으로 `md` 노드를 자동으로 변환합니다.
   - 프런트매터는 분석되어 `.metadata`로 노출됩니다. 렌더링은 두 가지 수준에서 재정의할 수 있습니다. `MarkdownProvider`(또는 프레임워크 동등 기능)를 통한 전역 설정과 `.use()`를 통한 노드별 로컬 설정입니다. 두 가지를 결합할 수 있으며, `.use()`가 `MarkdownProvider`보다 우선하고, `MarkdownProvider`가 기본값보다 우선합니다.

2. **도우미 유틸리티**: `<MarkdownRenderer />`, `useMarkdownRenderer()`, 및 `renderMarkdown()`은 **순수 Markdown 문자열만** 허용하는 독립 실행형 도구입니다. 이들은 `useIntlayer`와 독립적이며 반환되는 장식된 노드와 작동하지 않습니다.

Markdown 렌더링은 **MDX**를 지원합니다. Markdown 내에서 이름으로 직접 JSX/프레임워크 컴포넌트를 사용할 수 있습니다.

### 1. 자동 렌더링 (`useIntlayer`를 통한 방식)

<Tabs group="framework">
  <Tab label="React" value="react">
    Markdown 노드는 JSX로 직접 렌더링할 수 있습니다.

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
          MyButton: (props) => <button {...props} />, // MDX 컴포넌트
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider`가 없는 경우 Intlayer는 기본 Markdown to JSX 파서를 사용하여 마크다운을 렌더링합니다.

    `.use()` 메서드를 사용하여 특정 노드에 대한 로컬 재정의를 제공할 수도 있습니다:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    문자열로 Markdown을 가져올 수 있습니다:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    그리고 다음과 같이 마크다운 메타데이터에 접근할 수 있습니다:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">
    Markdown 노드는 JSX로 직접 렌더링할 수 있습니다.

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
          MyButton: (props) => <button {...props} />, // MDX 컴포넌트
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider`가 없는 경우 Intlayer는 기본 Markdown to JSX 파서를 사용하여 마크다운을 렌더링합니다.

    `.use()` 메서드를 사용하여 특정 노드에 대한 로컬 재정의를 제공할 수도 있습니다:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    문자열로 Markdown을 가져올 수 있습니다:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    그리고 다음과 같이 마크다운 메타데이터에 접근할 수 있습니다:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    Vue에서 Markdown 콘텐츠는 내장 `component`를 사용하거나 노드로서 직접 렌더링될 수 있습니다.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myMarkdownContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myMarkdownContent" />
    </template>
    ```

    `intlayerMarkdown` 플러그인을 통해 전역으로 구성합니다(MDX 사용자 지정 컴포넌트 지원):

    ```ts fileName="main.ts"
    import { h } from "vue";
    import { intlayerMarkdown } from "vue-intlayer/markdown";

    app.use(intlayerMarkdown, {
      components: {
        h1: (props) => h('h1', { style: { color: 'green' } }, props.children),
        MyButton: (props) => h('button', props), // MDX 컴포넌트
      },
    });
    ```

    > `intlayerMarkdown` 플러그인이 설치되지 않은 경우 Intlayer는 기본 컴파일러를 사용하여 렌더링합니다.

    `.use()` 메서드를 사용하여 특정 노드에 대한 로컬 재정의를 제공할 수도 있습니다:

    ```vue
    <component :is="myMarkdownContent.use({
      h1: (props) => h('h1', { style: { color: 'red' } }, props.children),
    })" />
    ```

    문자열로 Markdown을 가져올 수 있습니다:

    ```vue
    {{ myMarkdownContent.value }}
    {{ String(myMarkdownContent) }}
    {{ myMarkdownContent.toString() }}
    ```

    그리고 다음과 같이 마크다운 메타데이터에 접근할 수 있습니다:

    ```vue
    <component :is="myMarkdownContent.metadata" />
    <component :is="myMarkdownContent.metadata.title" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    Svelte는 기본적으로 Markdown을 HTML 문자열로 렌더링합니다. 이를 렌더링하려면 `{@html}`을 사용하세요.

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

    > `MarkdownProvider`가 없는 경우 Intlayer는 기본 컴파일러를 사용하여 마크다운을 렌더링합니다.

    `.use()` 메서드를 사용하여 특정 노드에 대한 로컬 재정의를 제공할 수도 있습니다:

    ```svelte
    {@html $content.myMarkdownContent.use({ ... })}
    ```

    문자열로 Markdown을 가져올 수 있습니다:

    ```svelte
    {$content.myMarkdownContent.value}
    {String($content.myMarkdownContent)}
    {$content.myMarkdownContent.toString()}
    ```

    그리고 다음과 같이 마크다운 메타데이터에 접근할 수 있습니다:

    ```svelte
    {$content.myMarkdownContent.metadata}
    {$content.myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact는 JSX에서 Markdown 노드를 직접 지원합니다.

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
          MyButton: (props) => <button {...props} />, // MDX 컴포넌트
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider`가 없는 경우 Intlayer는 기본 Markdown to JSX 파서를 사용하여 마크다운을 렌더링합니다.

    `.use()` 메서드를 사용하여 특정 노드에 대한 로컬 재정의를 제공할 수도 있습니다:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    문자열로 Markdown을 가져올 수 있습니다:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    그리고 다음과 같이 마크다운 메타데이터에 접근할 수 있습니다:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid는 JSX에서 Markdown 노드를 직접 지원합니다.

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
          MyButton: (props) => <button {...props} />, // MDX 컴포넌트
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > `MarkdownProvider`가 없는 경우 Intlayer는 기본 Markdown to JSX 파서를 사용하여 마크다운을 렌더링합니다.

    `.use()` 메서드를 사용하여 특정 노드에 대한 로컬 재정의를 제공할 수도 있습니다:

    ```tsx
    {myMarkdownContent.use({
      h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
    })}
    ```

    문자열로 Markdown을 가져올 수 있습니다:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    그리고 다음과 같이 마크다운 메타데이터에 접근할 수 있습니다:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular는 `[innerHTML]`과 `useTrustedHTML()`로 Markdown 콘텐츠를 렌더링합니다. 커스텀 태그는 유지되고 직접 만든 컴포넌트로 렌더링됩니다. [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/angular-intlayer/useTrustedHTML.md)을 참고하세요.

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

    > IntlayerMarkdown 공급자가 구성되지 않은 경우 Intlayer는 기본 컴파일러를 사용하여 렌더링합니다.

    `.use()` 메서드를 사용하여 특정 노드에 대한 로컬 재정의를 제공할 수도 있습니다:

    ```typescript
    content().myMarkdownContent.use({
      h1: { class: "text-3xl font-bold" },
    })
    ```

    문자열로 Markdown을 가져올 수 있습니다:

    ```typescript
    content().myMarkdownContent.value
    String(content().myMarkdownContent)
    content().myMarkdownContent.toString()
    ```

    그리고 다음과 같이 마크다운 메타데이터에 접근할 수 있습니다:

    ```typescript
    content().myMarkdownContent.metadata
    content().myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    Remix 3에서 마크다운 노드는 서버에서 HTML 문자열로 렌더링됩니다. Remix JSX의 `innerHTML` prop 또는 `html-template` 뷰의 `html.raw`를 사용하여 삽입하세요.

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

    > Remix는 기본적으로 보간된 값을 이스케이프합니다. `innerHTML`과 `html.raw`는 렌더링된 마크다운 문자열에 필요한 두 가지 이스케이프 제외 방법입니다.

    `.use()` 메서드를 사용하여 특정 태그에 대한 로컬 재정의를 제공할 수도 있습니다. 재정의는 HTML 문자열을 반환하는 함수입니다:

    ```tsx
    <div
      innerHTML={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value`는 렌더링된 HTML 문자열이며, `String()` / `.toString()`은 원시 Markdown 소스를 반환합니다:

    ```tsx
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    그리고 다음과 같이 마크다운 메타데이터에 액세스할 수 있습니다:

    ```tsx
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    Astro에서 마크다운 노드는 HTML 문자열로 렌더링됩니다. 템플릿의 `set:html` 디렉티브 또는 클라이언트 `<script>`의 `innerHTML`을 사용하여 삽입하세요.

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

    > Astro는 기본적으로 `{표현식}`을 이스케이프합니다. `set:html`은 렌더링된 마크다운 문자열에 필요한 이스케이프 제외 방법입니다.

    `.use()` 메서드를 사용하여 특정 태그에 대한 로컬 재정의를 제공할 수도 있습니다. 재정의는 HTML 문자열을 반환하는 함수입니다:

    ```astro
    <div
      set:html={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value`는 렌더링된 HTML 문자열이며, `String()` / `.toString()`은 원시 Markdown 소스를 반환합니다:

    ```astro
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    그리고 다음과 같이 마크다운 메타데이터에 액세스할 수 있습니다:

    ```astro
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
</Tabs>

### 2. 도우미 유틸리티 (Markdown 문자열 전용)

이러한 유틸리티는 **순수 Markdown 문자열만** 렌더링하며 `useIntlayer`와 독립적입니다. 사전 외의 출처에서 Markdown을 렌더링해야 할 때 사용하세요.

<Tabs group="framework">
  <Tab label="React" value="react">

    #### `<MarkdownRenderer />` 컴포넌트

    특정 옵션으로 Markdown 문자열을 렌더링합니다.

    ```tsx
    import { MarkdownRenderer } from "react-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 내 제목"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` 훅

    사전 구성된 렌더러 함수를 가져옵니다.

    ```tsx
    import { useMarkdownRenderer } from "react-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# 내 제목");
    ```

    #### `renderMarkdown()` 유틸리티
    컴포넌트 외부 렌더링용 독립 실행형 유틸리티.

    ```tsx
    import { renderMarkdown } from "react-intlayer/markdown";

    const jsx = renderMarkdown("# 내 제목", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    #### `<MarkdownRenderer />` 컴포넌트

    특정 옵션으로 Markdown 문자열을 렌더링합니다.

    ```tsx
    import { MarkdownRenderer } from "next-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 내 제목"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` 훅

    사전 구성된 렌더러 함수를 가져옵니다.

    ```tsx
    import { useMarkdownRenderer } from "next-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# 내 제목");
    ```

    #### `renderMarkdown()` 유틸리티
    컴포넌트 외부 렌더링용 독립 실행형 유틸리티.

    ```tsx
    import { renderMarkdown } from "next-intlayer/markdown";

    const jsx = renderMarkdown("# 내 제목", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### `<MarkdownRenderer />` 컴포넌트

    ```vue
    <script setup>
    import { MarkdownRenderer } from "vue-intlayer/markdown";
    </script>

    <template>
      <MarkdownRenderer :forceBlock="true" content="# 내 제목" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### `<MarkdownRenderer />` 컴포넌트

    ```svelte
    <script lang="ts">
    import { MarkdownRenderer } from "svelte-intlayer/markdown";
    </script>

    <MarkdownRenderer forceBlock={true} value="# 내 제목" />
    ```

    #### `useMarkdownRenderer()` 훅

    ```svelte
    <script lang="ts">
    import { useMarkdownRenderer } from "svelte-intlayer/markdown";
    const render = useMarkdownRenderer();
    </script>

    {@html render("# 내 제목")}
    ```

    #### `renderMarkdown()` 유틸리티

    ```svelte
    <script lang="ts">
    import { renderMarkdown } from "svelte-intlayer/markdown";
    </script>

    {@html renderMarkdown("# 내 제목")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    #### `<MarkdownRenderer />` 컴포넌트

    ```tsx
    import { MarkdownRenderer } from "preact-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 내 제목"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` 훅

    ```tsx
    import { useMarkdownRenderer } from "preact-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# 내 제목")}</div>;
    ```

    #### `renderMarkdown()` 유틸리티

    ```tsx
    import { renderMarkdown } from "preact-intlayer/markdown";

    return <div>{renderMarkdown("# 내 제목")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    #### `<MarkdownRenderer />` 컴포넌트

    ```tsx
    import { MarkdownRenderer } from "solid-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 내 제목"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` 훅

    ```tsx
    import { useMarkdownRenderer } from "solid-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# 내 제목")}</div>;
    ```

    #### `renderMarkdown()` 유틸리티

    ```tsx
    import { renderMarkdown } from "solid-intlayer/markdown";

    return <div>{renderMarkdown("# 내 제목")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### `IntlayerMarkdownService` 서비스
    서비스를 사용하여 Markdown 문자열을 렌더링합니다.

    ```typescript
    import { IntlayerMarkdownService } from "angular-intlayer/markdown";

    export class MyComponent {
      constructor(private markdownService: IntlayerMarkdownService) {}

      renderMarkdown(markdown: string) {
        return this.markdownService.renderMarkdown(markdown);
      }
    }
    ```

    > 이 서비스를 사용하려면 `providers`에 `createIntlayerMarkdownProvider()`가 필요합니다. 없으면 문자열은 그대로 반환되고 AST는 빈 문자열이 됩니다.

  </Tab>
  <Tab label="Remix" value="remix">
    #### `useMarkdownRenderer()` 훅

    `installIntlayerMarkdown()`으로 사전 구성된 렌더러 함수를 가져옵니다. HTML 문자열을 반환합니다.

    ```tsx
    import { useMarkdownRenderer } from "remix-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });

    return <div innerHTML={renderMarkdown("# My Title")} />;
    ```

    #### `renderMarkdown()` 유틸리티

    전역 구성을 무시하는 독립형 유틸리티입니다.

    ```tsx
    import { renderMarkdown } from "remix-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### `useMarkdownRenderer()` 훅

    `installIntlayerMarkdown()`으로 사전 구성된 렌더러 함수를 가져옵니다. HTML 문자열을 반환합니다.

    ```astro
    ---
    import { useMarkdownRenderer } from "astro-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });
    ---

    <div set:html={renderMarkdown("# My Title")} />
    ```

    #### `renderMarkdown()` 유틸리티

    전역 구성을 무시하는 독립형 유틸리티입니다.

    ```astro
    ---
    import { renderMarkdown } from "astro-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## `MarkdownProvider`를 통한 전역 구성

`MarkdownProvider`(또는 해당 프레임워크 기능)는 `useIntlayer`와 도우미 유틸리티 모두에 대해 애플리케이션 전체의 렌더링 기본값을 설정합니다. `.use()`는 노드별로 이를 덮어씁니다.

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


    > MDX 지원, Markdown 내부에서 사용된 모든 컴포넌트 이름(예: `<MyCustomJSXComponent />`)은 `components` 맵에서 확인됩니다.

    자체 마크다운 렌더러를 사용할 수도 있습니다:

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

    > Markdown 렌더러를 동적으로 가져오면 번들 크기를 줄일 수 있습니다.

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


    > MDX 지원, Markdown 내부에서 사용된 모든 컴포넌트 이름(예: `<MyCustomJSXComponent />`)은 `components` 맵에서 확인됩니다.

    자체 마크다운 렌더러를 사용할 수도 있습니다:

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

    > Markdown 렌더러를 동적으로 가져오면 번들 크기를 줄일 수 있습니다.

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


    > MDX 지원, Markdown 내부에서 사용된 모든 컴포넌트 이름(예: `<MyCustomJSXComponent />`)은 `components` 맵에서 확인됩니다.

    자체 마크다운 렌더러를 사용할 수도 있습니다:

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

    > Markdown 렌더러를 동적으로 가져오면 번들 크기를 줄일 수 있습니다.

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


    > MDX 지원, Markdown 내부에서 사용된 모든 컴포넌트 이름(예: `<MyCustomJSXComponent />`)은 `components` 맵에서 확인됩니다.

    자체 마크다운 렌더러를 사용할 수도 있습니다:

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

    > Markdown 렌더러를 동적으로 가져오면 번들 크기를 줄일 수 있습니다.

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


    > MDX 지원, Markdown 내부에서 사용된 모든 컴포넌트 이름(예: `<MyCustomJSXComponent />`)은 `components` 맵에서 확인됩니다.

    자체 마크다운 렌더러를 사용할 수도 있습니다:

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

    > Markdown 렌더러를 동적으로 가져오면 번들 크기를 줄일 수 있습니다.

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


    > MDX 지원, Markdown 내부에서 사용된 모든 컴포넌트 이름(예: `<MyCustomJSXComponent />`)은 `components` 맵에서 확인됩니다.

    자체 마크다운 렌더러를 사용할 수도 있습니다:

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

    > Markdown 렌더러를 동적으로 가져오면 번들 크기를 줄일 수 있습니다.

  </Tab>
  <Tab label="Angular" value="angular">

    표준 또는 커스텀 Markdown 태그의 component를 `provideIntlayerMarkdownComponents`로 등록하세요. 각 component는 HTML을 반환하며, `useTrustedHTML()`에 전달한 노드를 렌더링합니다.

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

    > MDX가 지원됩니다. Markdown 내에서 사용되는 모든 component 이름(예: `<MyCustomComponent />`)은 이 component들로 해석됩니다. [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/angular-intlayer/useTrustedHTML.md)을 참고하세요.

    HTML을 반환하는 함수로 자신의 markdown renderer를 사용할 수도 있습니다:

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

    Remix에는 프로바이더를 담을 컴포넌트 트리가 없으므로 설정은 서버 시작 시 싱글톤으로 한 번 설치됩니다. `useMarkdownRenderer()`가 반환하는 렌더러를 구성합니다. `useIntlayer`가 반환하는 `md` 노드는 기본 컴파일러로 렌더링되며, 노드별로 `.use()`를 사용하여 태그를 재정의하세요.

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });
    ```

    자체 마크다운 렌더러를 사용할 수도 있습니다:

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > 렌더러 자체를 지연 로드하려면 `installIntlayerMarkdownDynamic(async () => …)`를 사용하세요. 로더는 첫 번째 호출 시에만 실행됩니다.

  </Tab>
  <Tab label="Astro" value="astro">

    Astro에는 프로바이더를 담을 컴포넌트 트리가 없으므로 설정은 미들웨어(서버) 및 클라이언트 `<script>`(브라우저)에서 싱글톤으로 한 번 설치됩니다. `useMarkdownRenderer()`가 반환하는 렌더러를 구성합니다. `useIntlayer`가 반환하는 `md` 노드는 기본 컴파일러로 렌더링되며, 노드별로 `.use()`를 사용하여 태그를 재정의하세요.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";
    import { defineMiddleware } from "astro:middleware";

    // 서버 시작 시 한 번 실행됩니다. Intlayer 미들웨어 자체는
    // 이 파일보다 앞서 통합에 의해 등록됩니다.
    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    자체 마크다운 렌더러를 사용할 수도 있습니다:

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > 렌더러 자체를 지연 로드하려면 `installIntlayerMarkdownDynamic(async () => …)`를 사용하세요. 로더는 첫 번째 호출 시에만 실행됩니다.

  </Tab>
</Tabs>

## 서스펜스 (Suspense)

Markdown 렌더러는 동적으로 로드됩니다. 파서 청크는 약 55kb이며, 동기적으로 로드하면 첫 렌더링이 지연되고 First Contentful Paint(FCP)가 나빠집니다.

Intlayer는 React의 Suspense API를 사용합니다. 백그라운드에서 파서를 가져오며 다운로드하는 동안 Promise를 던집니다.

Intlayer Markdown을 렌더링하는 컴포넌트를 `<Suspense>` 경계로 감싸세요. 청크를 다운로드하는 동안 대체 화면이 표시되고 나머지 DOM은 즉시 렌더링됩니다.

경고: `<Suspense>` 경계가 없으면 React는 루트 수준에서 일시 중지되어 55kb 청크가 로드될 때까지 전체 컴포넌트 트리가 차단됩니다.

<Tabs>
  <Tab label="Next.js" value="nextjs">

Next.js 앱 라우터에서는 클라이언트 구성 요소에 대해 React `Suspense`를 사용하거나 서버 구성 요소에 대해 `loading.tsx` 파일을 사용할 수 있습니다.

**클라이언트 컴포넌트:**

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

**`loading.tsx`가 있는 서버 컴포넌트:**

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

Vue에는 내장 `<Suspense>` 구성 요소가 있습니다. Markdown 콘텐츠를 렌더링하는 구성 요소를 `<Suspense>` 경계로 래핑하십시오.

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

Svelte에는 Suspense API에 해당하는 기능이 없습니다. Markdown 콘텐츠의 비동기 렌더링을 처리하려면 `{#await}` 블록을 사용하십시오.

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

Preact는 `preact/compat`를 통해 React의 Suspense API를 지원합니다.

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

Solid는 `solid-js`의 자체 `<Suspense>` 구성 요소를 가지고 있습니다.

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

Angular에는 Suspense API가 없습니다. 지연 로드된 Markdown 콘텐츠를 처리하려면 Angular의 지연된 보기(`@defer`)를 사용하십시오(Angular 17+ 필요).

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

## 서버 사이드 렌더링 (SSR) 및 하이드레이션

remark / rehype 같은 파서와 달리 Intlayer Markdown은 의존성이 없고 클라이언트와 서버 모두에서 실행됩니다.

또한 서버 사이드 렌더링(SSR) 프레임워크(Next.js App Router, React Router, Nuxt, SvelteKit 등)에 맞게 파싱을 최적화합니다.

원시 Markdown을 클라이언트로 보내 브라우저에서 파싱하면 성능이 떨어집니다. 대신 서버에서 추상 구문 트리(AST)로 미리 파싱하세요.

프레임워크의 Intlayer 패키지에 있는 `parseMarkdown`은 프론트엔드로 전달할 수 있는 직렬화 가능한 AST(`ParsedMarkdown`)를 반환합니다. 모든 렌더링 유틸리티(`<MarkdownRenderer>`, `useMarkdownRenderer` 등)가 이를 받습니다.

### 서버/클라이언트 아키텍처 예시

<Tabs group="framework">
  <Tab label="React Router" value="react">

    ```tsx fileName="server.ts"
    import { parseMarkdown } from "react-intlayer/markdown";

    // 1. 서버에서: 마크다운을 직렬화 가능한 AST로 파싱
    export const loader = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // AST를 JSON으로 클라이언트에 반환
      return Response.json({ content: ast });
    };
    ```

    ```tsx fileName="client.tsx"
    import { useLoaderData } from "react-router";
    import { MarkdownRenderer } from "react-intlayer/markdown";

    // 2. 클라이언트에서: 재파싱 없이 AST를 직접 렌더링
    export default function Page() {
      const { content } = useLoaderData();

      // 렌더러는 원시 문자열 또는 파싱된 AST를 모두 수용합니다
      return <MarkdownRenderer>{content}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="app/page.tsx"
    import { parseMarkdown } from "next-intlayer/markdown";
    import { MarkdownRenderer } from "next-intlayer/markdown";

    export default async function Page() {
      // 1. 서버에서 마크다운을 직렬화 가능한 AST로 파싱
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 2. AST를 직접 렌더링
      // 서버 컴포넌트(Server Component) 내에서 원활하게 작동하며, 필요한 경우
    // 하위 클라이언트 컴포넌트로 AST를 직접 전달합니다.
      return <MarkdownRenderer>{ast}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Vue / Nuxt" value="vue">

    ```vue fileName="pages/index.vue"
    <script setup lang="ts">
    import { parseMarkdown } from "vue-intlayer/markdown";
    import { MarkdownRenderer } from "vue-intlayer/markdown";

    // 1. 서버에서 마크다운을 가져오고 AST로 파싱
    const { data: ast } = await useAsyncData('markdown', () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      return parseMarkdown(markdownString);
    });
    </script>

    <template>
      <!-- 2. 클라이언트에서: 재파싱 없이 AST를 직접 렌더링 -->
      <MarkdownRenderer :content="ast" />
    </template>
    ```

  </Tab>
  <Tab label="SvelteKit" value="svelte">

    ```typescript fileName="+page.server.ts"
    import { parseMarkdown } from "svelte-intlayer/markdown";

    // 1. 서버에서: 마크다운을 직렬화 가능한 AST로 파싱
    export const load = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // AST를 클라이언트에 반환
      return { content: ast };
    };
    ```

    ```svelte fileName="+page.svelte"
    <script lang="ts">
      import { MarkdownRenderer } from "svelte-intlayer/markdown";
      export let data;
    </script>

    <!-- 2. 클라이언트에서: 재파싱 없이 AST를 직접 렌더링 -->
    <MarkdownRenderer value={data.content} />
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    Angular SSR은 일반적으로 초기 로드 시 서버에서 데이터를 확인하고 클라이언트에서 하이드레이션을 수행합니다. 확인자(resolvers)를 사용하여 AST를 전달할 수 있습니다.

    ```typescript fileName="app.resolver.ts"
    import { Injectable } from "@angular/core";
    import { Resolve } from "@angular/router";
    import { parseMarkdown, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Injectable({ providedIn: "root" })
    export class MarkdownResolver implements Resolve<ParsedMarkdown> {
      resolve(): ParsedMarkdown {
        const markdownString = "## My title \n\nLorem Ipsum";
        // 1. 서버에서: 마크다운을 직렬화 가능한 AST로 파싱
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
        // 2. 클라이언트에서: 재파싱 없이 AST를 직접 렌더링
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

    Remix 3는 서버에서 렌더링하고 HTML을 스트리밍하므로 AST가 클라이언트로 전달될 필요가 없습니다. 한 번 파싱하고 페이지가 빌드되는 곳에서 AST를 렌더링하세요:

    ```tsx fileName="src/views/article.tsx"
    import { parseMarkdown, renderMarkdown } from "remix-intlayer/markdown";

    // 1. 마크다운을 직렬화 가능한 AST로 파싱 (예: 모듈 로드 시 한 번)
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");

    export const ArticlePage = () => () => (
      // 2. AST 렌더링: 렌더러는 원시 문자열 또는 파싱된 AST를 허용합니다
      <article innerHTML={renderMarkdown(ast)} />
    );
    ```

  </Tab>
  <Tab label="Astro" value="astro">

    Astro 페이지는 서버에서 렌더링되므로 AST가 클라이언트로 전달될 필요가 없습니다. 프론트매터에서 Markdown을 파싱하고 `set:html`로 렌더링하세요:

    ```astro fileName="src/pages/article.astro"
    ---
    import { parseMarkdown, renderMarkdown } from "astro-intlayer/markdown";

    // 1. 마크다운을 직렬화 가능한 AST로 파싱
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");
    ---

    <!-- 2. AST 렌더링: 렌더러는 원시 문자열 또는 파싱된 AST를 허용합니다 -->
    <article set:html={renderMarkdown(ast)} />
    ```

  </Tab>
</Tabs>

그러면 파싱이 전적으로 서버에서 실행되어 클라이언트 실행 시간이 줄고 하이드레이션이 빨라집니다.

## 옵션 참조

이러한 옵션은 `MarkdownProvider`, `MarkdownRenderer`, `useMarkdownRenderer` 및 `renderMarkdown`에 전달될 수 있습니다.

| Option                | Type        | Default | 설명                                                                                                                                                |
| :-------------------- | :---------- | :------ | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| `forceBlock`          | `boolean`   | `false` | 출력을 블록 수준 요소(예: `<div>`)로 래핑하도록 강제합니다.                                                                                         |
| `forceInline`         | `boolean`   | `false` | 출력을 인라인 요소(예: `<span>`)로 래핑하도록 강제합니다.                                                                                           |
| `tagfilter`           | `boolean`   | `false` | `script`, `iframe`, `style` 같은 위험한 HTML 태그를 제거합니다. 직접 관리하지 않는 콘텐츠에는 켜세요. 완전한 HTML 새니타이저를 대체하지는 않습니다. |
| `preserveFrontmatter` | `boolean`   | `false` | `true`인 경우 Markdown 문자열의 시작 부분에 있는 프런트매터가 제거되지 않습니다.                                                                    |
| `components`          | `Overrides` | `{}`    | HTML 태그를 사용자 정의 구성 요소에 매핑(예: `{ h1: MyHeading }`).                                                                                  |
| `wrapper`             | `Component` | `null`  | 렌더링된 Markdown을 래핑하는 사용자 정의 구성 요소입니다.                                                                                           |
| `renderMarkdown`      | `Function`  | `null`  | 기본 Markdown 컴파일러를 완전히 교체하는 사용자 정의 렌더링 기능입니다.                                                                             |

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer로 Markdown을 렌더링하려면 react-markdown이나 remark가 필요한가요?">

아니요. Intlayer는 의존성 없는 자체 Markdown parser와 compiler를 제공합니다. `react-intlayer`나 `next-intlayer`에서는 `useIntlayer`로 읽은 `md()` 노드가 JSX로 렌더링되며, 원시 문자열은 `/markdown` entry point의 `<MarkdownRenderer />`를 거칩니다. 다른 parser를 선호한다면 `MarkdownProvider`나 해당 프레임워크의 대응 요소에 있는 `renderMarkdown` 옵션에 전달하세요.

</Question>

<Question title="Intlayer에서 Markdown이 일반 텍스트로 표시되는 이유는 무엇인가요?">

문자열이 Markdown으로 선언되지 않았기 때문입니다. `md()`로 감싸거나, `.content.md` 파일로 옮기거나, `contentAutoTransformation: true`를 설정하세요. 이 옵션은 기본적으로 꺼져 있으며 일반 문자열의 Markdown 구문을 감지합니다. Svelte에서는 노드가 HTML 문자열로 해석되므로 `{@html}`도 필요합니다. Astro에서는 `set:html`을 사용하고, Angular에서는 `[innerHTML]`에 바인딩하세요.

</Question>

<Question title="React나 Next.js에서 번역된 MDX 스타일 컴포넌트는 어떻게 렌더링하나요?">

Markdown 안에 `<MyButton>` 같은 컴포넌트 태그를 사용하고, `MarkdownProvider`의 `components` prop에서 해당 이름을 매핑하세요. 각 언어는 태그 주위의 문장을 각자 유지하고, 컴포넌트는 코드에 남습니다. 노드 하나에만 적용하려면 같은 map을 `.use()`에 전달하세요. provider보다 우선합니다.

</Question>

<Question title="사용자가 제출한 Markdown을 Intlayer로 렌더링해도 안전한가요?">

먼저 sanitize하세요. compiler는 링크와 이미지의 `javascript:`, `vbscript:` URL을 제거하지만, 원시 HTML은 허용하며 완전한 HTML sanitizer가 아닙니다. 팀이 코드베이스에 작성하는 콘텐츠에는 문제가 없습니다. 댓글, 프로필 등 사용자 입력은 Markdown을 렌더링하거나 저장하기 전에 전용 sanitizer를 실행하세요.

</Question>

</FAQ>
