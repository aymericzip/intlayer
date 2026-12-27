---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer의 조건부 콘텐츠"
description: "Intlayer의 cond() 노드로 불리언 조건에 따라 다른 콘텐츠를 표시합니다. 한 번 선언하고 렌더링 시 해석됩니다."
keywords:
  - 조건 콘텐츠
  - 동적 렌더링
  - 문서
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$cond` 키 사용"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# 조건부 콘텐츠 / Intlayer에서의 조건

## 조건 작동 방식

`cond()` 함수는 조건(보통 boolean)을 콘텐츠에 매핑합니다. React Intlayer 또는 Next Intlayer에서는 런타임에 전달한 값에 맞는 콘텐츠가 선택됩니다.

## 조건부 콘텐츠 설정

콘텐츠 파일에 조건을 선언합니다:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "조건이 참일 때의 콘텐츠",
      false: "조건이 거짓일 때의 콘텐츠",
      fallback: "조건이 실패했을 때의 콘텐츠", // 선택 사항
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "조건이 참일 때의 콘텐츠",
        "false": "조건이 거짓일 때의 콘텐츠",
        "fallback": "조건이 실패했을 때의 콘텐츠", // 선택 사항
      },
    },
  },
}
```

> `.content.json` 및 `.content.yaml` 파일에서는 TypeScript의 `cond()`처럼 `$cond` 키로 조건을 선언합니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

> `fallback`이 없으면 조건이 일치하지 않을 때 마지막으로 선언한 키가 사용됩니다.

## React Intlayer와 조건부 콘텐츠 사용

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`(`react-intlayer`)가 반환한 노드를 조건과 함께 호출합니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component에서는 `useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer`로 읽습니다:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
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
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer`로 읽습니다:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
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
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## 자주 묻는 질문

<FAQ>

<Question title="React에서 로그인/로그아웃 같은 조건부 메시지는 어떻게 번역하나요?">

`cond()`의 각 분기 안에서 `t()`를 사용한 다음, 컴포넌트에서 boolean을 전달하세요:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)`은 현재 locale에 맞는 텍스트를 반환합니다.

</Question>

<Question title="Intlayer에서 `cond()`, `enu()`, `select()`의 차이점은 무엇인가요?">

전달하는 값이 다릅니다. `cond()`는 boolean을 받고, `enu()`는 숫자를 받아 정확한 값이나 범위를 매칭하며, `select()`는 상태나 역할 같은 문자열을 받습니다. 남성/여성 변형에는 `gender()`도 있습니다. [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)과 [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/select.md)를 참조하세요.

</Question>

<Question title="`cond()`에 객체나 사용자 변수를 전달할 수 있나요?">

`cond()`는 boolean을 기대하므로 먼저 값을 변환하세요. 예: `myCondition(Boolean(user))` 또는 `myCondition(items.length > 0)`. 그러면 판별 로직은 애플리케이션 코드에, 두 텍스트는 콘텐츠 파일에 남습니다. loading, empty, ready처럼 상태가 세 개 이상이면 중첩 조건보다 `select()`가 더 적합합니다.

</Question>

</FAQ>

## 추가 리소스

- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
