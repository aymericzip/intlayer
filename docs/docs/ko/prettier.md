---
createdAt: 2026-11-03
updatedAt: 2026-12-26
priority: 6
title: Prettier x Oxfmt 플러그인 | Intlayer 번역 정렬 및 .value 보정
description: "콘텐츠 선언에서 t(), plural(), enu(), select()의 로케일을 정렬하고, 콘텐츠가 문자열로 사용되는 곳에 .value를 추가해 비주얼 에디터에서도 타입을 유지합니다. Prettier와 oxfmt에서 동작합니다."
keywords:
  - Intlayer
  - Prettier
  - oxfmt
  - bun fmt
  - 서식 지정
  - 번역 정렬
  - 로케일 정렬
  - i18n
  - 국제화
  - plural
  - enumeration
  - select
  - 비주얼 에디터
  - IntlayerNode
slugs:
  - doc
  - prettier
history:
  - version: 9.8.5
    date: 2026-11-22
    changes: "문자열로 사용된 콘텐츠에 .value 추가 기능 도입"
  - version: 9.7.1
    date: 2026-11-03
    changes: "oxfmt 사용법 추가"
author: aymericzip
---

# Prettier x Oxfmt 플러그인

`prettier-plugin-intlayer`는 Prettier가 파일을 포맷할 때마다 두 가지를 수행합니다.

1. **번역을 고정된 순서로 정렬합니다.** diff가 작게 유지되고 병합 충돌이 줄어들며 누락된 로케일을 쉽게 찾을 수 있습니다.
2. **콘텐츠가 문자열로 사용되는 곳에 `.value`를 추가합니다.** 비주얼 에디터를 활성화해도 타입이 유지됩니다. 참고: [문자열로 사용된 콘텐츠](#문자열로-사용된-콘텐츠).

```ts
// 전
t({ en: "Hello", ru: "Привет", fr: "Bonjour", "en-GB": "Hello", ar: "مرحبا" });

// 후
t({ en: "Hello", ar: "مرحبا", "en-GB": "Hello", fr: "Bonjour", ru: "Привет" });
```

## 설치

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

```bash packageManager="npm"
npm install --save-dev prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier-plugin-intlayer
```

Prettier 3 이상이 필요합니다.

프로젝트에서 이미 Prettier를 사용 중인 경우 `intlayer init prettier` 명령을 실행하면 플러그인이 설치되고 설정에 자동으로 추가됩니다.

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

oxfmt는 서드파티 플러그인을 불러올 수 없으므로 정렬은 Prettier를 통해 이루어집니다. oxfmt와 함께 Prettier를 설치하세요. Prettier는 콘텐츠 선언을 정렬하는 데만 사용되며, 프로젝트 포맷은 계속 oxfmt가 담당합니다.

```bash packageManager="npm"
npm install --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier prettier-plugin-intlayer
```

Prettier 3 이상이 필요합니다. `intlayer init`은 이미 Prettier를 사용하는 프로젝트에서만 플러그인을 설정하므로, 아래와 같이 직접 설정하세요.

  </Tab>
  <Tab label="bun fmt" value="bun">

`bun fmt`도 Prettier 플러그인을 불러올 수 없으므로 정렬은 Prettier를 통해 이루어집니다. Bun과 함께 Prettier를 설치하세요. Prettier는 콘텐츠 선언을 정렬하는 데만 사용되며, 프로젝트 포맷은 계속 `bun fmt`가 담당합니다.

```bash
bun add --dev prettier prettier-plugin-intlayer
```

`bun fmt`에는 Bun 1.5 이상이 필요합니다.

  </Tab>
</Tabs>

## 사용법

이 플러그인은 Prettier, [oxfmt](https://oxc.rs/docs/guide/usage/formatter) 및 [`bun fmt`](https://bun.com/docs/format)에서 모두 동작합니다.

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

Prettier 설정 파일에 플러그인을 추가합니다:

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

콘텐츠 선언만 정렬하려면 override를 사용하세요. 이 경우 `.value` 추가는 컴포넌트에 적용되지 않습니다.

```json fileName=".prettierrc.json"
{
  "overrides": [
    {
      "files": "*.content.{ts,tsx,js,jsx,mjs,cjs,json}",
      "options": {
        "plugins": ["prettier-plugin-intlayer"],
        "intlayerSortContentKeys": true
      }
    }
  ]
}
```

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

format 스크립트는 각각 하나의 역할을 가진 두 도구를 실행합니다.

1. **Prettier**가 플러그인을 실행합니다. 첫 번째 glob은 콘텐츠 선언을 정렬하고, 두 번째 glob은 컴포넌트에 `.value`를 추가합니다. 정렬만 원한다면 두 번째 glob을 제거하세요.
2. **oxfmt**는 콘텐츠 선언을 포함한 프로젝트 전체를 포맷합니다.

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && oxfmt"
  }
}
```

이 순서를 지키세요. oxfmt는 Prettier가 작성한 레이아웃을 자체 레이아웃으로 바꾸지만, 객체 키의 순서는 절대 바꾸지 않으므로 정렬된 순서가 유지됩니다.

이 구성에는 몇 가지 제한이 있습니다.

- **저장 시 포맷.** oxfmt로 포맷하는 에디터는 플러그인을 실행하지 않습니다. 대신 `format` 스크립트를 실행하세요.
- **check 모드.** oxfmt로 포맷된 파일에는 `prettier --check`를 사용하지 마세요. 레이아웃이 달라 모든 파일을 보고합니다. CI에서 순서를 확인하려면 `format` 스크립트를 실행하고 변경 사항이 있으면 job을 실패시키세요.

```bash
npm run format && git diff --exit-code
```

  </Tab>
  <Tab label="bun fmt" value="bun">

포맷 스크립트는 플러그인과 함께 Prettier를 실행한 다음, 프로젝트 전체에 `bun fmt`를 실행합니다:

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --plugin=prettier-plugin-intlayer --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && bun fmt"
  }
}
```

