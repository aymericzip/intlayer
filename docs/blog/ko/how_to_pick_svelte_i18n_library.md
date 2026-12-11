---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte·SvelteKit i18n: 2027년 최고의 라이브러리"
description: "Svelte 5와 SvelteKit에서 svelte-i18n, Paraglide, Tolgee, wuchale, Intlayer 비교: 번들 크기, 누출, 키 타입, SSR을 벤치마크 데이터와 함께 정리했습니다."
keywords:
  - 최고의 svelte i18n 라이브러리
  - svelte i18n
  - sveltekit i18n
  - svelte 국제화
  - svelte 다국어
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - svelte i18n 라이브러리 비교
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# SvelteKit과 Vite를 위한 최고의 Svelte i18n 라이브러리: 2027년 선택 가이드

Svelte는 i18n 기능을 아무것도 제공하지 않습니다. `$t`도, 로케일 프리미티브도, 메시지 포맷도 없습니다. 모든 선택지가 서드파티 라이브러리이고, Svelte 생태계는 컴파일 타임 i18n이 가장 멀리 나아간 곳이기 때문에 후보들 간의 차이가 React나 Vue보다 큽니다.

이 가이드는 Vite + Svelte와 SvelteKit을 다룹니다. 수치는 2026년 12월 5일에 실행한 [Svelte 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md)에서 가져왔습니다. 10개 페이지, 10개 로케일로 된 같은 Vite + Svelte 앱을 라이브러리별로 빌드한 결과입니다.

- [Svelte 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md)

## 짧은 답

대부분의 프로젝트는 다음 기본값으로 충분합니다.

- **`svelte-i18n`으로 Vite SPA를 운영 중이고 잘 동작한다면**: 그대로 쓰세요. 문서가 가장 풍부하고 ICU를 읽습니다. 다만 로케일 카탈로그가 통째로 전송됩니다. 벤치마크에서 한 페이지의 번역 텍스트 중 90%가 다른 페이지의 것이었습니다.
- **SvelteKit을 쓴다면**: 로케일을 모듈 수준 store가 아니라 요청 단위로 유지하는 라이브러리를 고르세요. Paraglide와 Intlayer가 이를 처리합니다. `svelte-i18n`이라면 직접 연결해야 합니다(아래 SvelteKit 섹션 참고).
- **번역이 TMS나 에이전시에서 ICU로 들어온다면**: `svelte-i18n`, 또는 인컨텍스트 편집이 필요하다면 Tolgee. 둘 다 ICU를 기본으로 읽습니다.
- **런타임을 최소화하고 싶고 저장소에 생성된 파일이 있어도 괜찮다면**: Paraglide. 라이브러리는 1.8 KB이지만, 메시지의 모든 로케일이 페이지와 함께 전송됩니다.
- **저장소에 생성된 파일 없이, 타입이 지정된 키와 페이지당 가장 적은 JavaScript를 원한다면**: Intlayer. dynamic 모드에서 i18n이 없는 앱 대비 페이지당 11.2 KB만 추가했으며, 이는 비교 대상 중 가장 낮은 수치입니다.

## 목차

<TOC/>

## 라이브러리를 비교하기 전에 답해야 할 6가지 질문

