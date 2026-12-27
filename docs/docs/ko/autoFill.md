---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: 누락된 콘텐츠를 자동 번역"
description: "Intlayer의 auto fill로 소스 로케일에서 누락된 번역을 생성하고 올바른 콘텐츠 파일에 기록합니다."
keywords:
  - 자동 채우기
  - 콘텐츠 자동화
  - 동적 콘텐츠
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill`을 콘텐츠 규칙의 `fill`로 대체. 메시지 파일(next-intl, i18next…)도 채워집니다"
  - version: 7.0.0
    date: 2025-10-23
    changes: "`autoFill`을 `fill`로 이름 변경하고 동작 업데이트"
  - version: 6.0.0
    date: 2025-09-20
    changes: "전역 구성 추가. `{{fileName}}` 변수 추가"
  - version: 5.5.10
    date: 2025-06-29
    changes: "이력 초기화"
author: aymericzip
---

# 콘텐츠 선언 파일 번역 채우기

CI에서 콘텐츠 선언 파일을 자동으로 채워 개발 속도를 높이세요.

![npx intlayer fill 명령어가 제목을 영어, 프랑스어, 스페인어로 번역하는 모습](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## 동작 이해하기

`fill` 명령에는 `--mode`로 지정하는 두 가지 모드가 있습니다:

- **Complete** (기본값): 각 로케일에서 누락된 콘텐츠만 현재 파일 또는 지정한 파일에 채웁니다. 기존 번역은 건너뜁니다.
- **Review**: 각 로케일의 **모든** 콘텐츠를 현재 파일 또는 지정한 파일에 채웁니다.

`fill` 명령은 로컬 콘텐츠 선언 파일을 처리합니다. 번역을 자체적으로 관리하는 Studio의 원격 콘텐츠는 처리하지 않습니다.
[콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 읽는 메시지 파일(next-intl, i18next, vue-i18n, react-intl, Lingui…)도 각자의 형식으로 채워집니다.

콘텐츠 선언 옆에 생성된 파일은 사전 메타데이터에 `filled`를 가집니다. Intlayer는 이런 파일을 다시 번역하지 않습니다.

Intlayer는 다음 순서로 자동 채우기 지시사항을 읽습니다:

- `.content.{ts|js|json}` → `fill` 지시사항
- 설정 파일 `intlayer.config.ts`에서 → 파일의 콘텐츠 규칙에 있는 `fill`
- 그 외의 경우 기본값으로 `true`로 설정됨

로케일별 콘텐츠 선언 파일의 경우, 다른 각 로케일은 그 옆에 작성됩니다: `example.en.content.ts`에서 `example.fr.content.json`, `example.es.content.json`…이 만들어집니다.

## Default Behavior

`fill`의 기본값은 `true`입니다. 콘텐츠 규칙이 다른 곳을 지정하지 않는 한 `intlayer fill`은 번역을 콘텐츠 파일 자체에 작성합니다. 이 동작은 바꿀 수 있습니다:

### 글로벌 구성 옵션

1. **`fill: true` (기본값)** - 모든 로케일을 자동으로 채우고 현재 파일을 편집합니다
2. **`fill: false`** - 이 콘텐츠 파일에 대한 자동 채우기를 비활성화합니다
3. **`fill: "./relative/path/to/file"`** - 이 파일에 작성합니다. 경로는 현재 파일을 기준으로 해석되며 현재 파일은 그대로 둡니다
4. **`fill: "/absolute/path/to/file"`** - 이 파일에 작성합니다. 경로는 프로젝트 루트(`intlayer.config.ts`의 `baseDir`)를 기준으로 해석됩니다
5. **`fill: "C:\\absolute\\path\\to\\file"`** - 프로젝트 안에 있는, 운영 체제의 이 절대 경로에 작성합니다
6. **`fill: { [key in Locales]?: string }`** - 각 로케일에 대해 지정된 파일을 만들거나 업데이트합니다

### v7 동작 변경 사항

v7에서 `autoFill`의 이름이 `fill`로 바뀌고 동작도 변경되었습니다:

- **`fill: true`** - 현재 파일을 모든 로케일의 채워진 콘텐츠로 다시 작성합니다
- **`fill: "path/to/file"`** - 현재 파일을 수정하지 않고 지정된 파일을 채웁니다
- **`fill: false`** - 자동 채우기를 완전히 비활성화합니다

경로를 사용하면 콘텐츠 선언 파일은 _master-slave_ 관계가 됩니다. 메인(master) 파일이 소스 오브 트루스입니다. 메인 파일을 수정한 뒤 `intlayer fill`을 실행해 파생(filled) 파일에 변경 사항을 반영하세요.

### 로케일별 커스터마이제이션

객체를 사용하여 각 로케일의 동작을 커스터마이즈할 수도 있습니다:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // 권장: t()에서 "Property 'pl' is missing" 타입 오류를 방지합니다
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // 현재 파일을 영어로 채우고 편집
      fr: "./translations/fr.json", // 프랑스어용 별도 파일 생성
      pl: false, // 폴란드어 fill 비활성화
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

위 파일은 `fill` 지시사항을 사용하는 [로케일별 콘텐츠 선언 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)입니다.

- [로케일별 콘텐츠 선언 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

실행합니다:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer는 `src/components/example/example.content.json`에서 파생 선언 파일을 자동으로 생성하여 메인 파일에 아직 선언되지 않은 모든 로케일을 채웁니다.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

그 후, 두 선언 파일은 단일 dictionary로 병합되어 표준 `useIntlayer("example")` hook (react) / composable (vue)을 사용하여 접근할 수 있습니다.

## 글로벌 설정

번역이 어디로 갈지는 `intlayer.config.ts`에서 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)의 `fill` 필드로 설정합니다. `fill: true`가 기본값이고, `fill: false`는 fill을 끕니다.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // 모든 .content 파일: 번역을 다른 파일에 작성
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // 라이브러리의 메시지 파일: 로케일마다 파일 하나
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // 읽기 전용 소스, 번역은 다른 폴더에
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // 스페인어 제외
      },
    },
  ],
};

export default config;
```

