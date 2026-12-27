---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "삽입: 번역 콘텐츠의 변수"
description: "Intlayer의 insert() 노드와 {{플레이스홀더}}로 번역된 문자열에 동적 값을 삽입합니다. 콘텐츠 선언에서 타입이 지정됩니다."
keywords:
  - 삽입
  - 동적 콘텐츠
  - 플레이스홀더
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$insert` 키 사용"
  - version: 8.0.0
    date: 2026-01-18
    changes: "삽입 콘텐츠의 자동 장식"
  - version: 5.5.10
    date: 2025-06-29
    changes: "이력 초기화"
author: aymericzip
---

# 삽입 콘텐츠 / Intlayer에서의 삽입

## 삽입 작동 방식

`insert` 함수는 `{{name}}`, `{{age}}` 같은 문자열 내 플레이스홀더를 표시하며, 애플리케이션이 런타임에 값을 채웁니다.

React Intlayer나 Next Intlayer에서는 각 플레이스홀더의 값이 담긴 객체를 전달하면 값이 교체된 문자열이 렌더링됩니다.

## 삽입 콘텐츠 설정하기

삽입은 콘텐츠 모듈에 선언합니다.

<Tabs>
  <Tab label="수동 래핑" value="manual-wrapping">
    `insert` 함수로 삽입을 선언합니다.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "안녕하세요, 제 이름은 {{name}}이고 저는 {{age}}살입니다!"
        ),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "안녕하세요, 제 이름은 {{name}}이고 저는 {{age}}살입니다!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="자동 감지" value="automatic-detection">
    `{{name}}` 같은 삽입 표시가 있는 문자열은 Intlayer가 자동으로 변환합니다.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "안녕하세요, 제 이름은 {{name}}이고 저는 {{age}}살입니다!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "안녕하세요, 제 이름은 {{name}}이고 저는 {{age}}살입니다!",
      },
    }
    ```

  </Tab>
</Tabs>

> `.content.json` 및 `.content.yaml` 파일에서는 TypeScript의 `insert()`처럼 `$insert` 키로 삽입을 선언합니다. 값은 문자열이거나, `{ "$insert": { "$t": { … } } }`처럼 문자열을 만드는 노드입니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

## React Intlayer에서 삽입 콘텐츠 사용하기

React 컴포넌트에서 `react-intlayer`의 `useIntlayer`로 키를 읽고, 각 플레이스홀더를 값에 매핑한 객체로 삽입을 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* 출력: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* 다른 값으로 동일한 삽입을 재사용할 수 있습니다 */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer에서 번역 문자열에 변수를 넣으려면 어떻게 하나요?">

`t()`를 `insert()`로 감싸세요. 각 언어는 문법에 맞는 위치에 placeholder를 둡니다:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

컴포넌트에서 `greeting({ name: "Alice" })`를 호출하세요. 그러면 TypeScript가 노드에 필요한 placeholder 이름을 알 수 있습니다.

</Question>

<Question title="placeholder 값이 누락되면 어떻게 되나요?">

Intlayer는 placeholder를 빈 문자열로 치환하므로 화면에 중괄호는 나타나지 않지만 문장이 어색해질 수 있습니다. TypeScript를 사용하면 생성된 타입에 필요한 placeholder 이름이 나열되며, 하나라도 빠뜨린 호출을 알려줍니다. API에서 온 값은 런타임에 여전히 `undefined`일 수 있으므로, 전달하기 전에 기본값을 지정하세요.

</Question>

</FAQ>

## 추가 자료

관련 문서:

- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
