---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 8
title: "Function fetching: 함수에서 콘텐츠 로드"
description: "동기 또는 비동기 함수에서 Intlayer 콘텐츠를 선언합니다. 예를 들어 빌드 시 API에서 번역을 가져올 수 있습니다."
keywords:
  - 함수 패칭
  - 국제화
  - 문서
  - Intlayer
  - Next.js
  - 자바스크립트
  - 리액트
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# 함수 패칭

콘텐츠 필드는 동기 또는 비동기 함수일 수 있습니다. Intlayer는 빌드 시 함수를 실행해 결과를 저장하며, 결과는 JSON 객체나 문자열, 숫자 같은 단순 값이어야 합니다.

> 경고: 함수 패칭은 현재 JSON 콘텐츠 선언 및 원격 콘텐츠 선언 파일에서는 사용할 수 없습니다.

## 함수 선언

동기 함수:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "이것은 함수에 의해 렌더링된 콘텐츠입니다"
  }
}
```

`text` 함수는 문자열을 반환합니다. React에서는 `react-intlayer` 같은 인터프리터 패키지로 렌더링합니다.

## 비동기 함수 호출

비동기 함수는 외부 소스에서 데이터를 가져오거나 목 데이터를 반환할 수 있습니다.

다음은 서버 요청을 시뮬레이션합니다:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // 서버에서 가져오는 것을 시뮬레이션하기 위해 200ms 대기
  return await setTimeout(200).then(() => "서버에서 가져온 콘텐츠입니다");
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSON 파일에서 콘텐츠를 가져올 수 없습니다. 대신 .ts 또는 .js 파일을 사용하세요.
```

`fakeFetch`는 서버 응답 시간을 흉내 내기 위해 대기합니다. Intlayer는 이를 실행해 결과를 `text` 콘텐츠로 사용합니다.

## 원격 콘텐츠 가져오기

콘텐츠 필드에 Promise를 직접 할당할 수도 있습니다. Intlayer는 사전을 빌드하면서 기다린 뒤 결과 값을 인라인합니다:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSON 파일에서 콘텐츠를 가져올 수 없습니다. 대신 .ts 또는 .js 파일을 사용하세요.
```

> 요청은 빌드 시점에 실행되므로 가져온 데이터는 사전에 포함된 스냅샷입니다. 갱신하려면 사전을 다시 빌드하세요.

## React 컴포넌트에서 함수 기반 콘텐츠 사용하기

React 컴포넌트에서 `react-intlayer`의 `useIntlayer`를 콘텐츠 ID로 호출합니다:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* 출력: 함수에 의해 렌더링된 콘텐츠입니다 */}
      <p>{asyncFunctionContent.text}</p>
      {/* 출력: 서버에서 가져온 콘텐츠입니다 */}
    </div>
  );
};

export default MyComponent;
```