번역은 다음 순서로 작성됩니다: 콘텐츠 파일의 `fill`, 그 규칙의 `fill`, `{{locale}}`에 의존하는 경우 규칙의 `content`, 그 외에는 같은 파일.

## 자동 채워진 파일 형식

자동 채워진 선언 파일에 권장되는 형식은 **JSON**으로, 형식 제약을 피하는 데 도움이 됩니다. 그러나 Intlayer는 `.ts`, `.js`, `.mjs`, `.cjs` 및 기타 형식도 지원합니다.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // 여기에 내용을 작성하세요
  },
};
```

이렇게 하면 다음 위치에 파일이 생성됩니다:

```
src/components/example/example.filled.content.ts
```

> `.js`, `.ts` 및 유사한 파일 생성은 다음과 같이 작동합니다:
>
> - 파일이 이미 존재하는 경우, Intlayer는 AST(추상 구문 트리)를 사용하여 각 필드를 찾아 누락된 번역을 삽입합니다.
> - 파일이 존재하지 않는 경우, Intlayer는 기본 콘텐츠 선언 파일 템플릿을 사용하여 파일을 생성합니다.

## 절대 경로

`fill` 필드는 프로젝트 루트(`baseDir`)를 기준으로 해석되는 절대 경로도 지원합니다.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // 여기에 내용을 작성하세요
  },
};
```

이렇게 하면 다음 위치에 파일이 생성됩니다:

```
/messages/example.content.json
```

## 로케일별 콘텐츠 선언 파일 자동 생성

`fill` 필드는 **로케일별** 콘텐츠 선언 파일 생성을 지원합니다.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // 여기에 내용을 작성하세요
  },
};
```

이렇게 하면 두 개의 별도 파일이 생성됩니다:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> 이 경우, 객체에 모든 로케일이 포함되어 있지 않으면 Intlayer는 나머지 로케일의 생성을 건너뜁니다.

## 특정 로케일 자동 채우기 필터링

`fill` 필드에 객체를 사용하면 필터를 적용하여 특정 로케일 파일만 생성할 수 있습니다.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // 여기에 내용을 작성하세요
  },
};
```

이렇게 하면 프랑스어 번역 파일만 생성됩니다.

## 경로 변수

`fill` 경로 내에서 변수를 사용하여 생성된 파일의 대상 경로를 동적으로 해결할 수 있습니다.

**사용 가능한 변수:**

- `{{locale}}` – 로케일 코드 (예: `fr`, `es`)
- `{{fileName}}` – 파일 이름 (예: `index`)
- `{{key}}` – 사전 키 (예: `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // 여기에 내용을 작성하세요
  },
};
```

이 코드는 다음 파일들을 생성합니다:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // 여기에 내용을 작성하세요
  },
};
```

이 코드는 다음 파일들을 생성합니다:

- `./index.fr.content.json`
- `./index.es.content.json`

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer로 next-intl이나 i18next JSON 파일을 AI로 자동 번역할 수 있나요?">

네. [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)로 파일을 선언한 다음 `npx intlayer fill`을 실행하세요. 이 명령은 누락된 번역을 해당 라이브러리의 형식으로 작성하고 기존 번역은 유지합니다.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="intlayer fill은 기존 번역을 덮어쓰나요?">

기본적으로는 그렇지 않습니다. `complete` 모드는 각 locale에서 누락된 부분만 채우고 기존 번역은 건너뜁니다. AI가 각 locale의 모든 콘텐츠를 다시 검토하게 하려면 `--mode review`를 전달하세요. 파일 하나를 완전히 보호하려면 해당 콘텐츠 선언에 `fill: false`를 설정하거나, 그 파일을 포함하는 content rule에 설정하세요.

</Question>

<Question title="intlayer fill이 콘텐츠 파일 하나를 건너뛰는 이유는 무엇인가요?">

세 가지를 확인하세요. 파일 또는 해당 content rule에 `fill: false`가 설정되어 있을 수 있습니다. 이전 실행에서 생성된 파일은 metadata에 `filled: true`가 있어 Intlayer가 다시 번역하지 않으므로, 원본 파일을 수정하세요. 마지막으로 이 명령은 로컬 선언 파일만 읽습니다. Studio에서 관리하는 콘텐츠에는 별도의 번역 워크플로가 있습니다.

</Question>

</FAQ>
