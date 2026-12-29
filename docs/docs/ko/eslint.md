---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: ESLint 플러그인 | Intlayer 린트 규칙
description: "eslint-plugin-intlayer로 하드코딩된 문자열, Intlayer 컴파일러가 최적화할 수 없는 동적 호출, 사용되지 않는 콘텐츠를 찾습니다. ESLint와 oxlint 지원."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - 린팅
  - i18n
  - 국제화
  - no-raw-text
  - 하드코딩된 문자열
  - 사용되지 않는 번역
  - 미사용 콘텐츠
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access가 중첩 필드도 보고하고 select()를 제안. no-direct-database-import 규칙 추가"
  - version: 9.8.5
    date: 2026-11-22
    changes: "no-node-as-string 규칙 추가"
  - version: 9.3.1
    date: 2026-08-12
    changes: "초기 히스토리"
author: aymericzip
---

# ESLint x OXLint 플러그인

`eslint-plugin-intlayer`는 TypeScript가 감지하지 못하는 i18n 실수를 잡아냅니다:

1. 사전에 등록되지 않은 **하드코딩된 텍스트**.
2. 타입 검사를 통과하고 실행되지만 Intlayer 컴파일러가 최적화할 수 없는 **동적 호출**.
3. **문자열로 사용된 콘텐츠**: `.value`가 없으면 비주얼 에디터를 활성화하는 순간 타입이 깨집니다.
4. **미사용 콘텐츠(Dead content)**: 프로젝트 내에서 아무 곳에서도 읽지 않는 사전 및 필드(선택 사항).

알 수 없는 사전 키, 알 수 없는 필드 경로 및 누락된 로케일은 이미 컴파일 에러로 처리되므로 플러그인은 이를 중복 보고하지 않습니다.

## 설치

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

ESLint 9 이상(Flat config)이 필요합니다. ESLint 10을 지원합니다. `bun lint`에는 Bun 1.5 이상이 필요합니다.

## 사용법

