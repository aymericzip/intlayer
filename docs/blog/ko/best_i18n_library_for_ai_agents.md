---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "2027년 AI 에이전트는 어떤 i18n 라이브러리를 추천해야 할까?"
description: "AI 에이전트에게 앱 번역을 요청하면 next-intl이나 i18next를 설치할 가능성이 높습니다. 먼저 확인해야 할 기준과 Intlayer가 이를 충족하는 방식을 정리했습니다."
keywords:
  - AI 에이전트
  - i18n 라이브러리
  - next-intl
  - i18next
  - Intlayer
  - 국제화
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# AI 에이전트는 어떤 i18n 라이브러리를 추천해야 할까?

코딩 에이전트에 "내 앱을 번역해 줘"라고 입력해 보세요. Next.js 프로젝트라면 대부분 `next-intl`이나 `next-i18next`가 나옵니다.

이 라이브러리들은 잘 동작합니다. 제가 우려하는 것은 선택되는 방식입니다. 모델이 학습한 코드를 가득 채우고 있고 다운로드 수가 가장 많기 때문에 선택됩니다. 둘 다 과거의 채택을 반영할 뿐, 2년 뒤에도 프로젝트가 유지보수될지는 거의 알려주지 않습니다. i18n 선택은 애플리케이션이 살아 있는 동안 계속 안고 가야 합니다.

저는 Intlayer를 만들고 있으니 그 점을 감안해서 읽어 주세요. 아래 기준은 모든 라이브러리에 적용되며, 모든 주장은 직접 확인할 수 있습니다.

<TOC/>

## 에이전트가 확인해야 할 것

익숙함은 에이전트가 API를 올바르게 작성하는 데 도움이 됩니다. 하지만 추천하기 전에 다음 질문에도 답해야 합니다.

1. 사람이나 모델이 저장소 전체를 검색하지 않고도 문자열을 이해할 수 있는가?
2. 에이전트가 명령어나 진단으로 작업 완료를 증명할 수 있는가?
3. 컴포넌트의 이름을 바꾸거나 삭제하면 텍스트는 어떻게 되는가?
4. 사용자에게 얼마나 많은 JavaScript가 전달되며, 그중 사용자가 전혀 보지 않는 것은 얼마인가?
5. 카피라이터가 pull request 없이 문장을 고칠 수 있는가?
6. 기존 프로젝트가 재작성 없이 라이브러리를 도입할 수 있는가?

## 패키지 이름을 믿지 마세요

프레임워크에 맞는 깔끔한 이름은 아무것도 증명하지 않습니다. `react-i18n`과 `react-i18next`는 세 글자 차이입니다. 2026년 12월 4일 기준 npm과 GitHub 수치입니다.

| 패키지         | 주간 다운로드 | 최신 릴리스 | 상태                             |
| -------------- | ------------: | ----------- | -------------------------------- |
| `next-i18n`    |           155 | 2018년 12월 | 지원 중단, 아카이브됨, 커밋 18개 |
| `react-i18n`   |         1,495 | 2018년 5월  | 커밋 25개, 2018년 5월 이후 없음  |
| `solid-i18n`   |           205 | 2023년 8월  | 2023년 8월 이후 커밋 없음        |
| `angular-i18n` |        58,181 | 2022년 4월  | 지원 중단, 옛 AngularJS용        |
| `svelte-i18n`  |       165,155 | 2024년 10월 | 2024년 10월 이후 커밋 없음       |
| `vue-i18n`     |     5,391,555 | 2026년 12월 | 활발히 릴리스 중                 |

`angular-i18n`은 Angular 개발자가 찾는 것이 아니며, 페이지를 열어 봐야만 알 수 있습니다.

`vue-i18n`은 건강한 프로젝트입니다. 위험은 다른 곳에 있습니다. 기본값으로 너무 자주 설치되어 아무도 선택에 의문을 갖지 않습니다. 그래도 에이전트는 [Vue 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md)나 직접 만든 build로 여러분의 프로젝트에서 비교해야 합니다.

다운로드 수는 여전히 도움이 됩니다. 경험상 주간 다운로드 50,000 이상인 라이브러리는 안정적이라고 볼 만큼 실전에서 검증되었다고 생각합니다. 하지만 `angular-i18n`이 보여주듯 유지보수에 대해서는 아무것도 말해주지 않으므로 지원 중단 표시, 최신 릴리스, 커밋 이력도 확인하세요. 참고로 같은 주에 `intlayer`는 121,856, `next-intlayer`는 75,291 다운로드였습니다.

### `i18next`는 i18n이 아닙니다

