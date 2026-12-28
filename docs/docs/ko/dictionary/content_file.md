---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "콘텐츠 선언 파일 (.content.ts)"
description: "컴포넌트 옆의 .content 파일에 다국어 콘텐츠를 선언하세요: 지원 형식, 파일 확장자, Intlayer가 파일을 찾는 방식."
keywords:
  - 콘텐츠 파일
  - 문서
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 및 YAML 파일의 콘텐츠 노드 `$` 구문 문서화"
  - version: 9.9.0
    date: 2026-11-25
    changes: "스키마 검증 가이드 링크 추가"
  - version: 9.1.0
    date: 2026-07-30
    changes: "선택 기반 콘텐츠 도입"
  - version: 8.10.0
    date: 2026-05-19
    changes: "YAML 및 Markdown 파일 형식 지원 추가"
  - version: 8.9.0
    date: 2026-05-12
    changes: "`plural` 콘텐츠 노드 유형 추가"
  - version: 8.0.0
    date: 2026-01-28
    changes: "`html` 콘텐츠 노드 타입 추가. Rename `live` import mode to `fetch` to better describe the underlying mechanism. 사전 옵션 `location` 및 `schema` 추가"
  - version: 7.5.0
    date: 2025-12-13
    changes: "ICU 및 i18next 형식 지원 추가"
  - version: 6.0.0
    date: 2025-09-20
    changes: "필드 문서 추가"
  - version: 5.5.10
    date: 2025-06-29
    changes: "이력 초기화"
author: aymericzip
---

# 콘텐츠 파일

<iframe title="복수형, 성별, 리치 텍스트: UI에서 if를 걷어내기" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 콘텐츠 파일이란 무엇인가요?

Intlayer에서 콘텐츠 파일은 사전 정의를 포함하는 파일입니다.  
이 파일들은 애플리케이션의 텍스트 콘텐츠, 번역 및 리소스를 선언합니다.  
콘텐츠 파일은 Intlayer에 의해 처리되어 사전을 생성합니다.

사전은 애플리케이션이 `useIntlayer` 훅을 사용하여 가져올 최종 결과물입니다.

