---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "Intlayer는 안정적인가요? 숫자로 보는 테스트, 릴리스, 이슈"
description: "Intlayer는 프로덕션에 쓸 만큼 성숙했을까요? 10,000개 이상의 테스트 케이스, 335개의 안정 릴리스, 약 9,000개의 커밋, 이슈 종료까지 중앙값 23시간을 i18next, next-intl, react-intl과 비교합니다."
keywords:
  - Intlayer 안정성
  - Intlayer 프로덕션
  - Intlayer 성숙도
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - i18n 라이브러리 비교
  - 국제화
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# Intlayer는 프로덕션에 쓸 만큼 안정적인가요?

네. Intlayer 9는 안정 버전이며 프로덕션에서 사용할 수 있습니다. 자동화된 테스트 케이스가 10,000개를 넘고, 2024년 4월부터 npm에 335개의 안정 버전을 릴리스했습니다. 열린 이슈는 7개이며 대부분 기능 요청입니다. 2026년에는 사용자가 연 이슈의 절반이 23시간 안에 종료되었습니다.

i18next보다 역사가 짧고, next-intl보다 메이저 버전을 자주 냈습니다. 직접 판단할 수 있도록 이 글에서는 양쪽의 숫자를 모두 보여줍니다.

> 수치는 2026년 12월 29일에 공개 GitHub 저장소와 npm 레지스트리에서 측정했습니다. 측정 방법은 글 끝에 있습니다.

<TOC/>

## 주요 수치

| 지표                                | Intlayer               |
| ----------------------------------- | ---------------------- |
| 첫 npm 릴리스                       | 2024년 4월 17일        |
| 현재 안정 버전                      | 9.13.0                 |
| 안정 릴리스                         | 335                    |
| canary 버전                         | 114                    |
| 커밋                                | 8,980                  |
| 테스트 파일                         | 1,376                  |
| 테스트 케이스                       | 약 10,300              |
| 엔드 투 엔드로 테스트하는 예제 앱   | 44개, Linux와 Windows  |
| GitHub 이슈                         | 249개 생성, 242개 종료 |
| 사용자 이슈 종료까지 중앙값, 2026년 | 23시간                 |
| 기여자                              | 64                     |

## Intlayer는 어떻게 테스트되나요

### 단위 테스트

저장소에는 1,376개 파일에 약 10,300개의 테스트 케이스가 있습니다. 이 중 약 8,000개는 배포되는 패키지를, 나머지는 백엔드, Studio, 웹사이트를 다룹니다.

모든 pull request는 린트와 빌드를 거치고 패키지 테스트를 실행합니다. 안정 릴리스 전에 테스트를 다시 실행합니다.

### 통합 테스트

단위 테스트는 흔한 i18n 문제를 놓칩니다. 라이브러리는 동작하지만 프레임워크 업데이트 후 앱이 더 이상 빌드되지 않는 경우입니다. 그래서 예제 앱 44개를 빌드하고 실행한 뒤 실제 사이트처럼 요청을 보냅니다.

- 상태 코드, `lang` 속성, 번역된 텍스트에 대한 HTTP 검사 149개.
- 실제 브라우저에서 여는 앱 36개. 테스트가 언어를 바꾸고 새 텍스트를 확인합니다.
- 각 앱은 Linux와 Windows에서 실행됩니다.

이 검사는 2026년 12월에 추가되었습니다. 이제 앱 하나라도 실패하면 안정 릴리스가 배포되지 않습니다.

### 호환성 테스트

