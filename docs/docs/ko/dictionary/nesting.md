---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "중첩: 사전 간 콘텐츠 재사용"
description: "Intlayer의 nest() 노드로 한 사전에서 다른 사전을 참조하여 번역을 중복하지 않고 공통 콘텐츠를 재사용합니다."
keywords:
  - Nesting
  - 콘텐츠 재사용
  - 문서
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$nest` 키 사용"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# 중첩 / 하위 콘텐츠 참조

## 중첩 작동 방식

`nest()` 함수는 다른 사전의 콘텐츠를 키로 참조하므로 중복 작성할 필요가 없습니다.

## 중첩 설정

재사용할 콘텐츠를 정의한 다음 `nest()`로 다른 콘텐츠 파일에 가져옵니다.

### 기본 Dictionary

재사용할 사전:

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### Nest를 통한 참조

다른 콘텐츠 파일에서 전체 또는 단일 값을 참조합니다:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // 전체 딕셔너리를 참조합니다:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // 특정 중첩된 값을 참조합니다:
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": {
      "$nest": "key-of-my-first-dictionary"
    },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> `.content.json` 및 `.content.yaml` 파일에서는 `$nest`에 참조할 사전의 키를, 선택 사항인 `$path` 속성에 값의 경로를 지정합니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

두 번째 인수는 참조한 콘텐츠 안의 값을 가리키는 선택적 경로입니다. 생략하면 사전의 전체 콘텐츠를 얻습니다.

## 중첩 설정

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer`의 `useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component에서는 `useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer`로 읽습니다:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

`useIntlayer`로 읽고 `$`로 스토어에 접근합니다:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer`로 읽습니다:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer`에서는 `useIntlayer`로 읽습니다:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Initial render
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## 자주 묻는 질문

<FAQ>

<Question title="여러 dictionary에서 같은 번역을 재사용하려면 어떻게 하나요?">

`common` 같은 공유 dictionary에 한 번 선언한 다음, 필요한 곳에서 `nest("common", "buttons.save")`로 참조하세요. 문자열 하나만 수정하면 이를 nest하는 모든 dictionary에 반영됩니다. 이 참조는 JSON과 YAML 파일에서도 `$nest`로 동작하므로 TypeScript import에 의존하지 않습니다.

</Question>

<Question title="중첩된 번역은 현재 locale을 따르나요?">

네. `nest()` 참조는 부모 dictionary를 읽을 때 같은 locale로 해석됩니다. `common.buttons.save`가 `t()`로 선언되어 있으면 부모를 프랑스어로 읽을 때 프랑스어 문자열이 반환되므로, `nest()` 호출을 또 다른 `t()`로 감쌀 필요가 없습니다.

</Question>

<Question title="`nest()`에 전달한 경로가 없으면 어떻게 되나요?">

Intlayer는 누락된 값 대신 참조한 dictionary의 전체 콘텐츠를 반환하므로, 오래된 경로가 오류를 던지지는 않습니다. 문자열을 기대한 곳에 객체나 `[object Object]`가 보인다면, 두 번째 인자를 대상 dictionary의 키와 비교하세요. `subContent.contentNumber`처럼 단계 사이에 점을 사용합니다.

</Question>

</FAQ>

## 추가 자료

- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