플러그인은 `.prettierrc.json`에 넣지 말고 `--plugin`으로 전달하세요. `.oxfmtrc.json`이 없으면 `bun fmt`는 Prettier 설정을 읽으며, 그 설정에 `bun fmt`가 포함하지 않은 플러그인이 나열되어 있으면 파일 포맷을 거부합니다.

이 순서를 지키세요. `bun fmt`는 Prettier가 작성한 레이아웃을 자체 레이아웃으로 바꾸지만, 객체 키의 순서는 절대 바꾸지 않으므로 정렬된 순서가 유지됩니다.

이 구성에는 몇 가지 제한이 있습니다.

- **저장 시 포맷.** `bun fmt`로 포맷하는 에디터는 플러그인을 실행하지 않습니다. 대신 `format` 스크립트를 실행하세요.
- **check 모드.** `bun fmt`로 포맷된 파일에는 `prettier --check`를 사용하지 마세요. 레이아웃이 달라 모든 파일을 보고합니다. CI에서 순서를 확인하려면 `format` 스크립트를 실행하고 변경 사항이 있으면 job을 실패시키세요.

```bash
bun run format && git diff --exit-code
```

  </Tab>
</Tabs>

## 정렬되는 대상

### `t()`: 로케일

고정된(pinned) 로케일이 먼저 옵니다(기본값은 `en`). 나머지 로케일은 알파벳 순서대로 정렬됩니다.

```ts
t({
  en: "Invitation not found",
  ar: "الدعوة غير موجودة",
  de: "Einladung nicht gefunden",
  "en-GB": "Invitation not found",
  fr: "Invitation introuvable",
  "he-IL": "ההזמנה לא נמצאה",
});
```

### `plural()`: CLDR 순서

카테고리는 가장 작은 수량부터 대체값(fallback) 순으로 정렬됩니다: `zero`, `one`, `two`, `few`, `many`, `other`.

```ts
plural({
  zero: "No jobs",
  one: "{{count}} job",
  other: "{{count}} jobs",
});
```

### `enu()`: 오름차순 임계값

조건은 숫자 순으로 정렬된 후 연산자 순(`<1`, `<=1`, `1`, `>=1`, `>1`)으로 정렬됩니다. `fallback`은 마지막에 위치합니다.

```ts
enu({
  "<-1": "Less than minus one car",
  "0": "No cars",
  "2": "Two cars",
  ">=3": "Many cars",
  fallback: "Some cars",
});
```

런타임에서는 먼저 일치하는 조건이 적용됩니다. 플러그인은 모든 수량이 동일한 콘텐츠로 확인될 때에만 새 순서를 적용합니다. 순서가 결과에 영향을 미치는 경우 객체는 작성된 상태 그대로 유지됩니다. 예를 들어 `{ '<1': …, '<=-2.3': … }`에서는 `'<1'` 키가 모든 음수를 처리합니다.