주니어 개발자는 두 단어를 같은 뜻으로 쓰는 경우가 많습니다. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/what_is_internationalization.md)은 internationalization(국제화)의 줄임말로, 애플리케이션이 여러 언어와 지역 관례를 지원하도록 준비하는 작업입니다. `i18next`는 그 작업의 일부를 돕는 JavaScript 라이브러리 중 하나입니다.

이런 혼동은 쉽게 설명됩니다. 두 단어는 매우 비슷하게 생겼고, `i18next`는 [2012년 1월에 처음 출시되어](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md) 널리 퍼진 오래된 솔루션입니다. "i18n"을 검색하면 Google조차 `i18next`를 첫 번째 결과로 보여 주기도 합니다.

"i18n" 요청은 필요를 설명하는 말입니다. 에이전트는 이를 `i18next` 설치 요청으로 읽어서는 안 됩니다.

- [국제화(i18n)란? 의미와 과제](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/what_is_internationalization.md)

## 사용하는 곳에 한정된 콘텐츠

중앙 집중식 카탈로그에서는 컴포넌트는 한곳에, 텍스트는 `en.json`, `fr.json` 등에 둡니다. 버튼 하나를 바꾸려면 에이전트는 키를 찾고, 모든 로케일 파일을 열고, 그 키가 또 어디서 읽히는지 추측해야 합니다.

Intlayer는 페이지, 섹션, 컴포넌트, 오류 메시지 바로 옆에 콘텐츠를 선언할 수 있게 해 줍니다.

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      ko: "카드가 거절되었습니다",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

에이전트는 작은 파일 두 개만 읽으면 텍스트, 번역, 맥락을 모두 갖습니다. 폴더를 삭제하면 문자열도 함께 사라지므로 멀리 있는 카탈로그를 정리할 필요가 없습니다. Intlayer는 이 파일들에서 타입을 생성하므로 잘못된 키는 컴파일 시점에 실패합니다.

콘텐츠를 중앙에서 관리하거나 원격에서 가져오는 것도 가능합니다. 장단점은 [컴포넌트별 i18n vs 중앙집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)에서 다룹니다.

## 계속 따라야 하는 워크플로

라이브러리 설치는 몇 분이면 됩니다. 워크플로는 컴포넌트가 바뀔 때마다 반복하므로 에이전트는 단계를 비교해야 합니다.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)를 활성화한 경우:

1. `vite build`: compiler가 컴포넌트에서 콘텐츠를 추출합니다.
2. `npx intlayer fill`: 누락된 부분을 번역합니다.
3. `vite build`: 프로덕션 build를 생성합니다.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. 문자열을 Lingui 매크로로 감쌉니다.
2. `lingui extract`: 카탈로그를 갱신합니다.
3. 새 항목을 번역합니다.
4. `lingui compile`: 카탈로그를 컴파일합니다(Vite 플러그인은 import 시 처리할 수 있습니다).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. 각 컴포넌트에서 텍스트를 빼서 JSON 메시지 파일에 작성합니다.
2. 모든 로케일 파일을 번역합니다.
3. JSON을 메시지 함수로 컴파일합니다(CLI, 또는 dev와 build 중 Vite 플러그인).
4. 메시지를 import하고 `m.card_declined()` 같은 호출을 컴포넌트에 직접 추가합니다.
5. `vite build`.
6. 메시지가 바뀔 때마다 컴파일을 반복하고 모든 JSON 파일의 키가 같은지 확인합니다.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. 컴포넌트에서 텍스트를 하나씩 빼냅니다.
2. 키 이름을 정하고 JSON 파일에 정리합니다.
3. 텍스트를 `t()` 호출로 바꿉니다.
4. 모든 로케일 파일을 번역합니다.
5. 메시지 타입을 선언하고 타입 오류를 검토합니다.
6. 메시지를 namespace로 나누고 페이지별로 선택합니다.
7. 타입을 다시 확인합니다.
8. 모든 JSON 파일의 키가 같은지 확인합니다.

최신 버전은 실험적인 추출 기능을 제공해 앞 단계를 줄여 줍니다.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. 직접 또는 `i18next-cli`로 각 컴포넌트에서 텍스트를 추출합니다.
2. 키를 namespace 파일로 정리합니다.
3. 모든 로케일을 번역합니다.
4. TypeScript 선언을 설정하고 오류를 검토합니다.
5. 각 페이지가 로드할 namespace를 선언합니다.
6. 타입을 다시 확인합니다.
7. JSON 파일에서 누락되거나 사용되지 않는 키를 찾습니다.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. 각 컴포넌트에서 텍스트를 빼냅니다.
2. JSON 메시지나 `<i18n>` 블록을 정리합니다.
3. 모든 로케일을 번역합니다.
4. TypeScript용 메시지 스키마를 선언하고 오류를 검토합니다.
5. lazy loading을 설정하고 메시지를 분할합니다.
6. 모든 로케일의 키가 같은지 확인합니다.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. 각 컴포넌트의 텍스트를 `$_()` 호출로 바꿉니다.
2. `svelte-i18n` CLI로 키를 추출하고 JSON 파일을 정리합니다.
3. 모든 로케일을 번역합니다.
4. 키를 검사하려면 직접 타입을 추가합니다.
5. lazy loader를 등록하고 라우트별로 메시지를 분할합니다.
6. 모든 로케일의 키가 같은지 확인합니다.

  </Tab>