1. **Vite SPA인가, SvelteKit인가?** SPA에서는 모듈 수준 store로 충분합니다. SvelteKit에서는 이 store가 서버 요청 간에 공유되므로 후보 목록이 달라집니다(SvelteKit 섹션 참고).
2. **번역은 누가 작성하나?** 개발자, TMS, ICU 문자열을 납품하는 에이전시, 또는 AI 파이프라인. `svelte-i18n`과 Tolgee는 ICU를 지원합니다. Paraglide와 `typesafe-i18n`은 자체 문법을 씁니다. 공급처에 맞추세요.
3. **로케일과 페이지는 몇 개인가?** 로케일 2개, 페이지 5개라면 전부 전송해도 됩니다. 로케일 10개, 라우트 40개라면 그럴 수 없고, 런타임 카탈로그와 컴파일된 메시지의 차이가 주요 비용이 됩니다.
4. **키에 타입이 필요한가?** `svelte-i18n`에서 `$_("cart.totl")`은 런타임 오류입니다. 컴파일 타임 라이브러리에서는 구조적으로 타입 오류가 됩니다.
5. **Svelte 4 store인가, Svelte 5 runes인가?** runes는 로케일 상태의 문법을 바꿀 뿐, 공유 문제는 바꾸지 않습니다. 하지만 `.ts` 파일의 `$state`는 일반 변수로 컴파일되므로, Svelte 5를 쓴다면 라이브러리 런타임이 runes를 인식해야 합니다.
6. **저장소에 생성된 파일이 있어도 괜찮은가?** Paraglide와 `typesafe-i18n`은 둘 다 소스 트리에 JavaScript나 TypeScript를 생성합니다. 괜찮은 팀도 있지만, 병렬 브랜치마다 merge 충돌을 겪는 팀도 있습니다.

답을 적어 두세요. 아래 내용은 모두 이 답을 기준으로 합니다.

## 한눈에 보는 라이브러리 지형

Svelte i18n은 React나 Vue보다 늦게 등장했고, 곧바로 컴파일 타임 흐름으로 넘어갔습니다.