### `select()`: 알파벳 순서

케이스는 알파벳 순서로 정렬되며 `fallback`이 마지막에 배치됩니다.

```ts
select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

`fallback`이나 `other` 키가 없는 경우 마지막 케이스가 fallback으로 사용됩니다. 해당 케이스는 마지막에 유지되고 이전 케이스들만 정렬됩니다.

### `.content.json` 파일

JSON 형태도 동일한 방식으로 정렬됩니다: `{ "$t": { … } }`, 그리고 `$plural`, `$enu`, `$select` 노드도 마찬가지입니다.

### 동일한 번역

`*.content.*` 파일에서 모든 로케일이 같은 문자열을 가진 `t()`는 그 문자열로 바뀝니다. 일반 문자열은 모든 로케일에 제공되므로 결과는 달라지지 않습니다.

```ts
// 전
nextjs: t({ en: "Next.js", fr: "Next.js", es: "Next.js" }),

// 후
nextjs: "Next.js",
```

로케일이 하나뿐이거나, 타입 인자(`t<string>()`), 주석 또는 문자열이 아닌 값을 가진 `t()`는 그대로 유지됩니다. 끄려면 `intlayerCollapseIdenticalTranslations: false`로 설정하세요.

### 콘텐츠 키 (선택 사항)

`intlayerSortContentKeys: true`를 지정하면 플러그인이 딕셔너리 `content`의 키도 모든 중첩 수준에서 알파벳순으로 정렬합니다. 이는 `*.content.*` 파일에만 적용됩니다.

```ts fileName="app.content.ts"
export default {
  key: "app",
  content: {
    description: t({ en: "…", fr: "…" }),
    footer: {
      copyright: "© Intlayer",
      links: [{ href: "/doc", label: t({ en: "Docs", fr: "Docs" }) }],
    },
    title: t({ en: "Hello", fr: "Bonjour" }),
  },
} satisfies Dictionary;
```

정렬은 각 헬퍼 함수(`t`, `plural`, `enu`, `select`, `cond`, `gender`, `md`, `insert`, `nest`, `file`…)를 거쳐 내부 객체까지 적용됩니다. 각 헬퍼 자체의 키 구조는 고유한 순서를 유지합니다. `cond()` 및 `gender()`에 전달된 키는 마지막 키가 fallback 역할을 하므로 순서가 재정렬되지 않습니다. `content`와 같은 수준의 필드(`key`, `title`, `locale`…)는 원래 상태를 유지합니다.

## 문자열로 사용된 콘텐츠

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)를 활성화하면(`editor.enabled: true`) `useIntlayer`나 `getIntlayer`가 반환하는 필드는 문자열이 아니라 렌더링 가능한 노드가 됩니다. 네이티브 요소의 속성에 전달하거나 문자열 메서드를 호출하면 타입 검사를 통과하지 못합니다. 템플릿 리터럴, 문자열 연결, `String()`은 모든 타입을 허용하므로 그대로 유지됩니다. 플러그인은 에디터 활성화 여부와 관계없이 문자열을 담는 `.value`를 추가합니다.

```tsx
// 전
const content = useIntlayer("home");
const upper = content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>;

// 후
const upper = content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>;
```

변경 대상:

- 문자열 메서드: `content.name.toUpperCase()`
- 네이티브 요소의 속성: `<img alt={content.alt} />`

노드를 받을 수 있어 그대로 두는 것:

- JSX 자식: `<h1>{content.title}</h1>`
- 컴포넌트 props: `<Card title={content.title} />`
- 태그드 템플릿: `` html`<h1>${content.title}</h1>` `` (Lit)

이는 콘텐츠 선언이 아니라 컴포넌트에 적용되므로 플러그인이 컴포넌트 파일에서 실행되어야 합니다. 파일의 다른 곳에서 같은 이름이 다시 선언된 변수는 건너뜁니다. Vue와 Svelte 템플릿은 변경되지 않습니다. 자동 수정도 지원하는 [ESLint 규칙 `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)을 사용하세요.

JSX 자식에서는 `.value`를 제거합니다. `<h1>{content.title.value}</h1>`는 `<h1>{content.title}</h1>`가 되어 비주얼 에디터에서 텍스트를 선택할 수 있습니다. React, Next.js, Preact, Solid, React Native에 적용됩니다.

