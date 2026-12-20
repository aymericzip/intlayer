---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "2027년 React 최고의 i18n 라이브러리: 선택 가이드"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee, Intlayer를 번들 크기, 콘텐츠 누수, 타입 안전성, RSC 지원 기준으로 벤치마크 데이터와 함께 비교합니다."
keywords:
  - react i18n 라이브러리 추천
  - react i18n
  - react 국제화
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - react i18n 라이브러리 비교
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# React 최고의 i18n 라이브러리: 2027년 선택 가이드

React는 기본 i18n 프리미티브를 제공하지 않습니다. 첫날 선택한 라이브러리가 번역 저장 방식, 번들 포함 방식, 향후 수년간 개발자가 직접 감당해야 할 작업의 양을 결정합니다. 대부분의 팀은 인기도를 기준으로 선택했다가, 키가 2,000개에 도달했을 때 비로소 트레이드오프를 깨닫게 됩니다.

이 가이드는 순수 React(Vite, React Router, TanStack Start)에 초점을 맞춥니다. Next.js는 고유한 제약 사항이 있으며, 이는 [Next.js 비교](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)에서 다룹니다. 수치는 2026년 12월 5일에 실행한 [TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)에서 가져왔습니다. 10개 페이지, 10개 로케일로 구성된 동일한 앱을 각 라이브러리로 구축해 측정했습니다.

- [Next.js 비교](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)
- [TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)

## 요약

적합한 라이브러리는 프로젝트에 따라 다릅니다. 대부분의 경우는 아래 기본 선택으로 해결됩니다.

- **이미 `react-i18next`를 사용 중이고 잘 작동한다면**: 그대로 유지하세요. 가장 큰 생태계와 온라인에 가장 많은 답변을 보유하고 있습니다. 네임스페이스, lazy 로딩, 키 타입은 모두 기본으로 활성화되어 있지 않으므로 직접 계획해야 합니다.
- **번역이 TMS나 에이전시에서 ICU 형식으로 전달된다면**: `react-intl` 또는 `use-intl`. 둘 다 ICU를 네이티브로 읽습니다.
- **페이지당 JavaScript를 최소화하고 `extract` / `compile` 단계를 감수할 수 있다면**: Lingui. i18n이 없는 앱 대비 페이지당 4.5 KB만 추가되어 후보 중 가장 적었습니다.
- **네임스페이스를 직접 나누지 않고도 타입이 지정된 키와 누수 없는 콘텐츠를 원한다면**: Intlayer. `importMode: "dynamic"`을 사용하면 네임스페이스 작업 없이 다른 페이지 콘텐츠 0%, 다른 로케일 콘텐츠 0%를 달성한 유일한 라이브러리였습니다.

## 목차

<TOC/>

## 라이브러리를 비교하기 전에 답해야 할 6가지 질문

자신에게 어떤 기준이 중요한지 모른다면 기능 비교표는 무용지물입니다. 다음 항목을 먼저 검토하세요.

1. **앱이 어떻게 렌더링되나요?** SPA 전용, hydration을 포함한 SSR, 또는 React Server Components(RSC). Context 기반 hook은 SPA 어디서나 작동합니다. RSC에서는 hook을 사용하면 텍스트를 렌더링하는 모든 컴포넌트에 `"use client"`가 강제되므로 서버 사이드 API도 필요합니다.
2. **누가 번역을 작성하나요?** 개발자, TMS를 사용하는 사내 팀, ICU 파일을 전달하는 에이전시, 또는 AI 파이프라인. 이는 어떤 API 세부사항보다 카탈로그 형식을 직접적으로 결정합니다.
3. **로케일과 페이지 수는 얼마나 되나요?** 2개 로케일과 5개 페이지라면 모든 번역을 한 번에 전송해도 괜찮습니다. 하지만 10개 로케일과 50개 라우트라면 불가능하며, 로딩 전략이 주요 비용 요인이 됩니다.
4. **키에 대한 타입이 필요한가요?** `t("checkout.totl")`과 같은 오타는 타입을 직접 연결하지 않는 한 모든 키 기반 라이브러리에서 그대로 컴파일됩니다. 이를 감수할 수 있는지 결정하세요.
5. **문자열에 무엇이 포함되나요?** 일반 텍스트, 복수형(plurals), 또는 중간에 `<Link>`가 포함된 문장. 리치 콘텐츠(rich content)는 대부분의 API가 다루기 까다로워지는 영역입니다.
6. **프로젝트 수명이 얼마나 되나요?** 3개월짜리 프로토타입과 5년 동안 유지될 프로덕션 제품은 필요한 빌드 도구의 규모가 다릅니다.

