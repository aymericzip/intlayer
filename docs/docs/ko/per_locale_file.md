---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "로케일별 콘텐츠 선언 파일"
description: Intlayer에서 지역별로 콘텐츠를 선언하는 방법을 알아보세요. 다양한 형식과 사용 사례를 이해하기 위해 문서를 따라가세요.
keywords:
  - 국제화
  - 문서화
  - Intlayer
  - 지역별
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# Intlayer에서 `지역별` 콘텐츠 선언 방법

Intlayer는 다국어 콘텐츠를 선언하는 두 가지 방식을 지원합니다:

- 모든 번역을 포함한 단일 파일
- 지역별로 하나씩 파일을 나누는 방식 (지역별 형식)

이를 통해 가능한 것:

- 다른 i18n 도구에서의 손쉬운 마이그레이션
- 자동 번역 워크플로우 지원
- 번역을 별도의 지역별 파일로 명확하게 조직화

## 여러 번역을 포함한 단일 파일

다음 경우에 이 형식을 사용합니다:

- 코드 내 빠른 반복 작업
- Studio와의 원활한 통합

언어별로 파일 하나를 작성하려면 `locale` 필드를 설정합니다:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// 다국어 콘텐츠를 정의하는 객체
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component", // 영어 번역
      es: "Título de mi componente", // 스페인어 번역
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.ko.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "ko", // 중요
  "content": {
    "multilingualContent": "내 컴포넌트의 제목",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> 중요: `locale` 필드는 파일이 어떤 언어인지 Intlayer에 알려줍니다.

> 참고: 두 형식 모두 파일 이름이 `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`와 일치해야 합니다. `.[locale]` 접미사는 선택적인 명명 규칙일 뿐입니다.

### 로케일별 파일에 대한 전역 설정

언어별 파일의 기본 로케일을 `intlayer.config.ts`에 설정합니다:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

그러면 언어별 파일은 기본적으로 영어가 되며, `extract` 명령과 컴파일러가 생성하는 `.content` 파일도 마찬가지입니다. (참고: [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

## 로케일별 형식

적합한 경우:

- 번역을 독립적으로 버전 관리하거나 재정의하려는 경우.
- 기계 번역 또는 인간 번역 워크플로우를 통합하는 경우.

대부분의 경우에 권장됩니다. 모든 번역이 한곳에 있습니다.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // 중요
  content: { multilingualContent: "내 컴포넌트의 제목" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // 중요
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // 중요
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Intlayer 비주얼 에디터를 쓰거나 코드에서 번역을 관리할 때 가장 좋습니다.

## 형식 혼합

같은 콘텐츠 키에 두 형식을 함께 쓸 수 있습니다. 예:

- index.content.ts와 같은 파일에서 기본 콘텐츠를 정적으로 선언합니다.
- index.fr.content.ts 또는 index.content.json과 같은 별도의 파일에서 특정 번역을 추가하거나 덮어씁니다.

유용한 경우:

- 코드에서 초기 콘텐츠 구조를 정의하려는 경우.
- 나중에 Studio 또는 자동화 도구를 사용하여 번역을 보완하거나 완성하려는 경우.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### 예시

같은 키를 쓰는 언어별 파일과 다국어 파일:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "내 컴포넌트의 제목",
    projectName: "내 프로젝트",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer는 다국어 및 로케일별 파일을 자동으로 병합합니다.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // 기본 로케일은 ENGLISH이므로 ENGLISH 콘텐츠를 반환합니다.

console.log(JSON.stringify(intlayer, null, 2));
// 결과:
// {
//  "multilingualContent": "내 컴포넌트의 제목",
//  "projectName": "내 프로젝트"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// 결과:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "내 프로젝트"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// 결과:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "내 프로젝트"
// }
```

### 자동 번역 생성

[intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)로 원하는 서비스를 사용해 누락된 번역을 채웁니다.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer에서 한 언어 파일에 번역이 누락되면 어떻게 되나요?">

누락된 필드는 `defaultLocale`에서 읽습니다. `fr-CA` 같은 지역 locale은 먼저 `fr`를 시도합니다. fallback 대신 누락 값을 생성하려면 `npx intlayer fill`을 실행하세요. [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 참조하세요.

</Question>

<Question title="두 콘텐츠 파일이 같은 키와 필드를 선언하면 어느 쪽이 적용되나요?">

Intlayer는 같은 키를 공유하는 모든 dictionary를 병합하므로 서로 다른 필드는 합쳐집니다. 같은 필드라면 `priority`가 더 높은 dictionary가 우선하고, 직접 작성한 dictionary가 자동 생성된 것보다 우선합니다. 기본적으로 로컬 파일은 원격 콘텐츠보다도 우선합니다. [dictionary 병합](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)을 참조하세요.

</Question>

</FAQ>
