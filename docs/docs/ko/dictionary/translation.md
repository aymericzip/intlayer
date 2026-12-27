---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "번역 콘텐츠: t() 함수"
description: "Intlayer의 t() 함수로 로케일별 번역을 선언합니다. 타입 검사가 빌드 시 누락된 로케일을 알려 줍니다."
keywords:
  - 번역
  - 국제화
  - 문서
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$t` 키 사용"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# 번역

## 번역 정의하기

`t`는 여러 언어의 콘텐츠를 선언합니다. 번역이 누락되면 TypeScript가 오류를 발생시킵니다.

예시:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> `.content.json` 및 `.content.yaml` 파일에서는 TypeScript의 `t()`처럼 `$t` 키로 번역을 선언합니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

## 로케일 구성

지원 언어를 `intlayer.config.ts`에 설정합니다:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## 컴포넌트에서 번역 사용하기

<Tabs group="framework">
  <Tab label="React" value="react">

React 컴포넌트에서는 `react-intlayer`를 사용합니다:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

컴포넌트는 현재 로케일의 번역을 렌더링합니다.

  </Tab>
  <Tab label="Next.js" value="nextjs">

`next-intlayer`는 React Server Components와 Client Components에서 사용할 수 있습니다. Client Component 예시:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Vue 컴포넌트에서는 `vue-intlayer`를 사용합니다:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

이 훅은 Svelte 스토어를 반환합니다. Svelte 컴포넌트에서는 `svelte-intlayer`를 사용합니다:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Preact 컴포넌트에서는 `preact-intlayer`를 사용합니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

SolidJS 컴포넌트에서는 `solid-intlayer`를 사용합니다:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Angular 컴포넌트에서는 `angular-intlayer`를 사용합니다:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer`에서는 콘텐츠 변경을 구독합니다:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// 초기 렌더링
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer에서 특정 locale의 번역이 누락되면 어떻게 되나요?">

TypeScript는 누락된 필수 locale마다 오류를 보고합니다. 기본적으로 `locales`의 모든 locale이 필수이며, `requiredLocales`로 목록을 좁히거나 `strictMode`로 검사를 완화할 수 있습니다. 런타임에는 Intlayer가 기본 locale로 fallback하므로 사용자는 여전히 콘텐츠를 볼 수 있습니다. [설정 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)를 참조하세요.

</Question>

<Question title="Intlayer의 `t()` 함수는 문자열뿐 아니라 객체와 배열도 번역할 수 있나요?">

네. `t()` 노드의 각 locale에는 문자열, 객체, 배열 또는 `plural()`이나 `gender()` 같은 다른 콘텐츠 노드를 담을 수 있습니다. 모든 locale에서 같은 구조를 유지하면 컴포넌트에서 읽는 값의 타입이 유지됩니다. 일부만 번역된 객체는 Intlayer가 fallback locale에서 누락된 키를 채웁니다.

</Question>

<Question title="Intlayer에서 `en-GB`나 `fr-CA` 같은 지역 변형은 어떻게 처리하나요?">

`locales`에 지역 locale을 선언한 다음 `t()`에 해당 키를 추가하세요. Intlayer는 먼저 정확한 locale(`en-GB`), 그다음 기본 언어(`en`), 마지막으로 기본 locale을 찾습니다. 객체 콘텐츠에서는 지역 항목에 다른 키만 적으면 나머지는 `en`에서 가져옵니다. 변형이 필수 locale이면 TypeScript는 여전히 해당 키를 요구합니다.

</Question>

</FAQ>