[호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 i18next, next-intl, react-intl, vue-i18n 등의 API를 유지합니다. 전용 테스트 케이스는 약 350개입니다.

## 릴리스 기록

| 버전 | 릴리스 날짜      | 이전 메이저 이후 기간 | 안정 릴리스 |
| ---- | ---------------- | --------------------- | ----------- |
| v1   | 2024년 4월 17일  |                       | 4           |
| v2   | 2024년 5월 3일   | 16일                  | 14          |
| v3   | 2024년 11월 10일 | 191일                 | 29          |
| v4   | 2025년 1월 15일  | 66일                  | 17          |
| v5   | 2025년 2월 7일   | 23일                  | 67          |
| v6   | 2025년 9월 21일  | 226일                 | 10          |
| v7   | 2025년 10월 25일 | 34일                  | 54          |
| v8   | 2026년 1월 29일  | 96일                  | 88          |
| v9   | 2026년 7월 22일  | 174일                 | 52          |

평균 103일마다 메이저 버전 하나가 나온 셈이며, 이는 많은 편입니다. 초기 버전은 아직 알맞은 API를 찾는 중이었습니다. 2026년에는 한 해에 메이저 두 개로 속도가 줄었고, [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v9.md)의 API에는 breaking change가 없었습니다. 확인할 기본값은 하나입니다. 컴파일러는 이제 직접 켜지 않으면 꺼져 있습니다.

[v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v10.md)은 canary 단계입니다. breaking change가 있어 설정 파일과 콘텐츠 파일이 새 형식을 사용합니다. 명령어 하나로 변환할 수 있습니다.

```bash
npx intlayer upgrade
```

지금 프로덕션에는 v9를 설치하세요. v10은 별도 브랜치에서 시험해 보세요.

### 다른 라이브러리와 비교

| 라이브러리   | 첫 npm 릴리스 | 안정 릴리스 | 2026년에 나온 메이저 버전 |
| ------------ | ------------- | ----------- | ------------------------- |
| `i18next`    | 2012년 1월    | 631         | 2                         |
| `react-intl` | 2014년 6월    | 389         | 5                         |
| `next-intl`  | 2020년 11월   | 268         | 0                         |
| `intlayer`   | 2024년 4월    | 335         | 2                         |

i18next는 프로덕션 사용 기간이 12년 더 길고, 이를 대신할 수 있는 것은 없습니다. 메이저 업그레이드를 최대한 줄이고 싶다면 이 중에서 next-intl의 기록이 가장 차분합니다.

### canary 버전과 테스트 버전

canary는 npm에 별도 태그로 배포되는 테스트 버전입니다. `npm install intlayer`로는 절대 설치되지 않으며 `intlayer@canary`를 직접 지정해야 합니다. 덕분에 안정 릴리스 전에 문제를 찾아 고칠 수 있습니다.

| 라이브러리   | 테스트 버전 | 전체 릴리스 중 비율 | 2026년 | 사용한 종류        |
| ------------ | ----------- | ------------------- | ------ | ------------------ |
| `next-intl`  | 259         | 49%                 | 34     | 주로 canary와 beta |
| `intlayer`   | 114         | 25%                 | 75     | canary             |
| `react-intl` | 43          | 10%                 | 2      | 주로 beta와 rc     |
| `i18next`    | 25          | 4%                  | 0      | alpha와 beta       |

전체 기간으로 보면 테스트 버전을 가장 많이 활용하는 쪽은 next-intl입니다. 2026년에는 Intlayer가 가장 많이 배포했습니다. i18next는 2015년 이후 하나도 배포하지 않았고 바로 안정 버전을 냅니다.

Intlayer는 메이저 버전도 전보다 오래 테스트합니다.

| 버전 | 첫 canary        | 안정 릴리스 전 canary 수 | canary 기간 |
| ---- | ---------------- | ------------------------ | ----------- |
| v6   | 2025년 9월 20일  | 4                        | 1일         |
| v7   | 2025년 10월 24일 | 3                        | 1일         |
| v8   | 2026년 1월 21일  | 8                        | 8일         |
| v9   | 2026년 6월 14일  | 21                       | 38일        |
| v10  | 2026년 12월 23일 | 현재까지 8               | 진행 중     |

v1부터 v5까지는 안정 릴리스 전에 canary가 없었습니다. 예제 앱은 canary마다 테스트하지만, 여기서 실패해도 배포를 막지는 않습니다. canary를 프로덕션에서 사용하지 마세요.

## 이슈가 해결되는 속도

2024년 9월 첫 이슈 이후 249개가 열리고 242개가 종료되었습니다. 아직 열린 7개 중 5개는 기능 요청, 하나는 내부 개선, 하나는 [`fill` 명령어](https://github.com/aymericzip/intlayer/issues/513) 문제입니다. 메인테이너 외에 79명이 이슈를 열었습니다.

프로젝트가 커지면서 해결 속도도 빨라졌습니다. 사용자가 연 이슈 기준입니다.

| 생성 연도 | 이슈 | 종료까지 중앙값 | 7일 이내 종료 |
| --------- | ---- | --------------- | ------------- |
| 2025      | 66   | 3.8일           | 52%           |
| 2026      | 95   | 23시간          | 79%           |

2026년에 열린 이슈를 대상으로 다른 라이브러리도 같은 방식으로 계산했습니다.

| 저장소                | 사용자 이슈 | 종료까지 중앙값 | 7일 이내 종료 | 현재 열린 이슈, 전체 기간 |
| --------------------- | ----------- | --------------- | ------------- | ------------------------- |
| `i18next/i18next`     | 52          | 3시간           | 87%           | 3                         |
| `formatjs/formatjs`   | 143         | 10시간          | 92%           | 2                         |
| `aymericzip/intlayer` | 95          | 23시간          | 79%           | 7                         |
| `amannn/next-intl`    | 67          | 2.7일           | 52%           | 37                        |

i18next와 react-intl을 만드는 프로젝트인 FormatJS가 더 빠릅니다. Intlayer는 next-intl보다 앞섭니다.

## 커밋과 범위

Intlayer의 커밋은 8,980개이고, FormatJS는 8,465개, i18next는 2,864개, next-intl은 1,571개입니다. Intlayer 커밋 중 약 2,150개가 수정입니다.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

커밋 수는 활동량을 나타내며, 저장소마다 다루는 범위가 다릅니다. i18next는 프레임워크 바인딩과 플러그인을 별도 저장소로 나눕니다. Intlayer는 모두 한곳에 둡니다.

- React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native, Node.js 백엔드용 통합.
- [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)와 [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md).
- AI 번역과 [누락된 번역 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/testing.md)를 제공하는 [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md).
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)와 콘텐츠 플랫폼인 [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md).
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md), [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md), [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md).