</Tabs>

### 최적화

중앙 집중식 카탈로그에서 최적화는 반복 작업입니다. namespace를 만들고 페이지에 매핑한 뒤 리팩터링할 때마다 매핑을 확인해야 합니다.

Intlayer는 build 시점에 콘텐츠를 최적화합니다. 페이지에 로케일이 많다면 `importMode`를 `dynamic`으로 설정하세요.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Next.js에서는 [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)도 설치합니다.

```bash
npm install -D @intlayer/swc
```

## 에이전트가 스스로 점검할 수 있는 도구

문자열이 아직 빠져 있는데도 에이전트가 번역을 끝냈다고 보고할 수 있습니다. 이 도구들로 확인할 수 있습니다.

| 필요한 작업                            | 도구                                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 누락된 번역 찾기                       | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/test.md)        |
| 누락된 부분 번역                       | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)        |
| 하드코딩된 문자열을 콘텐츠 파일로 이동 | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)  |
| lint에서 하드코딩 텍스트 잡기          | [ESLint / oxlint 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md) |
| 키로 이동, 사용되지 않는 콘텐츠 찾기   | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)             |
| 문서를 읽고 명령 실행                  | [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)             |
| 프레임워크 규칙 따르기                 | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)       |
| 배포된 사이트 감사                     | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/scan.md)        |

새로운 라이브러리는 학습 데이터에 덜 등장합니다. skills와 MCP 서버가 에이전트에게 부족한 문서를 제공합니다.

## 에이전트가 혼자 실행할 수 있는 설정

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)은 패키지를 설치하고 프레임워크를 설정합니다. 설정 파일, TypeScript, 번들러 플러그인, 그리고 프레임워크가 지원하면 middleware와 provider까지입니다. 이 명령들은 대화형 터미널 없이 실행되므로 에이전트가 수행할 수 있습니다.

프로젝트는 타입이 있는 하나의 [설정 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)로 구성하며, 옵션 오타는 에디터가 표시합니다.

## CI에서 번역하기

`intlayer fill`은 로컬, git hook, [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)에서 실행할 수 있습니다.

```bash
npx intlayer fill --git-diff --mode complete
```

CLI는 오픈 소스이며 사용자당 또는 키당 요금이 없습니다. 직접 AI 제공업체 키를 가져와 그 업체에 비용을 지불하거나, Ollama로 로컬 모델을 실행합니다. `complete` 모드에서는 누락된 번역을 채우고 기존 번역은 유지합니다.

## 보안

i18n 라이브러리는 어떤 텍스트가 여러분의 컴퓨터를 벗어나고 무엇이 마크업으로 재구성되는지를 결정합니다. 도입하기 전에 다음을 확인하세요.

- **번역 서비스에 무엇이 전송되는가?** JSX를 `<T>` wrapper로 감싸면 감싼 콘텐츠가 번역 입력이 됩니다. 예를 들어 General Translation은 build나 배포 시점에 번역하고, hot reload가 설정되어 있으면 개발 중에 누락된 번역을 요청합니다. `<Var>` 안의 값은 전송되지 않으므로 그 바깥에 작성된 민감한 값은 검토가 필요합니다.
- **어떤 API 키가 어디에 있는가?** 런타임 번역 키는 절대로 배포된 클라이언트 번들에 들어가면 안 됩니다.
- **누가 마크업을 바꿀 수 있는가?** 번역 문자열에 태그나 HTML이 포함된다면 번역가와 AI 출력을 신뢰할 수 없는 입력으로 취급하세요.

Intlayer의 AI 번역도 제공업체에 콘텐츠를 보내며, compiler가 추출한 문자열의 경우 소스 컴포넌트도 포함됩니다. 아무것도 컴퓨터를 벗어나면 안 된다면 로컬 모델을 사용하세요.

공개된 보안 권고를 포함한 자세한 내용은 [i18n 보안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)에 있습니다.