![컴포넌트 Home.tsx와 콘텐츠 파일 home.content.ts가 들어 있는 Home 폴더](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### 주요 개념

#### 사전(Dictionary)

사전은 키로 구성된 콘텐츠의 구조화된 모음입니다. 각 사전은 다음을 포함합니다:

- 키(Key): 사전의 고유 식별자
- 콘텐츠(Content): 실제 콘텐츠 값(텍스트, 숫자, 객체 등)
- 메타데이터(Metadata): 제목, 설명, 태그 등 추가 정보

#### 콘텐츠 파일

콘텐츠 파일 예시:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  html,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: string;
  htmlContent: string;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hello World",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      ko: "한국어 콘텐츠",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "마이너스 1대 미만의 자동차",
      "-1": "마이너스 1대의 자동차",
      "0": "자동차 없음",
      "1": "자동차 1대",
      ">19": "많은 자동차",
      ">5": "몇 대의 자동차",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "검증이 활성화됨",
      false: "검증이 비활성화됨",
    }),
    selectContent: select({
      draft: "이 게시물은 초안입니다",
      published: "이 게시물은 게시되었습니다",
      fallback: "알 수 없는 상태",
    }),
    genderContent: gender({
      male: "그는 개발자입니다",
      female: "그녀는 개발자입니다",
      fallback: "그들은 개발자입니다",
    }),
    insertionContent: insert("안녕하세요 {{name}}!"),
    nestedContent: nest(
      "navbar", // 중첩할 사전의 키
      "login.button" // [선택 사항] 중첩할 콘텐츠 경로
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# 마크다운 예제"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * `react-intlayer` 또는 `next-intlayer`를 사용할 때만 사용 가능
     */
    jsxContent: <h1>내 제목</h1>,
  },
} satisfies Dictionary<Content>; // [선택 사항] Dictionary는 제네릭이며 사전의 형식을 강화할 수 있습니다
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "안녕하세요 세계",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "차 없음",
        "1": "차 한 대",
        "<-1": "마이너스 1대 미만",
        "-1": "마이너스 1대",
        ">19": "많은 차",
        ">5": "몇 대의 차",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "검증이 활성화됨",
        "false": "검증이 비활성화됨",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "이 게시물은 초안입니다",
        "published": "이 게시물은 게시되었습니다",
        "fallback": "알 수 없는 상태",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "그는 개발자입니다",
        "female": "그녀는 개발자입니다",
        "fallback": "그들은 개발자입니다",
      },
    },
    "insertionContent": {
      "$insert": "안녕하세요 {{name}}!",
    },
    "nestedContent": {
      "$nest": "app",
    },
    "markdownContent": {
      "$md": "# 마크다운 예제",
    },
    "htmlContent": {
      "$html": "<p>Hello <strong>World</strong></p>",
    },
    "fileContent": {
      "$file": "./path/to/file.txt",
    },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["내 제목"],
      },
    },
  },
}
```

#### 콘텐츠 노드

콘텐츠 노드는 사전 콘텐츠의 기본 구성 요소입니다. 다음과 같을 수 있습니다:

- 원시 값: 문자열, 숫자, 불리언, null, undefined
- 타입이 지정된 노드: 번역, 조건, 마크다운 등과 같은 특수 콘텐츠 유형
- 함수: 빌드 시점에 실행되는 동적 콘텐츠 [함수 가져오기 참조](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/function_fetching.md)
- 중첩 콘텐츠: 다른 사전에 대한 참조

#### 콘텐츠 유형

Intlayer는 타입이 지정된 노드를 통해 다양한 콘텐츠 유형을 지원합니다:

- 번역 콘텐츠: 로케일별 값이 포함된 다국어 텍스트 [번역 콘텐츠 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/translation.md)
- 조건 콘텐츠: 불리언 표현식에 기반한 조건부 콘텐츠 [조건 콘텐츠 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/condition.md)
- 열거형 콘텐츠: 숫자에 따라 달라지는 콘텐츠 [열거형 콘텐츠 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)
- 복수형 콘텐츠: 복수형 규칙에 따라 달라지는 콘텐츠 [자세한 내용은 복수형 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)
- 삽입 콘텐츠: 런타임에 `{{placeholders}}`가 채워지는 문자열 [삽입 콘텐츠 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- Markdown Content: 마크다운 형식의 리치 텍스트 콘텐츠 [Markdown Content 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- HTML Content: 선택적 사용자 정의 컴포넌트가 있는 리치 HTML 콘텐츠 [HTML Content 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/html.md)
- Nested Content: 다른 사전을 참조하는 콘텐츠 [Nested Content 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/nesting.md)
- Gender Content: 성별에 따라 달라지는 콘텐츠 [Gender Content 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md)
- Select Content: 임의의 문자열 값에 따라 달라지는 콘텐츠 [Select Content 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/select.md)
- File Content: 외부 파일을 참조하는 콘텐츠 [File Content 보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md)

## 사전 구조

Intlayer에서 사전은 `Dictionary` 타입으로 정의되며, 동작을 제어하는 여러 속성을 포함합니다:

### 필수 속성

#### `key` (string)

사전의 식별자입니다. 동일한 키를 가진 여러 사전이 있을 경우, Intlayer가 자동으로 병합합니다.

> 케밥 케이스 명명 규칙을 사용하세요 (예: `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

`content` 속성은 실제 사전 데이터를 포함하며 다음을 지원합니다:

- 원시 값: 문자열, 숫자, 불리언, null, undefined
- 타입화된 노드: Intlayer의 헬퍼 함수를 사용한 특수 콘텐츠 타입
- 중첩 객체: 복잡한 데이터 구조
- 배열: 콘텐츠 모음
- 함수: 빌드 시점에 실행되는 동적 콘텐츠

### 선택적 속성

#### `title` (string)