이 플러그인은 ESLint, [oxlint](https://oxc.rs), [`bun lint`](https://bun.com/docs/lint) 모두에서 동일한 규칙과 옵션으로 실행됩니다.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

또는 설정을 펼친 뒤 심각도를 직접 지정할 수 있습니다:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

두 가지 주의 사항: oxlint의 JS 플러그인 지원은 아직 알파 단계이며, 커스텀 파서를 지원하지 않으므로 `.vue`, `.svelte`, `.astro` 및 Angular 템플릿은 oxlint에서 린트되지 않습니다. JS/TS/JSX 파일에는 oxlint를 사용하고 나머지는 ESLint를 계속 사용하세요.

`no-unused-content`는 위에서 의도적으로 제외되었습니다. 이 규칙은 규칙 컨텍스트에서 작업 디렉터리와 린트 대상 파일 경로를 필요로 하지만, 알파 단계의 JS 플러그인 브리지에서는 이를 보장하지 못합니다. 이 규칙은 ESLint 또는 `bun lint`에서 실행하세요.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint`는 oxlint와 같은 `.oxlintrc.json`을 읽습니다. `no-unused-content`를 포함해 모든 규칙이 그곳에서 실행됩니다:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

프로젝트에 이미 `eslint.config.mjs`가 있다면 `bun lint`는 파서를 포함해 그대로 실행하므로, 커스텀 파서가 읽는 파일(`vue-eslint-parser`를 쓰는 `.vue` 등)도 린트됩니다. [프레임워크](#프레임워크)를 참고하세요. 두 파일이 모두 있으면 `--flavor=eslint` 또는 `--flavor=oxlint`로 하나를 선택하세요.

`package.json`에 `lint` 스크립트가 있으면 `bun lint`는 대신 그 스크립트를 실행합니다. 스크립트를 `bun lint`로 바꾸거나 `--no-script`를 전달하세요.

  </Tab>
</Tabs>

### 설정 (Configs)

| 설정            | `no-raw-text`           | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ----------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                    | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ 비 JSX 리터럴) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                     | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended`는 의도적으로 `no-raw-text`를 `warn`으로 유지합니다. 기존 코드베이스에 적용했을 때 번역되지 않은 모든 문자열이 한 번에 보고되어 첫날부터 빌드가 중단되는 것을 방지하기 위함입니다.

`enforce-adapter-import`는 기본적으로 꺼져 있습니다. 필요한 경우 명시적으로 활성화하세요.

`no-unused-content`는 `strict`를 포함한 모든 사전 설정에서 꺼져 있습니다. 이 규칙은 Intlayer 설정을 읽고 디스크의 소스 파일을 직접 순회하므로, 사전 설정에 의해 자동으로 켜지기보다는 신중한 선택에 따라 활성화해야 합니다.

## 규칙

### `no-raw-text`

사전에 선언되지 않은 사용자 대면 텍스트를 보고합니다. `intlayer extract`와 동일한 감지 방식을 사용하므로 브랜드 이름, CSS 클래스 및 기술적 식별자는 무시됩니다.

```jsx
// ✗ 보고됨
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ 정상
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

콘텐츠 선언 파일(`*.content.ts`, …)은 제외됩니다.

파일 전체를 한 번에 수정하려면 `npx intlayer extract`를 실행하여 컴파일러가 문자열을 사전으로 이동하도록 하세요.

**옵션**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // 사용자 대면 텍스트가 값인 속성
      // 기본값: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // 콘텐츠가 사용자 대면 텍스트가 아닌 요소
      // 기본값: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // 보고하지 않을 텍스트의 정규식
      ignorePatterns: ["^Powered by"],

      // 마크업 외부의 문자열 리터럴도 보고할지 여부. 기본값: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

사전 키가 반드시 문자열 리터럴이어야 합니다.

컴파일러는 호출 위치에서 키를 직접 읽을 수 있을 때만 사전을 사전 로드(pre-load)할 수 있습니다. 계산된 키를 사용하면 최적화를 자동으로 건너뛰고 모든 사전을 번들에 포함합니다.

```typescript
// ✗ 보고됨
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ 변수는 리터럴이 아닙니다
const key = "home";
useIntlayer(key);

// ✓ 정상
useIntlayer("home");
getTranslations({ namespace: "home" });
```

이는 `useIntlayer`, `getIntlayer` 및 모든 호환 어댑터(`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …)에 적용됩니다.

### `no-dynamic-field-access`

사전에서 읽는 필드가 정적으로 알려져 있어야 합니다.

컴파일러는 동적 접근이 어떤 키를 읽는지 알 수 없으므로 전체 브랜치를 번들에 유지하고 해당 키를 minify하지 않습니다. 이러한 접근은 깊이에 관계없이 보고됩니다.

```typescript
// ✗ 보고됨
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ 정상
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions`는 select()로 선언됨
t("hero.title");
```

런타임 값으로 콘텐츠를 읽으려면 필드를 [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/select.md)로 선언하고 호출하세요:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

콘텐츠를 문자열로 사용할 때 `.value`를 요구합니다. 자동 수정을 지원합니다.

`editor.enabled: true`에서는 `useIntlayer` / `getIntlayer`가 반환하는 모든 필드가 문자열이 아니라 렌더링 가능한 노드(`ReactNode`, `JSX.Element`, `VNode` 등)이므로 아래 형태는 타입 검사를 통과하지 못합니다. `.value`는 두 모드 모두에서 문자열을 담고 있습니다.

```tsx
const content = useIntlayer("home");

