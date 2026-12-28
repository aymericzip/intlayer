---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "콘텐츠 규칙: Intlayer가 번역을 읽고 쓰는 위치"
description: "콘텐츠 규칙으로 콘텐츠 위치를 설정하세요: .content 파일, next-intl, i18next, vue-i18n, react-intl, Lingui 메시지 파일, 추출 대상, AI fill 대상."
keywords:
  - 콘텐츠 규칙
  - 설정
  - 메시지 파일
  - next-intl
  - i18next
  - Lingui
  - 컴파일러
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "규칙의 `content`로 `.content` 확장자를 `.i18n.ts`처럼 변경할 수 있습니다. `system.excludedPath`를 대체하는 `exclude`를 규칙에 추가하며, 가장 구체적인 규칙이 제외 대상을 결정. `code`로 프로젝트 밖이나 패키지 안의 코드를 지정할 수 있으며 `system.codeDir`를 대체. `content.contentDir`, `compiler.output`, `dictionary.fill`, sync 플러그인을 대체하는 콘텐츠 규칙 추가"
author: aymericzip
---

# 콘텐츠 규칙

`intlayer.config.ts`의 `content` 필드는 콘텐츠가 어디 있는지 Intlayer에 알려줍니다. v9의 `content.contentDir`, `compiler.output`, `dictionary.fill`, `syncJSON` / `syncPO` 플러그인을 대체합니다.

각 규칙은 최대 세 가지 질문에 답합니다:

- **`code`**: [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)나 `intlayer extract`가 문자열을 추출할 때 어떤 컴포넌트에 적용되나요?
- **`content`**: 그 컴포넌트의 콘텐츠는 어디에 있나요, 또는 어떤 파일을 읽어야 하나요?
- **`fill`**: AI 번역은 어디로 가나요?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="AI가 검사하고 채워 주는 i18n JSON 파일" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 목차

<TOC/>

## 규칙이 필요 없을 수도 있습니다