편집기와 CMS 시스템에서 사전을 식별하는 읽기 쉬운 이름입니다. 사전이 많을 때 유용합니다.

**예시:**

```typescript
{
  key: "about-page-meta",
  title: "About Page Metadata",
  content: { /* ... */ }
}
```

#### `description` (string)

사전의 목적, 사용 지침, 특수한 경우를 설명합니다. AI 번역이 이를 컨텍스트로 사용해 번역의 일관성을 유지합니다.

**예시:**

```typescript
{
  key: "about-page-meta",
  description: [
    "This dictionary manages the metadata of the About Page",
"SEO에 대한 좋은 관행을 고려하세요:",
"- 제목은 50자에서 60자 사이여야 합니다",
"- 설명은 150자에서 160자 사이여야 합니다",
].join('\n'),
content: { /* ... */ }
}
```

#### `tags` (string[])

사전을 분류하는 문자열입니다. 컨텍스트를 더하고, 편집기와 CMS 시스템에서 사전을 필터링, 검색, 정리할 수 있게 해 줍니다.

**예시:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

사전 콘텐츠에 사용할 포맷터를 지정합니다. 이를 통해 다양한 메시지 포맷팅 구문을 사용할 수 있습니다.

- `'intlayer'`: 기본 Intlayer 포맷터.
- `'icu'`: ICU 메시지 포맷팅을 사용합니다.
- `'i18next'`: i18next 메시지 포맷팅을 사용합니다.
- `'vue-i18n'`: vue-i18n 메시지 포맷을 사용합니다.
- `'po'`: GNU gettext PO 포맷을 사용합니다.

**예시:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

사전을 각 로케일별 사전으로 변환하며, content에 선언된 각 필드는 자동으로 번역 노드로 변환됩니다. 이 속성이 설정되면:

- 사전은 단일 로케일 사전으로 처리됩니다.
- 각 필드는 해당 특정 로케일에 대한 번역 노드가 됩니다.
- 이 속성을 사용할 때는 콘텐츠 내에서 번역 노드(`t()`)를 사용해서는 안 됩니다.
- 이 속성이 없으면 사전은 다국어 사전으로 처리됩니다.

