---
createdAt: 2024-08-11
updatedAt: 2026-12-26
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

## 자주 묻는 질문

<FAQ>

<Question title="API에서 가져온 번역은 어떻게 갱신하나요?">

`npx intlayer build` 등으로 dictionary를 다시 빌드하거나 재배포하세요. 함수는 빌드 중에 실행되며 결과는 스냅샷이므로, API가 바뀌어도 실행 중인 앱에는 반영되지 않습니다. 배포 없이 편집자가 변경 사항을 게시해야 한다면 Intlayer Studio의 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)를 사용하세요.

</Question>

<Question title="콘텐츠 함수가 현재 locale을 받을 수 있나요?">

아니요. Intlayer는 dictionary당 한 번, 인자 없이 호출합니다. 모든 언어를 담은 `t()` 노드를 반환하면, 읽는 컴포넌트가 알맞은 언어를 선택합니다.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="콘텐츠 함수 안에서 API 키를 사용할 수 있나요?">

네, `process.env`에서 읽으세요. 함수는 dictionary를 빌드하는 머신의 Node.js에서 실행되고 반환값만 저장되므로, 키를 반환하지 않는 한 클라이언트 번들에 포함되지 않습니다. CI나 호스팅의 빌드 환경에도 변수가 정의되어 있는지 확인하세요.

</Question>

<Question title="빌드 중에 API 요청이 실패하면 어떻게 되나요?">

함수가 오류를 던지거나 promise가 reject되면 Intlayer는 오류를 기록하고 정적 필드를 포함해 해당 dictionary를 제외합니다. 콘텐츠가 항상 있어야 한다면 함수 안에서 오류를 catch해 fallback 텍스트를 반환하세요. `fetch`는 404나 500에서 reject되지 않으므로 HTTP status도 확인하세요.

</Question>

</FAQ>