`content`가 없으면 Intlayer는 프로젝트의 모든 `.content.*` 파일(`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…)을 읽고, 컴파일러는 각 컴포넌트 옆에 `./{{fileName}}.content.ts`를 작성합니다(TypeScript가 없는 프로젝트에서는 `.content.js`).

`.content.*` 파일은 어떤 규칙을 추가하든 읽힙니다. 단, 규칙이 [확장자를 변경](#확장자-변경)하거나 [검색 위치를 제한](#레시피)하는 경우는 예외입니다. `node_modules`, 빌드 출력(`dist`, `build`, `.next`…), 테스트 파일은 기본적으로 제외됩니다.

## 디자인 시스템 추가

프로젝트 밖에 있는 디자인 시스템의 컴포넌트를 사용하려면 해당 코드를 지정하는 규칙을 추가하세요. 프로젝트의 나머지 부분은 기본 동작을 유지합니다.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

디자인 시스템 컴포넌트 옆의 `.content` 파일도 읽히며, 컴파일러는 그 옆에 콘텐츠를 추출합니다. 설치된 패키지도 같은 방식으로 동작합니다: `{ code: "@my-org/design-system/dist/**" }`. `dist`나 `node_modules`로 컴파일된 `.content` 파일은 읽지 않으므로 딕셔너리가 두 번 선언되지 않습니다.

## 확장자 변경

프로젝트 전체를 다루는 규칙을 사용하면 콘텐츠 파일 이름을 `.content.ts` 대신 `.i18n.ts`로 지정할 수 있습니다:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

이 규칙은 기본 동작을 대체합니다. 모든 `.i18n.*` 파일(`.i18n.ts`, `.i18n.json`, `.i18n.md`…)이 읽히고, 컴파일러는 `.i18n.ts` 파일을 작성하며, `.content.*` 파일은 더 이상 읽히지 않습니다. 규칙을 추가할 때 기존 파일의 이름을 변경하세요.

`src/shop/**`처럼 더 좁은 `code`를 사용하면, 프로젝트의 `.content.*` 파일에 더해 해당 폴더의 `.i18n.*` 파일도 읽힙니다.

경로가 `.json` 또는 `.po`로 끝나는 규칙은 확장자 앞에 무엇이 오든 메시지 파일을 나타냅니다. 단, `.content.json`은 콘텐츠 파일로 유지됩니다. `./{{key}}.i18n.json`에는 메시지만 담깁니다. 형식을 열어 두려면 `./{{fileName}}.i18n.{{format}}`으로 작성하세요.

## 파일 제외

`exclude`는 규칙의 코드와 콘텐츠에서 제외할 경로를 나열합니다. 없으면 기본 목록이 적용됩니다.

```ts fileName="intlayer.config.ts"
content: [
  // 프로젝트의 나머지 부분
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // 디자인 시스템은 기본 목록을 유지
  { code: "../../packages/design-system/src/**" },
],
```

- `exclude`를 설정하면 해당 규칙의 기본 목록을 대체합니다.
- `code`가 없는 규칙은 프로젝트의 나머지 부분에서 제외할 것을 설정합니다.
- `.gitignore`처럼 이름(`generated`)은 모든 깊이에 적용되고, 경로(`src/legacy/**`)는 프로젝트 루트 기준으로 적용됩니다.
- `code` 또는 `content` glob이 시작되는 폴더는 제외된 폴더 안에 있어도 읽습니다(`node_modules/@my-org/ui`). 제외는 그 아래에 적용됩니다.
- 여러 규칙이 파일과 일치하면 가장 구체적인 규칙이 적용되고 그 `exclude`가 결정합니다. 더 넓은 규칙이나 프로젝트의 나머지 부분은 제외된 파일을 다시 가져오지 않습니다.
- 폴더를 따로 다루려면 전용 규칙을 지정하세요. `{ code: "src/**", exclude: ["src/admin"] }`에 `{ code: "src/admin/public/**" }`를 추가하면 그 폴더가 다시 포함됩니다.
- `code`는 `!` 패턴을 허용하지 않습니다: 해당 경로는 `exclude`에 나열하세요.

## 허용되는 형태

| 작성하는 내용             | Intlayer가 읽는 것  |
| ------------------------- | ------------------- |
| 없음                      | 기본 동작           |
| `{ format: 'next-intl' }` | 규칙 하나           |
| `[{ … }, { … }]`          | 여러 규칙           |
| `[]`                      | `.content.*` 파일만 |

프로젝트의 `content`는 [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)의 것을 대체합니다. 확장하려면 preset을 import하고 그 배열을 spread하세요.

## 규칙 필드

| 필드        | 설명                                                                                                                | 기본값                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `code`      | 추출된 콘텐츠가 이 규칙을 따르는 컴포넌트의 glob(또는 glob 목록). 프로젝트 밖이나 패키지 안에 있어도 됩니다.        | 없음: 규칙은 읽기만 함        |
| `content`   | 콘텐츠의 경로 또는 glob.                                                                                            | `format`의 관례               |
| `fill`      | AI 번역이 갈 위치. `false`는 규칙 전체 또는 특정 로케일의 fill을 끕니다.                                            | `content` 또는 같은 파일      |
| `key`       | 딕셔너리 키. 예: `` ({ key }) => `shop-${key}` `` 또는 `'common'`.                                                  | 컴포넌트 이름을 따름          |
| `format`    | 파일을 작성할 대상 라이브러리: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`. | `intlayer`                    |
| `locale`    | 경로에 `{{locale}}`이 없는 파일의 로케일.                                                                           | `defaultLocale`               |
| `readOnly`  | 이 파일을 절대 다시 쓰지 않음. 이 경우 번역에는 `fill` 경로가 필요합니다.                                           | `false`                       |
| `priority`  | 여러 소스가 같은 키를 선언할 때의 병합 순서.                                                                        | `0`                           |
| `name`      | 로그와 Studio에 표시되는 소스 이름.                                                                                 | `content source 1`: 해당 위치 |
| `splitKeys` | 파일의 각 최상위 키를 별도 딕셔너리로 할지 여부. `'key-prefix'`는 Lingui id를 첫 번째 세그먼트로 나눕니다.          | `format`의 관례               |
| `exclude`   | 규칙의 코드와 콘텐츠에서 제외할 경로. 설정하면 기본 목록을 대체합니다.                                              | `node_modules`, 빌드, 테스트  |

## 경로와 변수

경로는 함수 또는 `{{variable}}` 템플릿입니다. 둘은 동등합니다. TypeScript에서는 함수를 권장합니다: 변수에 타입이 있습니다.

<Tabs>
  <Tab label="함수(TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="템플릿(JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

`src/pages/home/HeroBanner.tsx`의 값:

| 변수                 | 값               | `key`에서 |
| -------------------- | ---------------- | --------- |
| `componentName`      | `HeroBanner`     | 예        |
| `fileName`           | `heroBanner`     | 예        |
| `key`                | `hero-banner`    | 예        |
| `componentDirPath`   | `src/pages/home` | 예        |
| `componentFileName`  | `HeroBanner`     | 예        |
| `componentExtension` | `.tsx`           | 예        |
| `componentFormat`    | `ts`             | 예        |
| `locale`             | `fr`             | 아니요    |
| `extension`          | `.content.ts`    | 아니요    |
| `format`             | `ts`             | 아니요    |

`format: 'i18next'`에서는 템플릿이 `{{lng}}`와 `{{ns}}`도 받습니다.

경로의 시작점:

| 경로의 시작   | `code`가 있는 규칙 | `code`가 없는 규칙 |
| ------------- | ------------------ | ------------------ |
| `./`, `../`   | 컴포넌트 폴더      | 프로젝트 루트      |
| `/` 또는 없음 | 프로젝트 루트      | 프로젝트 루트      |

메시지 파일의 경로 함수는 변수만 보간해야 합니다: Intlayer는 파일 경로에서 키를 거꾸로 읽어냅니다.

## 규칙이 겹칠 때

규칙의 순서는 상관없습니다: 가장 정밀한 규칙이 적용됩니다. Intlayer는 리터럴 세그먼트 수, 리터럴 문자 수, 그다음 `**`와 와일드카드가 적은 순으로 비교합니다.

| 파일                      | 규칙                                                  | 적용됨                    |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

두 규칙의 정밀도가 정확히 같으면 마지막 규칙이 적용되고 Intlayer가 경고합니다. 파일에 어떤 규칙이 적용되는지와 그 이유를 보려면:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## 형식

`format`은 메시지 구문, 파일을 딕셔너리로 나누는 방식, 기본 경로를 정합니다:

| `format`                 | 구문             | 딕셔너리 하나의 단위                                                  | `content` 기본값                       |
| ------------------------ | ---------------- | --------------------------------------------------------------------- | -------------------------------------- |
| 없음, `.content.*`       | intlayer         | 파일 하나                                                             | `./{{fileName}}.content.ts`            |
| `next-intl`(및 use-intl) | ICU              | 최상위 키                                                             | `/messages/{{locale}}.json`            |
| `react-intl`             | ICU              | id의 첫 번째 세그먼트                                                 | `/src/i18n/{{locale}}.json`            |
| `i18next`(react-, next-) | i18next          | 파일 하나(namespace)                                                  | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n`(및 Nuxt)      | vue-i18n         | `{{key}}`가 있으면 파일 하나, 없으면 최상위 키                        | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                 | ICU 또는 gettext | 카탈로그 전체                                                         | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`              | ICU, gettext     | `{{key}}`가 있으면 파일 하나, 없으면 최상위 키(`icu`) 또는 파일(`po`) | 없음: `content`를 설정하세요           |

라이브러리 이름을 딴 형식은 약속입니다: Intlayer가 쓴 파일을 라이브러리가 Intlayer 없이 읽고, 빠진 번역은 빠진 채로 두어 라이브러리의 fallback이 적용되며, Intlayer 메타데이터는 추가되지 않습니다.

메시지 파일은 TypeScript나 JavaScript로도 작성할 수 있습니다. 기본 export 또는 export된 객체 하나를 사용합니다:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer는 파일에 작성된 메시지를 수정하고 import, 타입, `as const`, 주석 등 나머지 코드는 그대로 유지합니다. 경로에 로케일이 포함되거나 규칙에 `locale`이 설정되어야 합니다. 파일이 import하거나 계산하는 메시지는 읽을 수 있지만 변경하면 오류가 발생합니다. `/messages/${locale}/${key}.ts`처럼 메시지가 담긴 파일을 규칙에 지정하세요. 이때 각 `index.ts`는 제외됩니다.

라이브러리가 읽을 수 없는 콘텐츠는 대략적으로 쓰지 않고 오류가 됩니다. Intlayer는 딕셔너리, 필드, 대안을 알려줍니다. 각 라이브러리로 직접 검증했습니다:

| 콘텐츠                          | ICU (next-intl, react-intl) | Lingui                       | vue-i18n | i18next |
| ------------------------------- | --------------------------- | ---------------------------- | -------- | ------- |
| 텍스트, `insert()`, `md()`      | 예                          | 예                           | 예       | 예      |
| 태그가 있는 `html()`            | 예(rich text)               | 예(원문 그대로, `<Trans>`용) | 예       | 예      |
| 속성이 있는 `html()`            | 아니요                      | 예                           | 예       | 예      |
| `count`에 대한 `plural()`       | 예                          | 예                           | 예       | 예      |
| 리터럴 `#`가 있는 `plural()`    | 예                          | 아니요                       | 예       | 예      |
| 다른 변수에 대한 `plural()`     | 예                          | 예                           | 예       | 아니요  |
| 정확한 숫자의 `enu()`           | 예                          | 예                           | 예       | 아니요  |
| 범위(`<=3`)의 `enu()`, `cond()` | 아니요                      | 아니요                       | 아니요   | 아니요  |
| `gender()`, `select()`          | 예                          | 예                           | 아니요   | 예      |
| 필드의 `nest()`                 | 아니요                      | 아니요                       | 아니요   | 예      |
| `plural()` 주변의 텍스트(배열)  | 예                          | 예                           | 아니요   | 아니요  |
| 숫자, 불리언                    | 아니요                      | 아니요                       | 아니요   | 예      |

추출된 텍스트는 대상 구문에 맞게 escape됩니다(ICU에서는 `{`, `}`, `'`, `<`, vue-i18n에서는 `{`, `}`, `@`, `|`). i18next에는 `{{`와 `$t(`에 대한 escape가 없어서, 추출은 거기서 멈추고 `intlayer-ignore-next-line` 주석을 제안합니다.

## 레시피

<Tabs>
  <Tab label="기존 라이브러리">

라이브러리의 메시지 파일은 그대로 두세요. 형식의 기본 경로가 적용됩니다:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="사용자 정의 경로">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

i18next의 `loadPath`는 URL입니다: `/locales/…`는 대개 파일 `/public/locales/…`입니다.

  </Tab>
  <Tab label="점진적 마이그레이션">

기존 파일은 그대로 두고, 새 코드는 `.content` 파일로 옮깁니다:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="next-intl로 추출">

컴파일러는 각 컴포넌트를 `messages/{{locale}}.json`의 키로 작성합니다:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

더 많은 사례:

```ts
// 영역마다 JSON 하나, bundle에서는 여전히 컴포넌트마다 딕셔너리 하나
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// 추출을 쓰는 Lingui, id의 첫 번째 세그먼트로 분할
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// 각 컴포넌트 옆에 로케일마다 JSON 하나
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// 읽기 전용 소스, 번역은 다른 곳에 작성
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// .content 파일을 검색할 위치 제한(v9의 `contentDir`)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## 콘텐츠가 작성되는 위치

작성하는 모든 도구(컴파일러, `intlayer extract`, `intlayer fill`, `intlayer pull`, 비주얼 에디터, VS Code 확장)는 같은 규칙을 따릅니다:

- 기존 키는 그 키를 선언한 파일에 다시 작성됩니다.
- 컴포넌트에서 추출된 새 키는 가장 정밀한 규칙의 `content`로 갑니다.
- 번역은 `.content` 파일의 `fill`, 그다음 규칙의 `fill`, `{{locale}}`에 의존하면 `content`, 그 외에는 같은 파일로 갑니다.

파일은 키 순서, 평면 또는 중첩 형태, 들여쓰기, `$schema`, 주석을 유지합니다. 공유 파일에서는 바뀐 키만 다시 작성됩니다.

## v9에서 마이그레이션

TypeScript, JavaScript, JSON 설정을 명령 하나로 패키지 업그레이드와 함께 마이그레이션하세요:

```bash
npx intlayer@latest upgrade
```

패키지가 이미 v10이라면 `npx intlayer config migrate`는 설정만 마이그레이션합니다. `content`가 없는 설정에는 규칙이 필요 없습니다: 기본적으로 모든 `.content.*` 파일을 읽습니다.

| v9                               | v10                                                |
| -------------------------------- | -------------------------------------------------- |
| `content.contentDir`             | `code` 없이 glob을 쓴 규칙                         |
| `content.fileExtensions`         | 제거됨: 모든 확장자를 읽음                         |
| `content.codeDir`                | `code`가 있는 규칙, 예: `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | 규칙의 `exclude`                                   |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`               |
| `compiler.output`                | `{ code: '**/*', content }`                        |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``            |
| `compiler.noMetadata`            | 제거됨: 메시지 파일에는 메타데이터가 없음          |
| `dictionary.fill`                | 규칙의 `fill`                                      |
| `syncJSON({ source, format })`   | `{ content, format }`                              |
| `syncPO({ source })`             | `.po` 경로를 쓴 `{ content }`                      |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                      |
| 플러그인의 `location`            | `name`                                             |

sync 플러그인은 v10에서도 경고와 함께 동작하며, 향후 버전에서 제거됩니다. [v10 릴리스 노트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v10.md)를 참고하세요.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer compiler가 추출한 문자열을 next-intl이나 i18next JSON 파일에 기록할 수 있나요?">

네. `content: { code: "src/**/*.tsx", format: "next-intl" }`처럼 `code` glob과 라이브러리 `format`을 지정한 content rule을 추가하세요. 그러면 컴파일러와 `intlayer extract`가 해당 컴포넌트의 문자열을 그 라이브러리의 메시지 파일에 기록하며, 라이브러리는 Intlayer 없이도 이를 읽을 수 있습니다. `code` glob이 없으면 그 파일에는 아무것도 추출되지 않습니다.

</Question>

<Question title="Intlayer가 stories나 legacy 폴더를 스캔하지 않게 하려면 어떻게 하나요?">

규칙의 `exclude` 필드에 나열하세요. `exclude`를 설정하면 기본 목록이 대체되므로, `node_modules`, 빌드 폴더, 테스트 파일처럼 여전히 필요한 기본값도 다시 적어야 합니다:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="content rule을 추가한 후 .content.ts 파일이 무시되는 이유는 무엇인가요?">

`code: "**/*"`와 함께 `./${componentName}.i18n.ts`처럼 다른 확장자를 지정하면서 프로젝트 전체를 다루는 규칙은 기본 동작을 대체하므로 `.content.*` 파일을 더 이상 읽지 않습니다. 파일 이름을 바꾸거나 `code` glob을 한 폴더로 좁히세요. 규칙의 `exclude`도 확인하고, `npx intlayer config explain <file>`을 실행해 어떤 규칙이 적용되는지 확인하세요.

</Question>

</FAQ>

## 관련 문서

- [설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)
- [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [자동 fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/autoFill.md)
- [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat)
