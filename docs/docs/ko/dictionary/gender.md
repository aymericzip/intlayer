---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Intlayer의 성별 기반 콘텐츠"
description: "Intlayer의 gender() 노드로 독자의 성별에 맞게 메시지를 조정합니다. 남성, 여성, 기본 변형을 한곳에서 선언합니다."
keywords:
  - 성별 기반 콘텐츠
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$gender` 키 사용"
  - version: 5.7.2
    date: 2025-07-27
    changes: "성별 기반 콘텐츠 도입"
author: aymericzip
---

# 성별 기반 콘텐츠 / Intlayer의 성별

## 성별 작동 방식

`gender()` 함수는 성별 값(`male`, `female`)을 콘텐츠에 매핑합니다. React Intlayer 또는 Next Intlayer에서는 런타임에 전달한 성별에 맞는 콘텐츠가 선택됩니다.

## 성별 기반 콘텐츠 설정

콘텐츠 파일에 성별 변형을 선언합니다:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "남성 사용자용 콘텐츠",
      female: "여성 사용자용 콘텐츠",
      fallback: "성별이 지정되지 않았을 때의 콘텐츠", // 선택 사항
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "남성 사용자용 콘텐츠",
        "female": "여성 사용자용 콘텐츠",
        "fallback": "성별이 지정되지 않았을 때의 콘텐츠", // 선택 사항
      },
    },
  },
}
```

> `.content.json` 및 `.content.yaml` 파일에서는 TypeScript의 `gender()`처럼 `$gender` 키로 성별 노드를 선언합니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

> `fallback`이 없으면 성별이 없거나 알 수 없을 때 마지막으로 선언한 키가 사용됩니다.

## React Intlayer에서 성별 기반 콘텐츠 사용하기

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`(`react-intlayer`)가 반환한 노드를 성별과 함께 호출합니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component에서는 `useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer`로 읽습니다:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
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
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer`로 읽습니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer`로 읽습니다:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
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
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer에서 논바이너리 또는 알 수 없는 성별은 어떻게 처리하나요?">

`gender()` 노드는 `male`, `female`, `fallback`을 지원합니다. `fallback`에 성 중립 문장을 작성하면 성별이 없거나 알 수 없을 때 사용됩니다. 제품이 더 많은 값을 저장하고 각각 별도 텍스트가 필요하다면, 어떤 문자열 case든 받는 [`select()` 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/select.md)를 사용하세요.

</Question>

<Question title="성별에 따른 메시지를 프랑스어, 스페인어 등 다른 언어로 번역하려면 어떻게 하나요?">

각 gender case 안에 `t()`를 넣으세요. 문장이 성별에 따라 변하지 않는 언어는 같은 텍스트를 반복합니다:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="성별과 사용자 이름 같은 변수를 함께 사용할 수 있나요?">

네. `female: insert("{{name}} updated her profile")`처럼 각 case를 [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)로 선언하세요. 컴포넌트에서는 먼저 성별을 선택한 다음 값을 전달합니다: `profileUpdate("female")({ name: "Alice" })`. `insert()` 안에 `t()`를 감싸 각 case를 번역할 수도 있습니다.

</Question>

</FAQ>

## 추가 자료

- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