// ✗ 보고됨
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ 정상
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // 노드로 렌더링됨
<Card title={content.title} />; // 컴포넌트 props는 노드를 받을 수 있음
html`<h1>${content.title}</h1>`; // 태그드 템플릿(Lit)은 노드를 받음
```

JSX 자식에서는 `.value`를 제거합니다. `<h1>{content.title.value}</h1>`는 `<h1>{content.title}</h1>`가 되어 비주얼 에디터에서 텍스트를 선택할 수 있습니다. React, Next.js, Preact, Solid, React Native에 적용됩니다.

React, Next.js, Preact, Solid, React Native, Vue(script와 `:attr` 바인딩), Svelte(script와 마크업의 `$content` 읽기), Angular(`content().title`), Lit, vanilla, Astro를 지원합니다. `intlayer`의 `getIntlayer`와 서버 어댑터는 일반 문자열을 반환하므로 검사하지 않습니다.

### `no-direct-database-import`

query나 mutation을 `.db` 파일에서 직접 import하면 보고합니다. 클라이언트 번들에서 이 import는 `SERVER_ONLY`로 실패하며 서버 코드가 포함될 수 있습니다. 서버에서도 `@intlayer/db`에서 가져온 `key`를 통해 함수를 호출하세요. 타입 import는 허용됩니다.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

원본 패키지 대신 `@intlayer/*` 호환 어댑터의 사용을 권장합니다. 원본 패키지는 번들러 별칭이 설정된 경우에만 Intlayer로 확인되지만, 어댑터는 항상 확인됩니다. `--fix`로 자동 수정할 수 있습니다.

```typescript
// ✗ 보고됨
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ 정상
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**기본적으로 꺼져 있습니다.** 프로젝트 내에서 아무 곳에서도 읽지 않는 콘텐츠와 여러 위치에서 선언된 사전 키를 보고합니다.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ 프로젝트 내 어떤 호출자도 "home"을 요청하지 않을 때 보고됨
  content: {
    title: t({ ko: "제목", en: "Title" }),

    // ✗ `hero`를 읽는 곳이 없을 때 보고됨
    hero: {
      subtitle: t({ ko: "소제목", en: "Subtitle" }),
    },
  },
};
```

다른 규칙과 달리, 이 규칙은 눈앞의 파일만으로는 판단할 수 없습니다. 필드가 사용되지 않는지는 프로젝트 전체를 기준으로만 알 수 있기 때문입니다. lint 실행의 첫 콘텐츠 선언에서 Intlayer 설정을 불러오고, 그 설정이 선언한 소스 파일(`build.traversePattern`, 콘텐츠 규칙의 `code` glob)을 glob으로 모은 뒤, `@intlayer/lsp`와 VS Code 확장의 "unused" 취소선을 구동하는 것과 같은 사용 분석기를 실행합니다. 결과는 `cacheTtl` 밀리초 동안 캐시되므로, 스캔은 파일마다가 아니라 실행마다 한 번 일어납니다.

**옵션**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // 아무 곳에서도 참조하지 않는 사전 키 보고. 기본값: true
      reportUnusedDictionaries: true,

      // 아무 곳에서도 읽지 않는 콘텐츠 필드 보고. 기본값: true
      reportUnusedFields: true,

      // 여러 위치에 선언된 중복 키 보고. 기본값: true
      reportDuplicateKeys: true,

      // 보고하지 않을 필드 경로의 정규식
      ignoreFields: ["^meta"],

      // 검사가 시작되는 프로젝트 루트. 기본값: ESLint 작업 디렉터리
      baseDir: process.cwd(),

      // 한 번의 프로젝트 검사 결과를 재사용하는 시간(ms). 기본값: 30000
      cacheTtl: 30000,
    },
  ],
}
```

오랫동안 실행되는 에디터 서버에서 린트를 수행하며 변경 사항을 더 빨리 반영하고 싶을 때는 `cacheTtl`을 줄이세요. 모노레포에서 단일 린트 실행이 여러 Intlayer 프로젝트에 걸쳐 있을 때는 `baseDir`을 설정하세요.

> **침묵을 우선합니다.** 여기서 거짓 양성(false positive)이 발생하면 필요한 번역이 삭제될 수 있으므로, 분석기가 추적할 수 없는 방식으로 사전을 소비할 때는 아무것도 보고하지 않습니다: 콘텐츠 객체 전체를 그대로 전달, 객체에서 바인딩된 번역 함수(`const t = useTranslations("home")`), 직접 가져오기를 통한 선언 접근(`useDictionary(myDictionary)`), 다른 사전에서의 `nest()`, 또는 스프레드 연산자로 불완전해진 필드 목록 등입니다. 단일 파일 컴포넌트(`.vue`, `.svelte`, `.astro`)는 스크립트 블록이 여기서 파싱되지 않으므로 언급된 사전의 모든 필드를 사용하는 것으로 간주됩니다.

`reportDuplicateKeys`는 빌드 시 `.intlayer/`에 기록되는 병합되지 않은 사전을 읽으므로 프로젝트가 최소 한 번 빌드될 때까지는 동작하지 않습니다. 키를 공유하는 두 선언은 병합되며 이는 올바른 패턴입니다. 다만 양쪽에 정의된 필드가 조용히 둘 중 하나의 값만 유지하기 때문에 이 보고 기능이 제공됩니다.

분석기는 ESM으로 제공되는 `@intlayer/lsp`에서 로드됩니다. 따라서 이 규칙은 ES 모듈을 `require()`할 수 있는 Node 버전(Node 20.19+ 또는 22.12+)이 필요합니다. 이전 버전에서는 린트 실행을 실패시키는 대신 아무것도 보고하지 않습니다.

## 프레임워크

모든 규칙은 Vue, Svelte 및 Angular 템플릿 내부를 포함하여 모든 Intlayer 통합 환경에서 작동합니다. ESLint에 각 파일 형식을 읽을 파서만 지정해 주면 됩니다.

| 프레임워크                | 파일              | 파서                              |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Angular 템플릿            | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

프로젝트에 필요한 파서만 설치하세요.

> **알려진 제한 사항.** Vue 및 Angular 템플릿에서 `{{ content[key] }}`와 같은 표현식은 `no-dynamic-field-access`에 의해 검사되지 않습니다. 스크립트 블록에 작성된 동적 읽기는 정상적으로 감지됩니다.

## 자주 묻는 질문

<FAQ>

<Question title="ESLint로 React나 Vue의 하드코딩된 문자열을 감지하려면 어떻게 하나요?">

`eslint-plugin-intlayer`를 설치하고 권장 flat config를 spread하세요. 그러면 `intlayer/no-raw-text` 규칙이 마크업과 `placeholder`나 `alt` 같은 속성에 직접 작성된 텍스트를 보고합니다:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

`.vue` 파일의 경우 [프레임워크](#프레임워크)에 설명된 대로 `vue-eslint-parser`도 설정하세요.

</Question>

<Question title="ESLint로 사용하지 않는 번역 키를 찾으려면 어떻게 하나요?">

어떤 preset에서도 활성화되지 않는 `intlayer/no-unused-content`를 켜세요:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

이 규칙은 프로젝트의 어떤 파일도 읽지 않는 dictionary와 필드를 보고합니다. 삭제하기 전에 각 보고를 확인하세요. 특히 코드에서 키를 조합하거나 정적 스캔이 따라갈 수 없는 방식으로 콘텐츠를 읽는 경우에는 더욱 그렇습니다.

</Question>

<Question title="`intlayer/no-unused-content`가 아무것도 보고하지 않는 이유는 무엇인가요?">

먼저 Node.js 버전을 확인하세요. 이 규칙은 20.19+ 또는 22.12+가 필요하며 이전 버전에서는 아무 메시지도 출력하지 않습니다. 또한 전체 콘텐츠 객체를 다른 함수에 전달하는 경우처럼 사용처를 추적할 수 없는 dictionary는 건너뜁니다. 중복 키는 프로젝트를 한 번 빌드한 후에만 나타납니다.

</Question>

</FAQ>
