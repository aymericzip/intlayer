---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "파일 콘텐츠: 외부 파일 포함하기"
description: "file() 함수로 마크다운이나 텍스트 같은 외부 파일을 Intlayer 사전에 포함하고 원본 파일과 동기화합니다."
keywords:
  - 파일
  - 국제화
  - 문서화
  - Intlayer
  - Next.js
  - 자바스크립트
  - 리액트
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$file` 키 사용"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력 작성"
author: aymericzip
---

# Intlayer의 파일 콘텐츠 / 파일 임베딩

`file()` 함수는 외부 파일을 사전에 삽입합니다. Intlayer가 원본 파일을 알고 있으므로 Intlayer Visual Editor 및 Studio와 함께 작동합니다.

## `import`, `require`, `fs` 대신 `file`을 사용하는 이유

`import`, `require`, `fs`와 달리 `file`은 파일을 사전에 연결합니다. Intlayer가 파일을 추적하고 파일을 수정하면 콘텐츠를 업데이트하므로 Visual Editor 및 Studio와 더 잘 통합됩니다.

## 파일 콘텐츠 설정하기

콘텐츠 파일에서 `file()`을 호출합니다:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> `.content.json` 및 `.content.yaml` 파일에서는 TypeScript의 `file()`처럼 `$file` 키에 파일 경로를 지정합니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

## React Intlayer에서 파일 콘텐츠 사용하기

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer`의 `useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component에서는 `useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer`로 읽습니다:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

`useIntlayer`로 읽고 `$`로 스토어에 접근합니다:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer`로 읽습니다:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer`에서는 `useIntlayer`로 읽습니다:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## 다국어 마크다운 예제

`file`을 `t()`, `md()`와 결합하여 언어마다 편집 가능한 Markdown 파일을 선언합니다:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

콘텐츠는 사용자의 언어를 따릅니다. Visual Editor와 Studio는 콘텐츠가 이 Markdown 파일에서 온 것을 인식하고 편집 가능하게 유지합니다.

## 경로 유형

`file`은 세 가지 경로를 허용합니다:

- `file("./path/to/file.txt")` - 현재 파일 기준 상대 경로
- `file("path/to/file.txt")` - 프로젝트 루트 디렉터리 기준 상대 경로
- `file("/users/username/path/to/file.txt")` - 절대 경로

## Intlayer가 파일 콘텐츠를 처리하는 방법

`file`은 Node.js `fs` 모듈로 파일을 읽어 사전에 삽입합니다. Visual Editor나 Studio에서는 Intlayer가 둘의 연결을 추적하므로 다음이 가능합니다:

- 콘텐츠가 특정 파일에서 비롯되었음을 인식합니다.
- 연결된 파일이 편집될 때 사전 콘텐츠를 자동으로 업데이트합니다.
- 파일과 사전 간의 동기화를 보장하여 콘텐츠의 무결성을 유지합니다.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer의 `file()` 함수는 브라우저에서 동작하나요?">

네, 브라우저는 파일을 직접 읽지 않기 때문입니다. `file()`은 Intlayer가 dictionary를 빌드할 때 Node.js에서 실행됩니다. 파일을 UTF-8 텍스트로 읽어 dictionary에 저장합니다. React, Vue, Svelte 컴포넌트는 문자열을 받으며, 클라이언트에는 `fs` 모듈이나 번들러 loader가 필요 없습니다.

</Question>

<Question title="`file()`에 전달한 파일이 없으면 어떻게 되나요?">

콘텐츠 선언 로드가 실패하며 빌드 출력에 `File not found` 오류가 표시되고, 해당 파일에서는 dictionary가 빌드되지 않습니다. 경로 작성 방식을 확인하세요. `./`와 `../`는 콘텐츠 파일 기준, 접두사가 없는 경로는 프로젝트 루트 기준으로 해석되며, 절대 경로는 같은 폴더 구조를 가진 머신에서만 동작합니다.

</Question>

<Question title="`file()`로 로드한 큰 파일은 번들 크기를 늘리나요?">

네, 파일의 텍스트가 dictionary의 일부가 되므로, 긴 글은 직접 인라인으로 작성한 것과 같은 용량을 언어마다 차지합니다. 긴 문서에는 dictionary에 `importMode: 'dynamic'`을 설정해 필요할 때 현재 locale만 로드하세요. [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)를 참조하세요.

</Question>

</FAQ>

## 추가 자료

- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
- [Markdown 콘텐츠 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- [번역 콘텐츠 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/translation.md)