- [Intlayer의 로케일별 콘텐츠 선언](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

**예시:**

```jsonc
// 로케일별 사전
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // 'en'에 대한 번역 노드가 됩니다.
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Intlayer 설정의 `schemas` 필드에 선언한 스키마의 이름입니다. 설정하면 빌드 시 모든 로케일에 대해 콘텐츠가 이 스키마로 검증되고, 에디터에서는 이 스키마로부터 타입이 지정됩니다. 자세한 내용은 [스키마로 딕셔너리 검증하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/schema.md)를 참고하세요.

**예시:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('remote' | 'local' | 'hybrid' | 'plugin')

사전의 위치를 나타내고 CMS와의 동기화 방식을 제어합니다:

- `'local'`: 사전이 로컬에서만 관리됩니다. 원격 CMS로 푸시되지 않습니다. 코드베이스에 남아 있어야 하는 콘텐츠에 사용합니다.
- `'remote'`: 사전이 원격에서만 관리됩니다. CMS로 푸시되면 로컬 파일에서 분리됩니다. 콘텐츠 로드 시 원격 사전이 CMS에서 가져옵니다. `remote` 위치를 가진 `.content` 파일은 초기 푸시 후 무시됩니다.
- `'hybrid'`: 사전이 로컬과 원격 모두에서 관리됩니다. CMS로 푸시되면 동기화 상태를 유지합니다, 로컬 파일의 변경사항이 CMS로 푸시되고, 원격 변경사항은 로컬 파일로 다시 가져올 수 있습니다.
- `string` (예: `'plugin'`): 사전이 플러그인 또는 사용자 정의 소스에 의해 관리됩니다. 푸시하려고 하면 시스템이 수행할 작업을 묻습니다.

**예시:**

```typescript
{
  key: "about-page",
  location: "local", // 콘텐츠는 코드베이스에만 남습니다
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

사전 콘텐츠를 자동으로 채웁니다. 사전별로 설정하거나 `intlayer.config.ts`의 콘텐츠 규칙 `fill`로 전역 설정합니다. 지원하는 값:

- `true`: 모든 로케일 채우기
- `false`: 모든 로케일의 채우기 비활성화
- `string`: 단일 파일 경로 또는 변수가 포함된 템플릿
- `object`: 로케일별 파일 경로

**예시:**

```jsonc
// 채우기 비활성화
{
  "fill": false
}
// 단일 파일
{
  "fill": "./translations/aboutPage.content.json"
}
// 변수를 사용하는 템플릿
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// 로케일별 설정
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**사용 가능한 변수들:**

- `{{locale}}` – 로케일 코드 (예: `fr`, `es`)
- `{{fileName}}` – 파일 이름 (예: `example`)
- `{{key}}` – 사전 키 (예: `example`)

- [Intlayer의 자동 채우기 구성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/autoFill.md)

##### `priority` (숫자)

여러 사전의 키가 같으면 `priority` 값이 가장 높은 사전이 우선합니다. 콘텐츠 계층 구조와 덮어쓰기에 사용하세요.

**예시:**

```typescript
// 기본 사전
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// 덮어쓰기 사전
{
  key: "welcome-message",
  priority: 10,
  content: { message: "프리미엄 서비스에 오신 것을 환영합니다!" }
}
// 이것은 기본 사전을 덮어씁니다
```

#### `item` (number)

[컬렉션(Collections)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/collections.md)과 연동하여 사용되는 이 필드는 컬렉션 내 항목의 위치를 정의합니다. 실행 시 인덱스로 선택 가능한 로컬라이즈된 항목의 정렬된 컬렉션을 빌드할 수 있습니다. 값은 위치(1부터 시작) 또는 문자열 id입니다.

- [컬렉션](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/collections.md)

**예시:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

- [컬렉션](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/collections.md)

#### `variant` (string)

[변형(Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)과 연동하여 사용되는 이 필드는 이름이 지정된 콘텐츠 대안을 정의합니다. 코드 변경 없이 실행 시 동일한 사전 키의 다양한 변형 간에 전환할 수 있습니다(예: A/B 테스트, 시즌별 배너). 제공되지 않는 경우 기본 변형으로 간주됩니다. 값은 문자열, 객체 또는 이들의 배열입니다.

- [변형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)

**예시:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

- [변형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)

### CMS 속성

#### `version` (string)

현재 사용 중인 원격 사전의 버전입니다. 원격 콘텐츠 관리 시스템에서 추적할 때 유용합니다.

#### `importMode` ('static' | 'dynamic' | 'fetch')

가져오기 모드는 애플리케이션에서 사전이 어떻게 가져오는지를 결정합니다.

- `'static'`: 사전이 빌드 시 정적으로 가져옵니다. 이것이 기본 모드입니다.
- `'dynamic'`: 사전이 suspense API를 사용하여 런타임에 동적으로 가져옵니다.
- `'fetch'`: 사전이 Live Content API를 사용하여 동적으로 가져옵니다.

설정하면 이 속성은 `intlayer.config.ts`에 정의된 전역 `importMode`를 재정의합니다.

### 시스템 속성 (자동 생성됨)

이 속성들은 Intlayer에 의해 자동으로 생성되며 수동으로 수정해서는 안 됩니다:

#### `$schema` (string)

사전 구조의 유효성을 검사하는 데 사용되는 JSON 스키마입니다. 사전 무결성을 보장하기 위해 Intlayer가 자동으로 추가합니다.

#### `id` (string)

원격 사전의 경우, 원격 서버에서 사전을 고유하게 식별하는 식별자입니다. 원격 콘텐츠를 가져오고 관리하는 데 사용됩니다.

#### `projectIds` (string[])

원격 사전의 경우, 이 배열은 이 사전을 사용할 수 있는 프로젝트의 ID를 포함합니다. 원격 사전은 여러 프로젝트 간에 공유될 수 있습니다.

#### `localId` (LocalDictionaryId)

로컬 사전의 고유 식별자입니다. Intlayer가 자동으로 생성하며, 사전이 로컬인지 원격인지 및 위치를 식별하는 데 도움을 줍니다.

#### `localIds` (LocalDictionaryId[])

병합된 사전의 경우, 이 배열에는 함께 병합된 모든 사전의 ID가 포함됩니다. 병합된 콘텐츠의 출처를 추적하는 데 유용합니다.

#### `filePath` (string)

로컬 사전의 파일 경로로, 사전이 생성된 `.content` 파일을 나타냅니다. 디버깅 및 출처 추적에 도움이 됩니다.

#### `versions` (string[])

원격 사전의 경우, 이 배열에는 사전의 모든 사용 가능한 버전이 포함됩니다. 사용 가능한 버전을 추적하는 데 도움이 됩니다.

#### `filled` (true)

사전이 외부 소스에서 자동으로 채워졌는지 여부를 나타냅니다. 충돌이 발생할 경우, 기본 사전이 자동 채워진 사전을 덮어씁니다.

## 콘텐츠 노드 유형

Intlayer는 기본 원시 값을 확장하는 여러 전문화된 콘텐츠 노드 유형을 제공합니다:

### 번역 콘텐츠 (`t`)

로케일에 따라 달라지는 다국어 콘텐츠:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

- [번역 콘텐츠 (`t`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/translation.md)

### 조건 콘텐츠 (`cond`)

불리언 조건에 따라 변경되는 콘텐츠:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

- [조건 콘텐츠 (`cond`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/condition.md)

### 복수형 콘텐츠 (`plural`)

복수형 규칙에 따라 달라지는 콘텐츠:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [복수형 콘텐츠 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)

### 열거형 콘텐츠 (`enu`)

숫자에 따라 달라지는 콘텐츠:

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "항목 없음",
  "1": "항목 하나",
  ">1": "여러 항목",
});
```

- [열거형 콘텐츠 (`enu`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)

### 삽입 콘텐츠 (`insert`)

런타임에 `{{placeholders}}`가 채워지는 문자열:

```typescript
import { insert } from "intlayer";

insertionContent: insert("안녕하세요 {{name}}!");
```

- [삽입 콘텐츠 (`insert`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)

### 중첩 콘텐츠 (`nest`)

다른 사전에 대한 참조:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [중첩 콘텐츠 (`nest`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/nesting.md)

### 마크다운 콘텐츠 (`md`)

마크다운 형식의 리치 텍스트 콘텐츠:

```typescript
import { md, file, t } from "intlayer";

markdownContent: md(
  "# 환영합니다\n\n이것은 [링크](https://example.com)가 포함된 **굵은** 텍스트입니다"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  ko: md(file("./content.ko.md")),
});
```

- [마크다운 콘텐츠 (`md`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)

### HTML 콘텐츠 (`html`)

표준 태그 또는 사용자 정의 컴포넌트를 사용할 수 있는 리치 HTML 콘텐츠:

```typescript
import { html, file, t } from "intlayer";

// 인라인 HTML
htmlContent: html("<p>Hello <strong>World</strong></p>");

// 외부 파일의 로케일별 HTML
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  ko: html(file("./content.ko.html")),
});
```

- [HTML 콘텐츠 (`html`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/html.md)

### 성별에 따른 콘텐츠 (`gender`)

성별에 따라 달라지는 콘텐츠:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "그는 개발자입니다",
  female: "그녀는 개발자입니다",
  fallback: "그들은 개발자입니다",
});
```

- [성별에 따른 콘텐츠 (`gender`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md)

### 선택 기반 콘텐츠 (`select`)

임의의 문자열 값에 따라 달라지는 콘텐츠, ICU `select`와 동일합니다:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

판별자가 수량(`enu`), 불리언(`cond`), 성별(`gender`)이 아닌 경우 `select`를 사용하세요. 런타임 값을 사용하여 일반 객체를 인덱싱하는 것보다 `select`를 우선하세요: Intlayer 컴파일러는 동적 계산된 접근(dynamic computed access)을 정적으로 확인할 수 없습니다.

- [선택 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/select.md)

### 파일 콘텐츠 (`file`)

외부 파일에 대한 참조:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

- [파일 콘텐츠 (`file`) 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md)

## 콘텐츠 파일 생성하기

### 기본 콘텐츠 파일 구조

콘텐츠 파일은 `Dictionary` 타입을 만족하는 기본 객체를 내보냅니다:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "환영 페이지 콘텐츠",
  description: "히어로 섹션과 기능을 포함한 메인 환영 페이지용 콘텐츠",
  tags: ["페이지", "환영", "홈페이지"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          ko: "사용하기 쉬움",
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          ko: "모든 숙련도에 적합한 직관적인 인터페이스",
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### JSON Content File

You can also create content files in JSON format:

```json
{
  "key": "welcome-page",
  "title": "환영 페이지 콘텐츠",
  "description": "메인 환영 페이지용 콘텐츠",
  "tags": ["page", "welcome"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "우리 플랫폼에 오신 것을 환영합니다",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "쉽게 놀라운 애플리케이션을 만드세요",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### JSON 및 YAML의 콘텐츠 노드

`.content.json` 및 `.content.yaml` 파일에서 콘텐츠 노드는 `$` 키 하나를 가진 객체이며, 그 키는 TypeScript에서 호출하는 함수의 이름을 따릅니다:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **객체당 노드 키는 하나입니다.** 노드의 옵션은 그 옆에 두는 `$` 속성입니다: `$plural`과 `$select`에는 `$variable`, `$nest`에는 `$path`.
- **노드는 중첩할 수 있습니다.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }`는 번역된 삽입입니다.
- **`content` 안의 모든 `$` 키는 구문입니다.** 알 수 없는 `$` 키, 일반 필드 옆의 노드 키, 한 객체 안의 두 노드 키, 잘못된 노드에 붙은 속성은 오류가 되며, 파일과 콘텐츠 경로(`content.title.$t.en`)를 알려줍니다.
- **`$`로 시작하는 필드는 이스케이프합니다.** 필드 `$price`를 선언하려면 `"$$price"`라고 씁니다. 파일 루트의 `$schema`는 해당되지 않습니다.
- **삽입은 명시적으로 유지됩니다.** `{{name}}`을 포함한 문자열은 `$insert`로 감싸거나 `contentAutoTransformation`을 활성화하지 않는 한 문자열로 남습니다.

> v9 형식 `{ "nodeType": "translation", "translation": { … } }`으로 작성된 파일은 `npx intlayer upgrade`가 변환합니다. [v10 마이그레이션 노트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v10.md#콘텐츠-노드는-달러-문법-사용)를 참조하세요.

### Markdown Content File

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### YAML Content File

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### 지역별 콘텐츠 파일

지역별 사전을 위해 `locale` 속성을 지정하세요:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "우리 플랫폼에 오신 것을 환영합니다",
      subtitle: "쉽게 놀라운 애플리케이션을 만드세요",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## 콘텐츠 파일 확장자

다른 모듈과의 충돌을 피하는 경우처럼, 콘텐츠 파일의 확장자를 변경할 수 있습니다.

### 기본 확장자

기본적으로 Intlayer는 콘텐츠 선언을 위해 다음 확장자를 가진 모든 파일을 감시합니다:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

기본 확장자는 대부분의 프로젝트에 적합합니다. `.i18n.ts` 같은 다른 확장자를 쓰려면 Intlayer 설정의 `content` 필드에 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요.

> 대규모 프로젝트에서는 규칙의 `exclude`로 Intlayer가 읽는 범위를 좁히면 빌드 성능이 좋아집니다.

## 고급 개념

### 사전 병합

키가 같은 사전은 자동으로 병합됩니다. 충돌은 다음 순서로 해결됩니다:

- 자동 채우기 대 기본: 기본 사전이 자동 채우기 사전을 덮어씁니다.
- 우선순위: `priority` 값이 높은 사전이 낮은 값을 가진 사전을 덮어씁니다
- 위치: 기본적으로 로컬 사전이 원격 사전을 덮어씁니다(`studio.dictionaryPriorityStrategy` 참조)

### 타입 안전성

Intlayer는 콘텐츠 파일에 대해 완전한 TypeScript 지원을 제공합니다:

```typescript
import { type Dictionary } from "intlayer";

// 콘텐츠 타입 정의
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// 사전에서 사용
export default {
  key: "welcome-page",
  content: {
    // TypeScript가 자동 완성 및 타입 검사를 제공합니다
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### 노드 중첩

함수들을 다른 함수 안에 문제없이 중첩할 수 있습니다.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage`는 `['Hi', ' ', 'John Doe']`를 반환합니다.
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // 조건, 열거형, 다국어 콘텐츠를 중첩한 복합 콘텐츠
    // `getIntlayer('page','en').advancedContent(true)(10)`는 'Multiple items found'를 반환합니다.
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          en: "Hi", // 인사말
          fr: "Salut",
          es: "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
                "ko": "항목이 없습니다",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
                "ko": "항목 1개 발견",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
                "ko": "여러 항목 발견",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### 모범 사례

1. 명명 규칙:
   - 사전 키에는 케밥 케이스(kebab-case)를 사용하세요 (`"about-page-meta"`)
   - 관련된 콘텐츠는 동일한 키 접두사 아래에 그룹화하세요

2. 콘텐츠 구성:
   - 관련된 콘텐츠는 같은 사전에 함께 보관하세요
   - 복잡한 콘텐츠 구조는 중첩 객체를 사용하여 구성하세요
   - 분류를 위해 태그를 활용하세요
   - 누락된 번역은 `fill`을 사용하여 자동으로 채우세요

3. 성능:
   - 감시 대상 파일의 범위를 제한하기 위해 콘텐츠 구성을 조정하세요.
   - 실시간 업데이트가 필요한 경우에만 라이브 사전을 사용하세요(예: A/B 테스트 등).
   - 빌드 시 사전을 최적화하기 위해 빌드 변환 플러그인(`@intlayer/swc` 또는 `@intlayer/babel`)이 활성화되어 있는지 확인하세요.

## 자주 묻는 질문

<FAQ>

<Question title="프로젝트에서 `.content` 파일은 어디에 두어야 하나요?">

소스 어디에나 둘 수 있습니다. 기본적으로 Intlayer는 위에 나열된 확장자를 프로젝트에서 스캔하고 `node_modules`, `dist`, `.next` 같은 폴더는 건너뛰므로, 대부분의 팀은 `Home.tsx` 옆에 `home.content.ts`를 둡니다. 다른 폴더나 확장자를 읽으려면 설정에 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요.

</Question>

<Question title="번역에는 `.content.ts`와 `.content.json` 중 무엇을 사용해야 하나요?">

import, 함수, `Dictionary<Content>` 인터페이스에 대한 타입 검사, JSX가 필요하면 TypeScript를 사용하세요. 번역 도구나 비개발 프로세스가 파일을 작성한다면, 순수 데이터인 JSON이나 YAML을 사용하세요. 둘 다 동일한 dictionary를 생성하며, `$t`, `$plural` 및 기타 `$` 키가 TypeScript 함수를 대신합니다. 한 프로젝트에서 섞어 쓸 수도 있습니다.

</Question>

<Question title="모든 언어를 한 파일에 두는 대신 언어별로 번역 파일 하나씩 만들 수 있나요?">

네. dictionary에 `locale` 속성을 설정하고 `t()` 없이 일반 값을 작성하세요. 그런 다음 `welcome-page.en.content.ts`, `welcome-page.fr.content.ts`처럼 같은 `key`를 가진 파일을 언어별로 선언하면 Intlayer가 하나의 다국어 dictionary로 병합합니다. 두 구조의 비교는 [locale별 콘텐츠 선언](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)을 참조하세요.

</Question>

</FAQ>
