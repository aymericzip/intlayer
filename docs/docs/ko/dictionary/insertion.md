---
createdAt: 2025-03-13
updatedAt: 2026-12-22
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

Intlayer에서는 `insertion` 함수를 통해 삽입 콘텐츠를 구현합니다. 이 함수는 문자열 내의 플레이스홀더 필드(예: `{{name}}` 또는 `{{age}}`)를 식별하여 런타임에 동적으로 교체할 수 있게 합니다. 이 방법을 사용하면 애플리케이션에서 전달된 데이터에 따라 콘텐츠의 특정 부분이 결정되는 유연한 템플릿 형태의 문자열을 만들 수 있습니다.

React Intlayer 또는 Next Intlayer와 통합할 경우, 각 플레이스홀더에 대한 값을 포함하는 데이터 객체를 제공하기만 하면 Intlayer가 자동으로 플레이스홀더가 교체된 콘텐츠를 렌더링합니다.

## 삽입 콘텐츠 설정하기

Intlayer 프로젝트에서 삽입 콘텐츠를 설정하려면, 삽입 정의를 포함하는 콘텐츠 모듈을 생성하세요.

<Tabs>
  <Tab label="수동 래핑" value="manual-wrapping">
    삽입 콘텐츠를 명시적으로 선언하려면 `insert` 함수를 사용하세요.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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
    문자열에 일반적인 삽입 표시자(`{{name}}` 등)가 포함되어 있으면 Intlayer가 자동으로 변환합니다.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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

React 컴포넌트 내에서 삽입 콘텐츠를 사용하려면, `react-intlayer` 패키지에서 `useIntlayer` 훅을 가져와 사용하세요. 이 훅은 지정한 키에 대한 콘텐츠를 가져오며, 콘텐츠 내 각 플레이스홀더를 표시할 값에 매핑하는 객체를 전달할 수 있습니다.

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

## 추가 자료

구성 및 사용법에 대한 자세한 정보는 다음 자료를 참조하세요:

- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)

이 자료들은 다양한 환경과 프레임워크에서 Intlayer의 설정 및 사용에 대한 추가적인 통찰을 제공합니다.