![JavaScript i18n 라이브러리의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="런타임 사전 (2019 ~ 2020): svelte-i18n, sveltekit-i18n">

JSON 카탈로그, `intl-messageformat`을 통해 브라우저에서 파싱되는 ICU, 모듈 수준 store(`$locale`, `$_`)에 저장되는 로케일. 가장 널리 쓰이고 문서도 잘 갖춰져 있지만, SSR 연결은 직접 해야 합니다.

</Accordion>
<Accordion header="생성된 타입 (2020 ~ 2022): typesafe-i18n">

제너레이터가 카탈로그를 감시하고 타입이 지정된 접근자(`$LL.cart.total()`)를 생성합니다. 모델은 탄탄하지만 생성된 파일이 저장소에 들어가고, 최근 저장소 활동이 많지 않습니다.

</Accordion>
<Accordion header="컴파일러와 코로케이션 콘텐츠 (2022 ~ 2026): Paraglide, wuchale, Intlayer">

Paraglide는 각 메시지를 export된 함수로 컴파일해, 라우트가 호출하지 않는 것은 번들러가 tree-shaking으로 제거합니다. `wuchale`은 빌드 시 마크업에서 문자열을 추출합니다. Intlayer는 컴포넌트별로 콘텐츠를 선언하고 타입과 컴포넌트별 사전을 생성합니다.

</Accordion>
</AccordionGroup>

각 흐름은 [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)에서 자세히 다룹니다.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 가장 중요한 결정: 콘텐츠를 어디에 두고 언제 로드하는가

설정 간 번들 차이의 대부분은 두 가지 구조적 선택으로 설명됩니다:

- **중앙 집중식 콘텐츠인가, 범위가 지정된 콘텐츠인가.** 앱 전체에 `locales/en.json` 하나, 또는 컴포넌트마다 선언 하나.
- **정적 import인가, 동적 import인가.** 시작할 때 전부 로드, 또는 현재 로케일(이상적으로는 현재 라우트까지)을 필요할 때 가져오기.

아래 그래프는 페이지당 약 30 KB의 텍스트가 있는 1~10개 페이지의 가상 앱을 1~10개 로케일로 번역했을 때의 페이로드를 추정한 것입니다.

![아키텍처별 이론적 콘텐츠 누출](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n`은 기본적으로 왼쪽 위에 위치합니다. `register("fr", () => import("./fr.json"))`로 로케일별 동적 로딩은 가능하지만, 로케일 카탈로그가 하나의 객체이기 때문에 이를 로드하면 모든 페이지의 텍스트가 로드됩니다. Paraglide는 반대 방향을 택합니다. 모든 메시지가 개별 export이므로 tree-shaking이 페이지 축을 없애지만, 로케일별 로딩은 없습니다. Intlayer는 컴포넌트별 선언으로 페이지 축을, 동적 import로 로케일 축을 처리합니다.

3번 질문의 답이 "페이지가 많다"였다면, 어떤 API 취향보다 이 섹션을 더 중요하게 보세요. 같은 트레이드오프의 유지보수 측면은 [컴포넌트별 vs 중앙 집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md) 글에서 다룹니다.

- [컴포넌트별 vs 중앙 집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)

## 후보 라이브러리

![Svelte i18n 라이브러리 생태계](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| 라이브러리        | 콘텐츠 모델                  | 키 타입                  | 메시지 포맷                    | 라이브러리 크기 (gzip) |
| :---------------- | :--------------------------- | :----------------------- | :----------------------------- | :--------------------- |
| `svelte-i18n`     | 로케일별 JSON 카탈로그       | 없음 (직접 작성한 union) | ICU                            | 16.6 KB                |
| `@tolgee/svelte`  | 중앙 집중식, 인컨텍스트 편집 | 없음                     | ICU                            | 13.0 KB                |
| `svelte-intlayer` | 컴포넌트 옆의 `.content.ts`  | 생성됨, 기본 활성화      | Intlayer (+ 어댑터를 통한 ICU) | 3.8 KB                 |
| Paraglide         | 생성된 메시지 함수           | 생성됨                   | 자체 포맷                      | 1.8 KB                 |
| `wuchale`         | 빌드 시 마크업에서 추출      | 필요 없음 (키 없음)      | 자체 포맷                      | 측정되지 않음          |
| `typesafe-i18n`   | 생성된 TS 모듈               | 생성됨                   | 자체 포맷                      | 벤치마크 대상 아님     |

라이브러리 크기는 빈 컴포넌트에서 store와 접근자만 넣었을 때의 크기로, 번들링과 minify 이후 기준입니다. 이 수치만으로는 알 수 있는 것이 많지 않습니다. Paraglide의 런타임이 작은 것은 코드가 저장소 안에 생성되기 때문입니다. 사용자가 실제로 다운로드하는 것은 라이브러리에 페이지 콘텐츠를 더한 양이며, 다음 표가 이를 측정합니다.

### 페이지가 실제로 전송하는 양

같은 앱을 페이지 단위로 측정했습니다. i18n이 없는 앱의 JavaScript는 31.5 KB(gzip)입니다. "추가 JS"는 네 가지 로딩 전략 중 각 라이브러리가 얻은 가장 좋은 결과입니다. 누출 열은 네임스페이스 없는 동적 로딩, 또는 라이브러리가 지원하는 유일한 모드를 기준으로 합니다.

| 라이브러리       | 페이지당 추가 JS (최적 전략) | 다른 페이지 콘텐츠 | 다른 로케일 콘텐츠        |
| :--------------- | :--------------------------- | :----------------- | :------------------------ |
| Intlayer         | +11.2 KB                     | 58.7%              | 19.3%                     |
| `@tolgee/svelte` | +17.5 KB                     | 90.0%              | 0%                        |
| `svelte-i18n`    | +24.4 KB                     | 90.0%              | 23.1%                     |
| Paraglide        | +29.4 KB                     | 63.1%              | 50.0% (dynamic 모드 없음) |
| `wuchale`        | +46.8 KB                     | 89.8%              | 측정되지 않음             |

버전: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n`, `wuchale`은 일부 모드에서 결과가 부분적입니다. [원본 결과](https://github.com/intlayer-org/benchmark-i18n/tree/main)에는 모든 페이지와 로케일이 포함되어 있습니다.

- [원본 결과](https://github.com/intlayer-org/benchmark-i18n/tree/main)

다른 페이지 열은 기준선과 비교해서 읽으세요. 이 Vite SPA는 모든 페이지의 마크업을 함께 번들링하기 때문에, i18n이 없는 앱도 이미 61.6%를 기록합니다. Intlayer와 Paraglide는 이 기준선에 머물러 있으므로, 다른 페이지에서 가져오는 것이 거의 없습니다. 카탈로그 기반 라이브러리는 90%까지 올라갑니다. 로케일 축에서는 Tolgee만 0%였고, Paraglide는 각 메시지의 모든 로케일을 전송합니다.

표에는 워크플로 비용이 빠져 있습니다. Paraglide는 저장소에 코드를 생성하므로, 커밋 전마다 재생성 단계가 필요하고 생성된 파일에서 merge 충돌이 생깁니다. Intlayer는 번들러 플러그인(`vite-intlayer`)이 필요하므로 빌드 없는 환경에서는 실행할 수 없습니다.

## SvelteKit i18n: 요청마다 하나의 로케일

Vite SPA에서는 모듈 수준 store가 맞습니다. 탭 하나, 사용자 한 명, 로케일 하나니까요. SvelteKit에서는 같은 모듈이 모든 방문자를 위해 서버에서 실행되므로, 한 요청에서 설정한 로케일을 다음 요청이 읽게 되고, 요청 B가 요청 A의 언어로 렌더링됩니다. 이 버그는 동시 트래픽에서만 드러나기 때문에 프로덕션까지 가는 경우가 많습니다.

각 후보의 대응 방식:

- **`svelte-i18n`**: store가 모듈 수준입니다. `hooks.server.ts`에서 로케일을 읽고, `locals`와 `load`를 거쳐 전달한 뒤, 직접 `setContext`해야 합니다.
- **Paraglide**: 라우팅을 처리하는 SvelteKit 통합을 제공하며, 공유 store가 아니라 메시지를 호출할 때마다 로케일을 읽습니다.
- **Intlayer**: 선택적 `[[locale=locale]]` 라우트 세그먼트, `hooks.server.ts`에서 헤더와 쿠키를 통한 로케일 감지, 그리고 루트 레이아웃의 `setupIntlayer(data.locale)`로 로케일을 context에 넣습니다. [SvelteKit 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_svelte_kit.md)에서 파일별로 안내합니다.

- [SvelteKit 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_svelte_kit.md)

라이브러리를 고르기 전에 라우팅 관련 질문 두 가지를 정해 두세요. 기본 로케일에 접두사를 붙일지(`/en/about` 또는 `/about`), 그리고 첫 요청에서 로케일을 어디서 읽을지(URL, 쿠키, `Accept-Language`)입니다. 두 가지 모두 SEO에는 라이브러리 자체보다 더 중요합니다.

## 커밋 활동

커밋은 각 프로젝트에 얼마나 많은 작업이 들어가는지 보여 줍니다. 모노레포는 배포하는 모든 패키지를 합산하므로, 이 수치는 품질이 아니라 활동의 신호로 읽으세요.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## npm 다운로드

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

다운로드 수는 관성을 측정합니다. 몇 년 전에 나온 라이브러리는 그때 그것을 고른 모든 프로젝트와 모든 CI 실행에서 여전히 설치되고, AI 어시스턴트는 학습 중 가장 많이 본 라이브러리를 추천하므로 다운로드가 더 늘어납니다.

## 답에 맞는 라이브러리 고르기

<AccordionGroup>
<Accordion header="Vite SPA, 소규모 팀, 적은 로케일">

`svelte-i18n`. 문서가 가장 풍부하고, `$_`는 마크업에서 자연스럽게 읽히며, `register`와 `waitLocale()`로 로케일별 지연 로딩을 처리할 수 있습니다. 첫 페인트는 `isLoading`으로 막으세요. 그렇지 않으면 원본 키가 잠깐 보입니다. 나중에 앱에 서버가 생길 수도 있다면, 모듈 store에 의존하지 말고 처음부터 로케일을 Svelte context에 넣으세요. 지금은 비용이 들지 않고, 나중에 프로덕션에서만 나타나는 버그를 막아 줍니다.

</Accordion>
<Accordion header="번역이 TMS나 ICU를 납품하는 에이전시에서 오는 경우">

`svelte-i18n`은 `intl-messageformat`을 통해 ICU를 기본으로 지원하므로 대부분의 공급처와 바로 연결됩니다. Tolgee도 ICU를 읽습니다. Paraglide와 `typesafe-i18n`은 자체 문법을 쓰므로 변환이 필요합니다. Intlayer는 `svelte-i18n` 어댑터를 통해 ICU를 읽으며, 기존 카탈로그를 그대로 유지합니다. Intlayer 자체의 `.content.ts` 포맷은 고유한 복수형 문법을 쓰므로, ICU 파이프라인은 어댑터를 거쳐야 합니다.

</Accordion>
<Accordion header="타입 안전성을 양보할 수 없는 경우">

순수 `svelte-i18n` 구성만 아니면 됩니다. 이 구성에서 타입은 직접 작성한 union뿐이고, 이는 곧바로 JSON과 어긋납니다. `typesafe-i18n`, Paraglide, Intlayer는 모두 콘텐츠에서 타입을 생성합니다. 코드베이스를 `typesafe-i18n`에 맡기기 전에 저장소 활동을 확인하세요. 각 라이브러리가 빌드 시 무엇을 잡아내는지는 [누락된 번역 감지하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md) 글에서 비교합니다.

- [누락된 번역 감지하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md)

</Accordion>
<Accordion header="저장소에 생성된 파일을 두고 싶지 않은 경우">

Paraglide와 `typesafe-i18n`은 제외됩니다. `svelte-i18n`과 Intlayer는 결과물을 `node_modules`나 빌드 디렉터리에 둡니다. Intlayer에서 `.content.ts` 파일은 직접 작성하는 소스이고, 컴파일된 사전과 타입은 `.intlayer/`에 있으며 무시(ignore)됩니다.

</Accordion>
<Accordion header="번역을 AI로 만들 예정인 경우">

그렇다면 중앙 집중식 JSON을 유지할 이유가 사라집니다. 코로케이션된 콘텐츠에 누락된 로케일을 채워 주는 CLI를 더하는 편이 더 빠릅니다. Intlayer의 `fill` 명령은 자체 API 키(OpenAI, Anthropic, Mistral, Gemini)나 로컬 모델로 실행되며, 변경된 부분만 번역합니다. Tolgee는 호스팅형 AI 번역을 판매하고, Paraglide의 README는 이제 같은 작업에 General Translation을 안내합니다.

</Accordion>
</AccordionGroup>

## 각 라이브러리의 아쉬운 점

- **`svelte-i18n`**: 비교 대상 중 가장 무거운 런타임, 키 타입 없음, 페이지별 분할 없음, 그리고 context를 직접 연결하지 않으면 SvelteKit에서 요청 간에 누출되는 모듈 수준 store.
- **Tolgee**: 키 타입 없음, 페이지별 분할 없음(다른 페이지 콘텐츠 90%). 인컨텍스트 편집이 핵심 장점입니다.
- **`typesafe-i18n`**: 감시(watcher) 프로세스, 저장소에 생성된 파일, 그리고 최근 활동이 많지 않은 저장소.
- **Paraglide**: 저장소에 커밋되고 push 전마다 재생성되는 파일, 병렬 브랜치에서의 merge 충돌, 메시지의 모든 로케일이 함께 전송됨, 로케일을 store에서 읽지 않고 호출마다 결정함. 2026년 11월부터 프로젝트는 General Translation 소유입니다.
- **`wuchale`**: 추출 방식은 흥미롭지만 아직 초기 단계입니다. Svelte 벤치마크에서는 부분적인 결과만 나왔고, React 벤치마크에서는 반응성 문제가 있었으며, 문서도 부족합니다.
- **Intlayer**: 빌드 플러그인 필수, 더 작은 생태계, 어댑터를 통해서만 ICU 지원, 그리고 설계상 콘텐츠가 코드베이스 곳곳에 흩어져 있어 번역가에게 JSON 하나로 내보내려면 도구가 필요합니다. dynamic 모드에서도 벤치마크는 페이지에서 다른 로케일 콘텐츠 19.3%를 발견했습니다.

## 코드로 보는 각 선택지

제목과 복수형이 있는 장바구니 요약이라는 같은 컴포넌트를 각 후보로 작성했습니다. 콘텐츠가 어디에 있는지, 로케일이 어떻게 저장되는지, 타입 체커가 무엇을 아는지 비교해 보세요.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU는 `intl-messageformat`으로 처리하고, 로케일은 모듈 수준 store에 저장됩니다. `$_`는 아무 문자열이나 받으며, 타입은 직접 작성한 union뿐입니다.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

모든 메시지는 생성된, 타입이 지정된 함수이며, 호출되지 않으면 tree-shaking으로 제거됩니다. `paraglide/` 폴더는 저장소 안에 생성되고, 로케일은 store가 아니라 호출할 때마다 읽습니다.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

감시 프로세스가 생성한 타입이 지정된 접근자입니다. 모델은 탄탄하지만, 생성된 파일이 저장소에 있고 프로젝트는 최근 조용합니다.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ ko: "장바구니", en: "Your cart", fr: "Votre panier" }),
    items: t({
      ko: plural({ one: "{{count}}개 항목", other: "{{count}}개 항목" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

모든 로케일이 컴포넌트 옆의 파일 하나에 들어 있습니다. `useIntlayer`는 readable store를 반환하므로 `$content`는 익숙한 자동 구독 그대로이며, 로케일은 모듈 싱글톤이 아니라 context에 유지됩니다(SSR 안전).

  </Tab>
</Tabs>

이미 `svelte-i18n`을 쓰고 있나요? [`@intlayer/svelte-i18n` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/svelte-i18n.md)는 번들러 수준에서 패키지에 alias를 걸어, Intlayer가 콘텐츠를 제공하는 동안에도 `$_`, `$date`, `$number`와 기존 플랫 키가 계속 동작하게 합니다.

- [`@intlayer/svelte-i18n` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/svelte-i18n.md)

## 결정하기 전에

**저장소 활동을 확인하세요.**

커밋, 이슈 응답 시간, 그리고 마지막 마이너 릴리스가 올해였는지. 메인테이너가 없는 좋은 설계는 예정된 마이그레이션입니다.

**npm 다운로드 수로 고르지 마세요.**

가장 많이 설치된 라이브러리는 가장 먼저 나온 라이브러리일 뿐, 2027년 Svelte 코드베이스에 맞는 라이브러리가 아닙니다. 다운로드는 적합성이 아니라 역사를 측정합니다.

![JavaScript i18n 라이브러리 티어 리스트](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**누가 메인테이너에게 비용을 대고, 무엇을 판매하는지 물어보세요.**

Svelte 후보 중 두 개는 번역을 판매하는 회사로 이어집니다:

- Paraglide: 2026년 11월 16일 General Translation에 합류했으며, README는 이제 메시지 파일 번역에 GT를 추천합니다.
- Tolgee: 라이브러리가 Tolgee 자체 플랫폼으로 들어가는 입구입니다.

메인테이너에게는 자금이 필요하고, 후원은 대부분의 오픈 소스가 살아남는 방법입니다. 그래도 로드맵에는 영향을 줍니다. 호스팅된 단어 수나 처리된 단어 수로 과금하는 회사라면 여러분의 툴체인 안에서 번역을 무료로 만들 이유가 별로 없습니다. Intlayer는 단어당 과금하지 않습니다. `intlayer fill`은 여러분의 키로 모델을 호출하고, [셀프 호스팅 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)에는 좌석, 단어, 프로젝트 제한이 없습니다.

- [셀프 호스팅 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

**AI 에이전트에 대비되어 있나요?**

에이전트는 여전히 i18n에 약합니다. 로케일을 빠뜨리고, 키를 지어내고, 메시지 문법을 섞습니다. 라이브러리가 [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)나 [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)를 제공해서 에이전트가 콘텐츠를 나열하고, 채우고, 테스트할 수 있나요? 그리고 콘텐츠 로딩이 기본적으로 최적화되어 있나요, 아니면 누군가가 분기마다 네임스페이스와 지연 import를 검토해야 하나요?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)
- [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)

**사용되지 않는 콘텐츠 감지.**

카탈로그는 커지기만 합니다. Intlayer의 빌드는 사용되지 않는 필드를 제거하고 로그로 남깁니다(`build.purge`). Paraglide는 호출되지 않는 메시지 함수가 tree-shaking되므로 구조적으로 같은 결과에 도달합니다. 나머지는 모두 정리를 여러분에게 맡깁니다.

**개발자 경험.**

첫 번역 문자열까지 걸리는 시간, 에디터 지원(hover와 정의로 이동을 지원하는 [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)), 컴포넌트에서 하드코딩된 문자열을 뽑아내는 [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md), 그리고 개발자가 아닌 사람이 pull request 없이 콘텐츠를 수정할 수 있는 방법([비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)).

- [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)

## 자주 묻는 질문

<FAQ>

<Question title="2027년에도 svelte-i18n이 무난한 기본 선택인가요?">

카탈로그가 작은 Vite SPA라면 그렇습니다. 문서가 가장 풍부하고, ICU 호환성은 많은 팀에게 중요합니다. SvelteKit이거나 페이지가 수십 개를 넘어가면 그 비용(타입 없음, 범위 지정 없음, 공유 store)이 쌓이기 시작합니다.

</Question>

<Question title="SvelteKit SSR에서 안전한 Svelte i18n 라이브러리는 무엇인가요?">

로케일을 요청 단위로 유지하는 라이브러리입니다. Paraglide는 호출할 때마다 로케일을 결정하고, Intlayer는 Svelte context에 보관합니다. `svelte-i18n`도 `locals`, `load`, `setContext`로 로케일을 직접 전달하면 동작합니다.

</Question>

<Question title="Paraglide의 tree-shaking은 실제로 효과가 있나요?">

페이지 기준으로는 그렇습니다. 벤치마크에서 Paraglide는 다른 페이지에서 가져오는 것이 거의 없었습니다. 로케일별로는 분할하지 않으므로, 메시지의 모든 로케일이 페이지와 함께 전송됩니다. 두 가지 모두 여러분의 스택에서 직접 확인하세요.

</Question>

<Question title="라이브러리 선택이 SEO에 영향을 주나요?">

간접적으로 영향을 줍니다. 크롤러가 신경 쓰는 것은 라우팅, `hreflang`, `<html lang>`, 그리고 텍스트가 서버 렌더링된 HTML에 들어 있는지 여부입니다. [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)를 참고하세요.

- [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## 더 알아보기

- [Svelte i18n 벤치마크: 번들 크기, 누출, 로케일 전환 시간](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md)
- [드롭인 `svelte-i18n` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/svelte-i18n.md)
- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)
- [컴파일러 vs 선언적 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)
- [컴포넌트별 vs 중앙 집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)
- [빌드 시 번들 최적화가 동작하는 방식](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)
- [Vite + Svelte 앱에 i18n 설정하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+svelte.md)
- [SvelteKit 앱](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_svelte_kit.md)

다른 프레임워크용 같은 가이드

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_solid_i18n_library.md)