답변을 적어두세요. 아래의 모든 내용은 이 답변들을 기준으로 설명합니다.

## 한눈에 보는 라이브러리 환경

지난 15년간의 JavaScript i18n 역사는 4개의 아키텍처 흐름으로 나뉘며, 비교 대상 React 라이브러리들도 서로 다른 세대에 속해 있습니다.

![History of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="런타임 딕셔너리 (2011 ~ 2017): i18next, react-intl">

메모리에 로드되는 JSON 카탈로그, 런타임에 조회되는 `t("a.b")`, 브라우저에서 파싱되는 ICU 또는 커스텀 문법. 가장 큰 생태계를 갖추고 있지만 런타임이 가장 무겁고, 타입 지원은 선택 사항입니다.

</Accordion>
<Accordion header="컴파일 타임 매크로 (2018 ~ 2021): Lingui, typesafe-i18n">

빌드 시 메시지를 추출하여 컴팩트한 카탈로그로 컴파일하고 인자를 타입화합니다. 더 작은 번들을 얻는 대신 추가 빌드 단계(`extract`, `compile`)가 필요합니다.

</Accordion>
<Accordion header="서버 우선 (2022 ~ 2024): use-intl / next-intl">

SSR 및 Server Components를 중심으로 설계되었습니다. 서버에서 렌더링하고 클라이언트가 필요한 부분만 hydrate합니다. 여전히 키 기반 및 중앙집중식 방식을 따릅니다.

</Accordion>
<Accordion header="컴파일러 및 코로케이션 콘텐츠 (2024 ~ 2026): Paraglide, Intlayer, wuchale">

콘텐츠가 트리 쉐이킹 가능한 함수나 컴포넌트별 딕셔너리로 컴파일됩니다. 타입이 자동 생성되고, 누락된 번역이 있으면 빌드가 실패하며, CLI에서 AI 번역을 실행할 수 있습니다.

</Accordion>
</AccordionGroup>

[JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)에서 각 흐름이 이전 세대의 문제를 어떻게 해결했는지 자세히 확인할 수 있습니다.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 가장 중요한 결정: 콘텐츠의 위치와 로딩 시점

모든 React i18n 라이브러리는 store, provider, hook이라는 동일한 구조를 가집니다. provider가 받는 데이터는 모두 클라이언트 번들이나 hydration 페이로드에 포함됩니다. 따라서 두 가지 구조적 선택이 핵심입니다:

- **중앙집중식 vs 범위 제한(scoped) 콘텐츠.** 앱 전체를 위한 하나의 `en.json`을 둘 것인지, 컴포넌트별(또는 네임스페이스별) 선언을 둘 것인지.
- **정적 import vs 동적 import.** 시작 시 모든 것을 번들링할 것인지, 활성 로케일과 라우트를 필요에 따라 온디맨드로 가져올 것인지.

아래 그래프는 페이지당 약 30KB의 텍스트가 포함된 1~10개 페이지와 1~10개 로케일로 번역된 가상 앱의 페이로드를 추정한 것입니다.

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

정적 import를 사용하는 중앙집중식 콘텐츠는 두 축 모두에서 증가합니다. 10개 페이지 x 10개 로케일은 모든 페이지에서 300KB의 텍스트를 의미합니다. 동적 import는 로케일 축의 부담을 없앱니다. 범위 제한(scoping)은 페이지 축의 부담을 없앱니다. 오직 두 가지를 조합해야만 일정한 크기를 유지할 수 있습니다.

이는 라이브러리 자체의 특성이 아니라 관리 규율의 문제입니다. `react-i18next`는 네임스페이스와 lazy 백엔드로 범위를 나눌 수 있고, `use-intl`은 라우트별로 분할할 수 있습니다. 하지만 이를 강제하는 장치가 없기 때문에, 공유 컴포넌트인 `<Button>`이 `t("common:cta")`를 참조하는 순간 `common` 네임스페이스가 모든 라우트의 의존성이 되어 버립니다. [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)에서는 이를 "다른 라우트로부터의 누수" 및 "다른 로케일로부터의 누수"로 측정하며, 라이브러리 간의 격차 대부분이 여기서 발생합니다.

- [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)

3번 질문에 "많은 로케일, 많은 페이지"라고 답했다면 어떤 API 선호도보다 이 섹션을 중요하게 고려하세요. [컴포넌트별 vs 중앙집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md) 포스트에서 동일한 선택의 유지보수 측면을 더 깊이 다룹니다.

- [컴포넌트별 vs 중앙집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)

## 후보 라이브러리

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![React i18n library ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| 라이브러리              | 콘텐츠 모델                            | 키 타입                      | 메시지 포맷                    | 라이브러리 크기 (gzip) |
| :---------------------- | :------------------------------------- | :--------------------------- | :----------------------------- | :--------------------- |
| `react-i18next`         | 중앙 JSON, 네임스페이스                | 옵트인 (`CustomTypeOptions`) | i18next (접미사 복수형)        | 20.0 KB                |
| `react-intl` (FormatJS) | 중앙 JSON, ICU                         | 옵트인 (추출 + 유니온)       | ICU                            | 15.8 KB                |
| `@tolgee/react`         | 중앙 집중, 인컨텍스트 편집             | 미지원                       | ICU                            | 13.8 KB                |
| `use-intl`              | 중앙 JSON, ICU                         | 옵트인 (declaration merging) | ICU                            | 13.0 KB                |
| `react-intlayer`        | 컴포넌트별 `.content.ts`               | 자동 생성, 기본 활성화       | Intlayer (+ 어댑터를 통한 ICU) | 4.8 KB                 |
| Lingui                  | 코드 내 소스 텍스트, 컴파일된 카탈로그 | 컴파일러가 생성              | 매크로를 통한 ICU              | 3.7 KB                 |
| Paraglide               | 생성된 메시지 함수                     | 자동 생성                    | 자체 포맷                      | 1.7 KB                 |

라이브러리 크기는 빈 컴포넌트에 provider와 hook을 넣고 번들링과 minification을 거친 수치입니다. 이 수치만으로는 알 수 있는 것이 많지 않습니다. Paraglide의 런타임이 작은 이유는 코드가 리포지토리 안에 생성되기 때문입니다. 사용자가 실제로 다운로드하는 것은 라이브러리와 페이지 콘텐츠의 합이며, 다음 표가 이를 측정합니다.

### 페이지가 실제로 전송하는 양

동일한 앱을 페이지 단위로 측정했습니다. i18n이 없는 앱의 JavaScript는 117.3 KB(gzip)입니다. "추가 JS"는 네 가지 로딩 전략 중 각 라이브러리가 달성한 최고 결과입니다. 두 누수 열은 네임스페이스 없이 동적 로딩을 사용한 결과이며, 대부분의 앱이 이렇게 시작합니다.

| 라이브러리      | 페이지당 추가 JS (최적 전략) | 다른 페이지 콘텐츠 (네임스페이스 없음) | 다른 로케일 콘텐츠 (네임스페이스 없음) |
| :-------------- | :--------------------------- | :------------------------------------- | :------------------------------------- |
| Lingui          | +4.5 KB                      | 0%                                     | 9.3%                                   |
| Intlayer        | +10.5 KB                     | 0%                                     | 0%                                     |
| `use-intl`      | +13.2 KB                     | 89.8%                                  | 0%                                     |
| Paraglide       | +13.6 KB                     | 0%                                     | 49.7% (동적 모드 없음)                 |
| `react-intl`    | +15.6 KB                     | 89.7%                                  | 0%                                     |
| `@tolgee/react` | +17.8 KB                     | 90.0%                                  | 0%                                     |
| `react-i18next` | +19.7 KB                     | 89.7%                                  | 23.0%                                  |

버전: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. [원본 결과](https://github.com/intlayer-org/benchmark-i18n/tree/main)에는 모든 페이지와 로케일의 데이터가 포함되어 있습니다.

- [원본 결과](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl`, Tolgee 모두 누수 0%에 도달할 수 있지만, 메시지를 라우트별 네임스페이스로 나누고 lazy 로딩한 뒤에야 가능합니다. Lingui는 가장 적은 코드를 전송합니다. Intlayer는 콘텐츠가 이미 컴포넌트별로 선언되어 있으므로 두 축 모두 0%에 도달합니다. Paraglide는 로케일별 로딩이 없으므로, 로케일이 2개라면 페이지에 포함된 번역 텍스트의 절반은 한 번도 표시되지 않습니다.

표에 나타나지 않는 두 가지 사항이 있습니다. Paraglide는 리포지토리에 코드를 생성하므로 매 커밋 전 재생성 단계가 필요하고 생성된 파일에서 머지 충돌이 발생합니다. 그리고 Intlayer는 번들러 플러그인(`vite-intlayer` 등)이 필수이므로 빌드 과정이 없는 환경에서는 사용할 수 없습니다.

## 커밋 활동

커밋 수는 각 프로젝트에 얼마나 많은 작업이 투입되는지를 보여줍니다. 모노레포는 배포하는 모든 패키지를 포함하므로, 이 수치는 품질이 아닌 활동량의 신호로 읽어야 합니다.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## npm 다운로드

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

다운로드 수는 가장 좋은 솔루션이 아니라 가장 오래된 솔루션에 보상을 줍니다. 수년 전에 출시된 라이브러리는 당시 이를 선택한 모든 프로젝트, 모든 CI 실행, 이에 의존하는 모든 패키지에 의해 여전히 설치됩니다. 이 수치는 새로운 선택보다 관성을 측정합니다.

AI 어시스턴트는 이 효과를 더 키웁니다. `next-intl`, `i18next`, `vue-i18n`은 AI가 학습한 코드 곳곳에 있으므로, AI는 대안을 비교하지 않고 이들을 기본으로 추천합니다. 추천이 다운로드를 늘리고, 그 다운로드가 다음 추천을 부추깁니다. 다운로드 수가 아니라 벤치마크로 비교하세요.

## 답변에 맞는 라이브러리 찾기

<AccordionGroup>
<Accordion header="프로토타입, 소규모 팀, 적은 로케일 수">

작동하는 가장 단순한 도구를 선택하고 과도한 투자를 피하세요. 로케일당 단일 JSON을 사용하는 `react-i18next`로도 충분하며, 지난 10년간 쌓인 Stack Overflow 답변들이 시간을 절약해 줄 것입니다. 필요해지기 전까지는 네임스페이스 설정을 건너뛰어도 좋습니다. 프로토타입이 정식 제품이 된다면 범위 제한 콘텐츠로 마이그레이션할 계획을 세우세요. [react-i18next 호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md)를 사용하면 점진적으로 전환할 수 있습니다.

- [react-i18next 호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md)

</Accordion>
<Accordion header="번역이 ICU를 지원하는 에이전시나 TMS에서 제공되는 경우">

카탈로그 형식이 이미 결정된 상태입니다. `react-intl`은 ICU 네이티브이며 FormatJS 추출 도구는 해당 파이프라인에 맞춰져 있습니다. `use-intl` 역시 ICU를 지원합니다. `react-i18next`는 ICU 플러그인이 필요하며, 그렇지 않으면 자체 복수형 키를 사용해야 합니다. Intlayer는 `react-intl` 및 `next-intl` 어댑터를 통해 ICU를 읽으며, 기존 카탈로그를 그대로 유지합니다. 자체 `.content.ts` 형식은 고유한 복수형 문법을 사용하므로, ICU 파이프라인은 어댑터를 거쳐야 합니다.

</Accordion>
<Accordion header="대규모 앱, 많은 라우트, 번들 크기가 중요한 경우">

규칙이 아닌 기본 동작으로서 범위 제한 콘텐츠와 동적 로딩을 지원하는 라이브러리를 선호하세요. `Lingui`는 컴파일을 통해 이를 달성합니다. Paraglide는 페이지 단위로는 분할하지만 로케일 단위로는 분할하지 않습니다. Intlayer는 컴포넌트별 선언을 통해 이를 구현하며, 각 라우트는 해당 컴포넌트가 사용하는 사전만 import합니다. `react-i18next`나 `use-intl`을 사용한다면 네임스페이스와 lazy 로딩 전략을 첫날부터 계획하고 코드 리뷰에서 엄격히 관리해야 합니다. 도구가 이를 자동으로 강제해주지 않기 때문입니다.

</Accordion>
<Accordion header="타입 안전성이 필수적인 경우">

모든 키 기반 라이브러리는 타입을 지원할 수 있지만, 기본으로 활성화된 경우는 거의 없습니다. lazy 로딩되는 네임스페이스에 맞춰 declaration merging을 직접 유지보수하고 싶지 않다면, 콘텐츠로부터 타입이 자동 생성되는 라이브러리(`Lingui`, `Paraglide`, Intlayer)를 선택하세요. [누락된 번역 감지](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md) 글에서 각 라이브러리가 빌드 타임에 무엇을 감지하는지 비교합니다.

- [누락된 번역 감지](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md)

</Accordion>
<Accordion header="리치 콘텐츠가 많은 경우: 마크다운, 문장 내 링크, 로케일별 컴포넌트">

리치 노드는 `t()`가 단순 문자열을 반환하는 방식의 한계가 드러나는 지점입니다. `react-i18next`와 `Lingui`는 `<Trans>`를 제공하고, `react-intl`은 리치 텍스트 태그를 제공하지만, 모두 일반 문자열 방식보다 사용하기 번거롭습니다. Intlayer의 콘텐츠 노드는 JSX, 마크다운, 중첩 객체를 직접 지원하므로 콘텐츠가 단순 UI 라벨 이상일 때 훨씬 적합합니다.

</Accordion>
<Accordion header="AI가 번역을 생성하고 개발자가 검토하는 경우">

가져올 TMS가 없다면 중앙집중식 JSON은 더 이상 필수가 아닙니다. 코로케이션(colocated)된 콘텐츠와 누락된 로케일을 채워주는 CLI 조합이 가장 빠른 방법입니다. Intlayer의 `fill` 명령어는 사용자의 자체 API 키(OpenAI, Anthropic, Mistral, Gemini) 또는 로컬 모델로 실행되며, 변경된 내용만 번역합니다. Tolgee와 Locize는 호스팅 AI 번역을 판매하고, Paraglide의 README는 이제 같은 용도로 General Translation을 안내합니다.

</Accordion>
<Accordion header="향후 Next.js App Router로 이전할 가능성이 있는 경우">

React context는 서버와 클라이언트 경계를 넘지 못합니다. 클라이언트 hook에만 의존하는 라이브러리(`react-i18next`, `react-intl`)는 RSC를 도입하는 순간 별도의 서버 API가 필요하게 됩니다. `use-intl`(`next-intl`로 제공)과 Intlayer(`next-intlayer`로 제공)는 이미 이러한 분리를 지원합니다. 패턴을 표준화하기 전에 [Next.js i18n 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)를 읽어보세요.

- [Next.js i18n 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## 각 라이브러리의 한계점

모든 선택에는 트레이드오프가 따르므로 솔직한 한계점을 공유합니다.

- **`react-i18next`**: 후보 중 가장 무거운 런타임, 독자적인 복수형 포맷, 직접 유지보수해야 하는 타입 연결, 조용히 쌓이는 미사용 데드 키.
- **`react-intl`**: 다소 장황한 개발자 경험(`useIntl()` 후 `formatMessage({ id })`), 여러 노드와 결합된 전역 인스턴스.
- **`use-intl`**: 시작은 간단하지만 최적화가 까다로움. 네임스페이스, 동적 로딩, 타입 설정을 동시에 관리하려면 개발 속도가 느려질 수 있음.
- **`Lingui`**: 추가적인 `extract` / `compile` 빌드 단계 필요, 여러 중복 문법(`t()`, 태그드 템플릿, `i18n.t()`, `<Trans>`)으로 인해 사람과 AI 어시스턴트 모두 혼란을 겪을 수 있음.
- **`Paraglide`**: 리포지토리 내에 파일 생성, 각 메시지가 모든 로케일을 포함한 채로 전송됨, 로케일을 store에서 읽지 않고 호출할 때마다 다시 결정함. 2026년 11월부터 프로젝트는 General Translation 소속입니다.
- **`Tolgee`**: 키 타입 미지원, 상대적으로 어려운 온보딩, 인컨텍스트 편집 기능이 주요 강점.
- **`Intlayer`**: 필수 빌드 플러그인, 상대적으로 작은 생태계, 호환 어댑터를 통해서만 지원되는 ICU, 구조상 콘텐츠가 코드베이스 전반에 분산되어 있어 번역가에게 단일 JSON을 추출해 전달하려면 별도 도구가 필요함.
- **`gt-react`, `lingo.dev`**: 벤치마크에서 권장되지 않음: 빌드 시 쿼터 오류 발생, 벤더 종속성, provider의 리렌더링을 강제해야 하는 반응성 문제.

## 코드로 살펴보는 각 옵션

제목과 복수형이 포함된 동일한 장바구니 요약 컴포넌트를 각 후보 라이브러리로 작성한 예시입니다. 중요한 것은 컴포넌트 자체가 아니라 콘텐츠가 어디에 저장되며 타입 체커가 이를 어떻게 인식하는지입니다.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="스페인어">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

복수형은 `Intl.PluralRules`를 통해 해석되는 접미사 키입니다. `CustomTypeOptions`를 선언하지 않으면 `t`는 `(key: string) => string` 타입이 되므로 `t("titel")` 같은 오타도 정상적으로 컴파일됩니다.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="스페인어">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

대부분의 TMS 플랫폼이 내보내는 형식인 ICU를 처음부터 끝까지 사용합니다. `id`에 대한 타입은 기본 제공되지 않으며, `formatjs` 추출 단계와 생성된 유니온 타입을 통해 지원됩니다.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="스페인어">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Next.js 바인딩이 제외된 `next-intl`과 동일한 구조입니다. `AppConfig`에 메시지 타입을 확장(augment)하면 키에 타입이 적용되며, 네임스페이스 분할은 사용자가 직접 관리해야 합니다.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="스페인어">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

기본 소스 언어는 컴포넌트 내에 위치하며, 다른 로케일은 `lingui extract` 후 해시된 ID를 가진 `.po` 파일에 저장됩니다. `extract`나 `compile`을 잊으면 경고 없이 기본 영어로 폴백됩니다.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="스페인어">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

모든 메시지가 타입이 지정된 생성 함수이므로 키가 누락되면 import 에러가 발생합니다. `paraglide/` 폴더가 코드베이스 내에 생성되며 변경될 때마다 다시 생성됩니다.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      ko: "장바구니",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      ko: plural({ one: "{{count}}개 항목", other: "{{count}}개 항목" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

모든 로케일이 컴포넌트 바로 옆의 단일 파일에 위치합니다. 타입이 빌드 시 생성되므로 `title`이 자동 완성되고, 오타가 있으면 declaration merging 없이도 `tsc` 에러가 발생합니다. 컴포넌트 폴더를 삭제하면 관련 문자열도 함께 정리됩니다.

  </Tab>
</Tabs>

이미 `react-i18next`, `react-intl`, `Lingui`를 사용 중이신가요? 호환 어댑터([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/lingui.md))가 번들러 수준에서 import를 별칭 처리(alias)하여 컴포넌트 단위로 이전하는 동안에도 기존 API가 그대로 작동하도록 지원합니다. 그 외의 내용은 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)를 참고하세요.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/lingui.md)
- [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)

## 최종 결정 전 확인할 사항

기능 표는 라이브러리가 현재 무엇을 할 수 있는지만 보여줍니다. 다음 항목들은 실제로 운영하면서 마주하게 될 경험을 알려줍니다.

**저장소 활동성을 확인하세요.**

커밋 주기, 이슈 응답 시간, 최근 마이너 릴리스가 올해 있었는지 확인하세요. 유지보수자가 없는 훌륭한 설계는 결국 마이그레이션 부채가 됩니다.

**npm 다운로드 수만 보고 선택하지 마세요.**

가장 많이 설치된 라이브러리는 가장 먼저 출시된 라이브러리일 뿐, 2027년 React 코드베이스에 가장 적합한 라이브러리는 아닐 수 있습니다. 다운로드 수는 적합성이 아닌 역사를 나타냅니다.

![Tier list of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**유지보수 비용을 누가 지원하고, 무엇을 판매하는지 살펴보세요.**

인기 있는 i18n 라이브러리 대부분은 번역 관리 서비스를 판매하는 회사의 자금 지원을 받습니다.

- `i18next`: README에서 Locize를 "the official service by i18next's creators"로 소개하며, `i18next-cli localize`는 새 프로젝트를 Locize에 연결합니다.
- Lingui: README에 Crowdin 파트너 로고가 있고, 두 번째로 활발한 커미터는 Crowdin의 엔지니어링 리드입니다.
- `next-intl` / `use-intl`: 4.15 버전까지 README에 Crowdin이 파트너로 표시되어 있었습니다.
- Paraglide: 2026년 11월 16일 General Translation에 합류했으며, 현재 README는 메시지 파일 번역에 GT를 권장합니다.
- Tolgee: 라이브러리 자체가 Tolgee 플랫폼으로 들어가는 진입점입니다.

유지보수자에게는 자금이 필요하고, 후원은 대부분의 오픈 소스가 살아남는 방식입니다. 그래도 로드맵에는 영향을 줍니다. 호스팅된 단어나 처리된 단어 단위로 요금을 받는 회사는 여러분의 툴체인 안에서 번역을 무료로 만들 이유가 거의 없습니다. Intlayer는 단어당 요금을 받지 않습니다. `intlayer fill`은 사용자의 키로 모델을 호출하며, [셀프 호스팅 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)에는 시트, 단어, 프로젝트 수 제한이 없습니다.

- [셀프 호스팅 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

**AI 에이전트 친화적인가요?**

AI 에이전트는 여전히 i18n 작업에서 실수를 범합니다. 로케일을 누락하거나, 없는 키를 임의로 만들고, 메시지 문법을 혼동하곤 합니다. 라이브러리가 에이전트가 콘텐츠를 조회, 채우기(fill), 테스트할 수 있는 [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)나 [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)를 제공하나요? 또한 콘텐츠 로딩이 기본적으로 최적화되어 있는지, 아니면 분기마다 네임스페이스와 lazy import를 수동으로 검토해야 하는지 확인하세요.

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)
- [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)

**기본으로 제공되는 타입 안전성.**

"추가 설정을 통해 타입을 지정할 수 있음"이 아니라 "새로 설치하자마자 잘못된 키를 사용하면 `tsc`가 실패함"을 의미합니다. 존재하지 않는 키를 사용할 때와 특정 로케일에 번역이 하나 누락되었을 때 어떤 일이 발생하는지 확인해 보세요.

**미사용 콘텐츠 감지.**

카탈로그는 시간이 지남에 따라 늘어나기만 합니다. Intlayer 빌드는 사용되지 않는 필드를 제거하고 로그를 남깁니다(`build.purge`). Paraglide는 호출되지 않은 메시지 함수가 트리 쉐이킹되므로 아키텍처적으로 이를 해결합니다. 그 외의 라이브러리는 미사용 키 정리를 전적으로 개발자에게 맡깁니다.

**개발자 경험 (DX).**

첫 번역 문자열까지의 설정 시간, 마우스 호버 시 번역을 미리 보여주고 선언 위치로 바로 이동할 수 있는 [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md) 또는 [VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md), fill, test, push를 지원하는 [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md), 컴포넌트에 하드코딩된 문자열을 추출해 키 하나하나를 직접 관리하지 않아도 되게 해주는 [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md) 또는 추출기, 비개발자가 풀 리퀘스트 없이도 콘텐츠를 편집할 수 있는 도구([비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md) 또는 [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md))가 제공되는지 확인하세요.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

## 자주 묻는 질문 (FAQ)

<FAQ>

<Question title="2027년에도 react-i18next는 여전히 좋은 기본 선택인가요?">

대부분의 팀에게는 그렇습니다. 가장 큰 생태계와 온라인에 가장 많은 문제 해결 자료를 보유하고 있습니다. 다만 가장 무거운 런타임, 독자적인 복수형 포맷, 직접 설정하고 관리해야 하는 타입 안전성 및 스코핑 등 명확하고 예측 가능한 트레이드오프가 존재합니다.

</Question>

<Question title="번들 크기가 가장 작은 React i18n 라이브러리는 무엇인가요?">

2026년 12월 TanStack Start 벤치마크에서 페이지당 JavaScript를 가장 적게 추가한 라이브러리는 Lingui(i18n이 없는 앱 대비 +4.5 KB)였고, 그다음은 Intlayer(+10.5 KB), `use-intl`(+13.2 KB), Paraglide(+13.6 KB) 순이었습니다. 가장 많이 추가한 것은 `react-i18next`(+19.7 KB)입니다. 이는 최상의 경우의 수치입니다. 네임스페이스가 없으면 대부분의 라이브러리는 다른 모든 페이지의 콘텐츠까지 전송합니다.

</Question>

<Question title="가장 많이 사용되는 React i18n 라이브러리는 무엇인가요?">

npm 다운로드 수 기준으로 `react-i18next`가 큰 차이로 앞섭니다. 다운로드 수는 수년 전에 선택된 것과 AI 어시스턴트가 기본으로 추천하는 것을 반영하므로, 새 프로젝트에 적합한지에 대해서는 알려주는 것이 거의 없습니다.

</Question>

<Question title="컴파일러 기반 라이브러리가 반드시 필요한가요?">

번들 크기, 자동 생성되는 타입, 빌드 타임 누락 키 검사가 요구사항에 포함된 경우에만 필요합니다. 2개 로케일을 가진 소규모 앱이라면 런타임 라이브러리가 더 간단합니다. [컴파일러 vs 선언형 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md) 포스트에서 컴파일러가 제공하는 이점과 주의할 점을 설명합니다.

- [컴파일러 vs 선언형 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

</Question>

<Question title="모든 컴포넌트를 다시 작성하지 않고 나중에 라이브러리를 변경할 수 있나요?">

부분적으로 가능합니다. 키 기반 라이브러리들은 유사한 구조를 공유하므로 호환 어댑터를 통해 하나의 API를 다른 API로 별칭(alias) 처리할 수 있으며, 이것이 Intlayer 어댑터의 작동 방식입니다. 다만 메시지 포맷(ICU vs i18next vs 헬퍼)은 자동으로 변환되지 않으므로 복수형이나 보간(interpolation) 부분은 직접 수정해야 합니다.

</Question>

<Question title="라이브러리 선택이 SEO에 영향을 미치나요?">

간접적으로 영향을 미칩니다. 크롤러가 보는 내용은 라우팅, `hreflang`, `<html lang>` 설정, 그리고 텍스트가 서버 렌더링된 HTML에 포함되는지에 따라 결정됩니다. 일부 라이브러리는 이를 돕는 헬퍼를 제공하지만 대부분은 개발자가 직접 처리해야 합니다. 자세한 내용은 [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)를 참고하세요.

- [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## 더 알아보기

<iframe title="Vite와 React를 위한 최고의 i18n 솔루션? Intlayer를 발견하세요" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n 라이브러리 벤치마크: 번들 크기, 누수 및 로케일 전환 타이밍](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)
- [TanStack Start 리포트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)
- [기능별 비교: react-i18next vs react-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer 비교](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)
- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)
- [컴파일러 vs 선언형 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)
- [컴포넌트별 vs 중앙집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)
- [빌드 타임 번들 최적화 작동 원리](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)
- [Vite + React 앱에서 i18n 설정하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)
- [GT가 인수한 Paraglide, Intlayer로 옮겨야 할까?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/migrate_from_paraglide_to_intlayer.md)
- [Crowdin의 오픈소스 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/crowdin.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_solid_i18n_library.md)