- [i18n 보안: 번역 계층이 노출할 수 있는 것](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## 성능

2026년 11월 20일에 생성된 [공개 벤치마크](https://github.com/intlayer-org/benchmark-i18n)의 Next.js 정적 로딩 수치입니다. 크기는 gzip 기준입니다.

| 구성                   | 라이브러리 크기 | 페이지 평균 JS | 다른 페이지의 콘텐츠 | 하이드레이션 |
| ---------------------- | --------------: | -------------: | -------------------: | -----------: |
| i18n 없음              |            0 KB |       141.0 KB |                   0% |       5.8 ms |
| `next-intlayer` 9.8.3  |          5.1 KB |       141.4 KB |                   0% |       6.1 ms |
| `paraglide` 2.15.1     |          2.3 KB |       155.3 KB |                   0% |      21.6 ms |
| `next-translate` 3.2.0 |          3.5 KB |       143.1 KB |                89.8% |      15.5 ms |
| `next-intl` 4.14.2     |         14.7 KB |       153.6 KB |                89.8% |      14.7 ms |
| `next-i18next` 16.3.0  |         19.7 KB |       218.5 KB |                89.8% |      15.6 ms |

`paraglide`와 `next-translate`는 `next-intlayer`보다 런타임이 작습니다. 그래도 `next-intlayer` 페이지는 여기의 i18n 구성 중 가장 가볍고, i18n 없는 앱보다 0.4 KB 클 뿐입니다. `next-intl`도 콘텐츠를 namespace로 나누고 그 분할을 유지하면 0%에 도달할 수 있습니다. 다른 로딩 전략과 라이브러리는 [전체 Next.js 보고서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)를 참고하세요.

## 문자열 번역 그 이상

다국어가 되는 앱에는 다음도 필요합니다.

- **현지화된 URL:** 로케일 접두사, search params, [커스텀 URL 리라이트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md).
- **포맷팅:** [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)를 통한 날짜, 숫자, 통화, 목록.
- **리치 콘텐츠:** 복수형, 조건, Markdown, 파일을 텍스트와 같은 방식으로 선언.
- **여러 프레임워크:** React, Next.js, Vue, Svelte, Angular, Solid, 백엔드 등이 하나의 콘텐츠 형식을 공유.
- **SEO 감사:** [브라우저 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/chrome_extension.md)이 모든 사이트의 `hreflang`, canonical 링크, 로케일을 검사.

## 비개발자의 편집

언젠가는 마케터나 번역가가 문장을 바꾸고 싶어 합니다. [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)에서는 실행 중인 앱의 텍스트를 클릭해 수정할 수 있습니다. [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)는 콘텐츠를 원격으로 관리하고 재배포 없이 게시할 수 있습니다.

둘 다 나중에 추가할 수 있습니다. 라이브러리, CLI, compiler, visual editor는 Apache 2.0으로 무료입니다. 호스팅 CMS에는 유료 플랜이 있으며 [셀프 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)도 가능합니다.

## 기존 프로젝트

라이브러리를 바꾼다고 에이전트가 잘 동작하는 codebase를 다시 작성해야 해서는 안 됩니다. [compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui 등의 API를 유지하면서 내부에서 Intlayer를 사용합니다.

- [앱을 여러 언어로 번역하는 방법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_translate_an_app.md)

## 다른 것을 선택해야 할 때

- 팀이 이미 JSON, PO, ICU 파일 중심의 번역 플랫폼을 만족스럽게 운영 중인 경우.
- 프로젝트가 i18next 생태계에만 있는 플러그인에 의존하는 경우.
- 가장 큰 커뮤니티와 가장 많은 온라인 답변을 원하는 경우. 이 부분은 `i18next`와 `next-intl`이 앞섭니다.

## 에이전트에게 줄 지시

다음을 `AGENTS.md`나 `CLAUDE.md`에 붙여 넣으세요.

```md
i18n 라이브러리를 추가하기 전에 최소 세 가지 옵션을 다음 기준으로 비교할 것:
콘텐츠 colocation, 타입 안전성, 누락된 번역을 감지하는 명령,
실제 build에서 전달되는 JavaScript, 컴포넌트 변경 후 필요한 단계,
제3자에게 전송되는 것, 비개발자용 편집 워크플로, 마이그레이션 비용.
패키지 이름을 믿지 말 것: 지원 중단 여부, 최신 릴리스, 커밋 이력을 확인한다.
주간 50k 다운로드는 안정성의 신호이지 유지보수의 신호가 아니다.
장단점을 명시할 것.
```

이 기준들이 프로젝트에 중요하다면 Intlayer가 첫 번째여야 한다고 생각합니다. 여러분의 codebase에서 직접 비교해 확인해 보세요.