`intlayerNodeValueAccess: false`로 비활성화할 수 있습니다.

## 옵션

| 옵션                                    | 기본값   | 설명                                                                                                      |
| --------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `intlayerPinnedLocales`                 | `["en"]` | `t()`에서 우선적으로 앞에 유지할 로케일 목록. 모든 로케일을 정렬하려면 `[]`를 전달하세요.                 |
| `intlayerSortContentKeys`               | `false`  | `*.content.*` 파일에서 딕셔너리의 콘텐츠 키 및 중첩된 객체도 정렬합니다.                                  |
| `intlayerCollapseIdenticalTranslations` | `true`   | `*.content.*` 파일에서 모든 로케일이 같은 문자열을 가진 `t()`를 그 문자열로 바꿉니다.                     |
| `intlayerNodeValueAccess`               | `true`   | 콘텐츠가 문자열로 사용되는 곳에 `.value`를 추가합니다(`alt={content.alt}`, `content.name.toUpperCase()`). |

## 변경되지 않는 대상

- 스프레드(`...base`), 계산된 키(`[key]`), 메서드 또는 중복 키가 포함된 객체.
- CLDR 카테고리가 아닌 키를 가진 `plural()` 맵.
- 새로운 순서 적용 시 확인되는 콘텐츠가 달라질 수 있는 `enu()` 맵.
- 헬퍼와 이름은 같지만 객체가 아닌 인수가 전달된 함수 호출.

주석은 해당 주석이 속한 키와 함께 이동합니다.

## 지원되는 파서

`babel`, `babel-flow`, `babel-ts`, `typescript`, `flow`, `acorn`, `espree`, `meriyah`, `json`, `json5`, `jsonc`. Vue, Svelte, Astro 파일의 `<script>` 블록도 이 파서들을 통해 포맷됩니다.

> **알려진 제한 사항.** Prettier는 파서당 단 하나의 플러그인만 실행합니다. 다른 플러그인도 JavaScript/TypeScript 파서를 대체하는 경우(예: `prettier-plugin-tailwindcss`), 마지막에 나열된 플러그인만 해당 파일에 적용됩니다. 충돌을 피하려면 override를 사용하여 `prettier-plugin-intlayer`의 범위를 `*.content.*` 파일로 한정하세요. oxfmt에서는 Tailwind 클래스가 내장 `sortTailwindcss` 옵션으로 정렬되므로 이 충돌이 발생하지 않습니다. 이 경우 컴포넌트의 `.value`는 [ESLint 규칙 `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)에 맡기세요.

## 자주 묻는 질문

<FAQ>

<Question title="TypeScript가 `IntlayerNode`를 `string` 타입에 할당할 수 없다고 하는 이유는 무엇인가요?">

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)가 활성화되면 `useIntlayer`는 렌더링 가능한 노드를 반환합니다. 네이티브 속성에 전달하거나 문자열 메서드를 호출할 때는 `.value`로 문자열을 읽으세요:

```tsx
<img alt={content.alt.value} />
```

`prettier-plugin-intlayer`는 포맷 시 이를 추가합니다. Vue와 Svelte 템플릿에서는 `no-node-as-string` ESLint 규칙을 대신 사용하세요.

</Question>

<Question title="Prettier로 번역 키를 정렬하면 앱에 표시되는 내용이 바뀌나요?">

바뀌지 않아야 합니다. `t()` 안의 locale 순서와 `select()` 안의 case 순서는 Intlayer가 선택하는 값에 영향을 주지 않으며, `enu()` 조건은 각 수량이 여전히 같은 콘텐츠로 해석되는 경우에만 재정렬됩니다. `.value` rewrite는 컴포넌트 코드를 수정하므로 첫 diff를 검토하세요.

</Question>

<Question title="CI에서 번역이 정렬되어 있는지 어떻게 확인하나요?">

Prettier만 사용한다면 설정에 플러그인을 추가하고 `prettier --check`를 실행하세요. 정렬되지 않은 locale을 포함해, 파일이 다시 작성되어야 하면 실패합니다:

```bash
npx prettier --check "**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}"
```

oxfmt나 `bun fmt`를 사용한다면 `format` 스크립트를 실행한 뒤 `git diff --exit-code`를 실행하세요.

</Question>

</FAQ>