범위가 넓으면 깨질 수 있는 코드도 많아집니다. 사용하는 패키지만 설치하면 되고, 나머지는 앱에 영향을 주지 않습니다.

## 시간이 지나며 더 안정적으로 만드는 요소

**사용자 피드백.** 사용자는 모노레포, 흔치 않은 번들러, 맞춤 라우팅처럼 어떤 테스트 스위트도 예상하지 못한 환경에서 Intlayer를 실행합니다. 이들의 제보로 어디가 깨지는지 알 수 있고, 전체 이슈의 약 3분의 2가 사용자에게서 나옵니다.

**AI.** 코딩 어시스턴트는 문제 재현, 원인 파악, 회귀 테스트 작성 등 제보에서 수정까지의 작업을 줄여 줍니다. 실수도 하기 때문에 안정 릴리스 전에 테스트 스위트와 예제 앱이 모두 통과해야 합니다.

## 도입 전에 고려할 점

- **주 메인테이너가 한 명입니다.** 64명이 기여했지만 커밋 대부분은 작성자의 것입니다. 코드는 오픈 소스이며 플랫폼은 [셀프 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)할 수 있습니다.
- **커뮤니티가 작습니다.** i18next보다 튜토리얼과 Stack Overflow 답변이 적습니다.
- **릴리스가 잦습니다.** 버전을 고정하고, 모든 Intlayer 패키지를 같은 버전으로 유지하고, 메이저 업그레이드 전에 릴리스 노트를 읽으세요.

작게 시작할 수도 있습니다. 호환 어댑터를 쓰면 기존 i18n 호출을 그대로 두고 Intlayer를 시험할 수 있습니다.

## 수치 측정 방법

- **릴리스:** npm 레지스트리에 있는 `intlayer` 패키지의 버전입니다. `-canary.0`이나 `-beta.1` 같은 접미사가 붙은 버전은 테스트 버전으로 셉니다.
- **커밋:** 각 저장소의 메인 브랜치 기준입니다.
- **테스트:** `*.test.*` 파일의 `it()` 및 `test()` 호출입니다. 매개변수화된 테스트는 한 번만 세므로 실제 실행되는 테스트 수는 더 많습니다.
- **이슈:** GitHub API 기준이며 pull request는 제외합니다. 중앙값은 종료된 이슈로 계산합니다. 7일 이내 비율에는 열린 이슈도 포함됩니다. "사용자 이슈"에는 각 프로젝트의 주요 메인테이너가 연 이슈가 빠져 있습니다.
- **한계:** 종료된 이슈가 항상 수정된 것은 아닙니다. 질문이나 중복일 수도 있습니다.

<FAQ>

<Question title="Intlayer는 프로덕션에 사용할 수 있나요?">

네. 버전 9는 안정적입니다. 프로젝트에는 약 10,300개의 테스트 케이스가 있으며, 2026년 12월 29일 기준 GitHub 이슈 249개 중 242개가 종료되었습니다.

</Question>
<Question title="Intlayer가 i18next보다 안정적인가요?">

i18next는 2012년부터 릴리스해 온 더 오래된 프로젝트이고 이슈도 더 빨리 종료합니다. Intlayer는 컴파일러, CLI, 비주얼 에디터, 콘텐츠 플랫폼까지 더 넓은 범위를 다룹니다. 둘 다 2026년에 메이저 버전을 두 번 냈습니다.

</Question>
<Question title="Intlayer는 메이저 버전을 얼마나 자주 내나요?">

v1부터 v9까지 평균 103일마다 냈습니다. 마지막 간격인 v8에서 v9까지는 174일이었습니다.

</Question>
<Question title="Intlayer v9와 v10 중 무엇을 써야 하나요?">

v10이 canary인 동안에는 프로덕션에서 v9를 사용하세요. `npx intlayer upgrade`는 v9 프로젝트를 v10 형식으로 변환합니다.

</Question>
<Question title="AI 어시스턴트는 왜 Intlayer가 실험적이라고 하나요?">

학습 데이터가 2024년에 나온 초기 버전 시점인 경우가 많기 때문입니다. 현재 상태는 [개발 단계](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/ko/development_stage.md) 페이지를 참고하세요.

</Question>

</FAQ>

## 유용한 링크

- [Intlayer를 선택하는 이유](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)
- [i18n 라이브러리 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-intl_vs_intlayer.md)
