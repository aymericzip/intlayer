---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "2027년 최고의 Vue i18n·Nuxt i18n 라이브러리"
description: "Vue 3와 Nuxt에서 vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide, Intlayer 비교: 번들 크기, 키 타입, SSR을 벤치마크 데이터와 함께 정리했습니다."
keywords:
  - vue 최고의 i18n 라이브러리
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - vue 국제화
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - vue i18n 라이브러리 비교
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# 최고의 Vue i18n·Nuxt i18n 라이브러리: 2027년 선택 가이드

"Vue i18n"은 일반적인 용어이면서, 거의 모든 사람이 설치하는 라이브러리의 이름이기도 합니다. `vue-i18n`은 좋은 기본 선택지이지만 유일한 선택지는 아니며, 선택을 좌우해야 할 질문들(SSR 여부, 페이지 수, 번역 작성 주체)은 `npm install` 전에 거의 던져지지 않습니다.

이 가이드는 Vite + Vue 3와 Nuxt를 다룹니다. 수치는 2026년 12월 5일에 실행한 [Vue 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md)에서 가져왔습니다. 10개 페이지로 된 같은 Vite + Vue 앱을 라이브러리별로 빌드한 결과입니다.

- [Vue 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md)

## 짧은 답

대부분의 Vue와 Nuxt 프로젝트는 다음 기본값으로 충분합니다.

- **로케일이 몇 개뿐인 Vite + Vue 3 앱**: Composition API 모드의 `vue-i18n`에, 런타임 전용 빌드를 위한 `@intlify/unplugin-vue-i18n`을 더하세요. 생태계가 가장 크고, 이 규모라면 `import()`로 로케일별 지연 로딩만 해도 충분합니다.
- **현지화된 라우트, `hreflang`, SEO 태그가 필요한 Nuxt 앱**: `@nuxtjs/i18n`. `vue-i18n`을 감싸고, 라우팅, 언어 감지, head 태그를 코드 없이 처리합니다.
- **번역이 TMS나 에이전시에서 ICU로 들어온다면**: Tolgee는 ICU를 기본으로 읽습니다. `vue-i18n`은 고유한 복수형 문법을 쓰므로 ICU를 쓰려면 커스텀 메시지 컴파일러가 필요합니다.
- **스키마를 관리하지 않고 타입이 지정된 키를 원한다면**: Paraglide나 Intlayer. 둘 다 콘텐츠에서 타입을 생성합니다.
- **콘텐츠가 UI 레이블 이상이거나(markdown, 문장 안의 링크) AI로 번역한다면**: Intlayer. 콘텐츠 노드가 markdown과 HTML을 받고, `intlayer fill`이 여러분의 API 키로 누락된 로케일을 번역합니다.

## 목차

<TOC/>

## 라이브러리를 비교하기 전에 답해야 할 6가지 질문

1. **Vite + Vue 3 SPA인가, Nuxt인가?** SPA에서 카탈로그 비용은 JS 번들 문제입니다. Nuxt에서는 메시지가 SSR 상태에 직렬화되어 하이드레이션되므로 HTML 페이로드 문제이기도 합니다. "vue-i18n이 느리다"는 보고의 대부분이 이 때문에 Nuxt 앱에서 나옵니다.
2. **번역은 누가 작성하나?** 개발자, TMS, ICU 문자열을 납품하는 에이전시, 또는 AI 파이프라인. `vue-i18n`은 ICU가 아니라 파이프(`|`)로 구분하는 자체 복수형 문법을 씁니다. 문자열이 외부에서 들어온다면 이 점이 중요합니다.
3. **로케일과 페이지는 몇 개인가?** 로케일 2개, 페이지 5개라면 전부 전송해도 됩니다. 로케일 10개, 라우트 40개라면 그럴 수 없고, 로딩 전략이 주요 비용이 됩니다.
4. **키에 타입이 필요한가?** `vue-i18n`에서는 메시지 스키마 제네릭을 넘기지 않으면 `t("cart.totl")`도 컴파일되며, 그 스키마는 지연 로딩되는 카탈로그와 충돌합니다.
5. **콘텐츠에는 무엇이 들어가나?** UI 레이블뿐인지, 아니면 markdown, 문장 안의 링크, 로케일별 블록까지인지. 리치 콘텐츠에서는 문자열을 반환하는 `t()`가 어색해집니다.
6. **CSP가 제약 조건인가?** 기본 `vue-i18n` 빌드는 브라우저에서 `new Function`으로 메시지를 컴파일합니다. 런타임 전용 빌드에서는 `@intlify/unplugin-vue-i18n`으로 빌드 시 미리 컴파일해야 합니다.

답을 적어 두세요. 아래 내용은 모두 이 답을 기준으로 합니다.

## 한눈에 보는 라이브러리 지형

Vue 생태계는 React보다 i18n 라이브러리가 적고, 각 라이브러리는 서로 다른 아키텍처 흐름에서 나왔습니다.

![JavaScript i18n 라이브러리의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="런타임 사전 (2015 ~ 2019): vue-i18n, @nuxt/i18n">

`vue-i18n`은 2015년에 등장해 그 뒤로 줄곧 기본 선택지였습니다. `@nuxt/i18n`은 이를 감싸 로케일 라우팅, SEO 태그, 로케일별 지연 로딩을 더합니다. 메시지는 렌더 함수로 컴파일되는데, unplugin을 추가하면 빌드 시, 그렇지 않으면 브라우저에서 컴파일됩니다.

</Accordion>
<Accordion header="대안 포맷 (2020): fluent-vue">

Mozilla Fluent `.ftl` 파일은 문법을 고려한 변형을 지원하는, 더 친숙한 메시지 문법을 가져왔습니다. 키 타입이 없고, Vite 플러그인은 모든 로케일을 모든 페이지에 로드합니다.

</Accordion>
<Accordion header="컴파일러와 코로케이션 콘텐츠 (2024 ~ 2026): Paraglide, Intlayer">

Paraglide는 메시지마다 함수를 하나씩 생성하고, 나머지는 번들러가 tree-shaking하게 둡니다. Intlayer는 `.content.ts` 파일에 컴포넌트별로 콘텐츠를 선언하고, 이로부터 타입을 생성합니다.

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

`vue-i18n`은 동적 축을 지원합니다. `import()` 후에 `setLocaleMessage`를 호출하면 아무도 읽지 않는 9개 로케일을 더 이상 전송하지 않아도 됩니다. 하지만 페이지 축은 지원하지 않습니다. 로케일 카탈로그는 하나의 객체이고, 이를 로드하면 모든 페이지의 텍스트가 로드됩니다. SPA에서는 아무도 눈치채지 못합니다. 하지만 `@nuxtjs/i18n`을 쓰는 Nuxt에서 페이지가 10개를 넘으면, 모든 라우트가 다른 모든 라우트의 문자열을 두 번 싣게 됩니다. JS 청크에 한 번, SSR 페이로드에 한 번입니다.

[Vue 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md)는 이를 "다른 라우트로부터의 누출"과 "다른 로케일로부터의 누출"로 측정합니다. 3번 질문의 답이 "페이지가 많다"였다면, 이 섹션이 어떤 API 취향보다도 중요합니다. 같은 트레이드오프의 유지보수 측면은 [컴포넌트별 vs 중앙 집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md) 글에서 다룹니다.

- [Vue 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md)
- [컴포넌트별 vs 중앙 집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)

## 후보 라이브러리

![Vue i18n 라이브러리 생태계](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| 라이브러리     | 콘텐츠 모델                                      | 키 타입                   | 메시지 포맷                                  | 라이브러리 크기 (gzip) |
| :------------- | :----------------------------------------------- | :------------------------ | :------------------------------------------- | :--------------------- |
| Paraglide      | 생성된 메시지 함수                               | 생성됨                    | 자체 포맷                                    | 59.2 KB                |
| `fluent-vue`   | `.ftl` 파일 (Mozilla Fluent)                     | 없음                      | Fluent                                       | 29.5 KB                |
| `vue-i18n`     | 로케일별 중앙 카탈로그, 선택적 SFC `<i18n>` 블록 | 선택 사항 (스키마 제네릭) | 자체 포맷 (파이프 복수형)                    | 27.3 KB                |
| `@nuxtjs/i18n` | `vue-i18n`과 같음, 라우팅과 SEO 태그 추가        | `vue-i18n`과 같음         | `vue-i18n`과 같음                            | `vue-i18n` + 모듈      |
| `@tolgee/vue`  | 중앙 집중식, 인컨텍스트 편집                     | 없음                      | ICU                                          | 13.7 KB                |
| `vue-intlayer` | 컴포넌트별 `.content.ts`                         | 생성됨, 기본 활성화       | Intlayer (+ `format`으로 ICU, vue-i18n 지원) | 5.3 KB                 |

라이브러리 크기는 빈 컴포넌트에 플러그인과 컴포저블만 넣었을 때의 크기로, 번들링과 minify 이후 기준입니다. Paraglide의 수치는 주의해서 읽으세요. 코드가 저장소 안에 생성되므로, 라이브러리와 콘텐츠의 경계가 다른 라이브러리와 같지 않습니다.

버전: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n`은 벤치마크에 포함되지 않았습니다.

### 페이지가 실제로 전송하는 양

라이브러리 크기만으로는 알 수 있는 것이 많지 않습니다. 사용자가 다운로드하는 것은 라이브러리에 페이지 콘텐츠를 더한 양입니다. 같은 실행에서 i18n이 없는 앱은 페이지당 43.4 KB의 JavaScript(gzip)를 로드합니다.

- **`vue-i18n`**: 라우트별 네임스페이스와 동적 로딩을 쓰면 페이지당 65.3 KB, 다른 페이지나 다른 로케일 콘텐츠 0%. 네임스페이스가 없으면 페이지 번들에 있는 번역 콘텐츠의 90%가 다른 페이지의 것입니다.
- **`@tolgee/vue`**: 동적 로딩으로 60.8 KB. 다른 로케일은 0%로 떨어지지만, 다른 페이지는 90%에 머뭅니다.
- **`fluent-vue`**: 기본 설정으로 174.0 KB. 모든 로케일과 모든 페이지가 각 번들에 들어가며, 이번 실행에서 가장 무거운 페이지입니다.
- **Intlayer**: dynamic 빌드가 static 빌드와 같은 141.4 KB로 측정되었고, 모든 페이지와 로케일이 번들에 포함되었습니다. 9월 이후 테스트한 네 개 릴리스 모두 같았습니다. 벤치마크에서 Vue의 라우트별 분할은 아직 확인되지 않았으니, 여러분의 앱에서 직접 측정하세요.
- **Paraglide**: 실행이 완료되지 않아 페이지 단위 수치가 없습니다.

여러 Vue 앱이 부분적으로만 실행되었으며, [원본 결과](https://github.com/intlayer-org/benchmark-i18n/tree/main)에 지표별로 표시되어 있습니다.

- [원본 결과](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## 커밋 활동

커밋은 각 프로젝트에 얼마나 많은 작업이 들어가는지 보여 줍니다. 모노레포는 배포하는 모든 패키지를 합산하므로, 이 수치는 품질이 아니라 활동의 신호로 읽으세요.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## npm 다운로드

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

다운로드 수는 가장 좋은 솔루션이 아니라 가장 오래된 솔루션에 유리합니다. 몇 년 전에 나온 라이브러리는 그때 그것을 고른 모든 프로젝트, 모든 CI 실행, 그리고 그것에 의존하는 모든 패키지에서 여전히 설치됩니다. 이 수치는 새로운 선택보다 관성을 더 많이 측정합니다. AI 어시스턴트도 이를 부추깁니다. 학습한 코드에 가득한 `vue-i18n`을 기본으로 추천하기 때문입니다.

## 답에 맞는 라이브러리 고르기

<AccordionGroup>
<Accordion header="Vite SPA, 소규모 팀, 적은 로케일">

Composition 모드(`legacy: false`)의 `vue-i18n`에, 런타임 전용 빌드를 위한 `@intlify/unplugin-vue-i18n`, 그리고 `import()`로 지연 로딩되는 로케일. SFC `<i18n>` 블록으로 메시지를 컴포넌트와 함께 둘 수 있지만, 이를 둘러싼 추출 및 TMS 도구는 JSON 카탈로그보다 빈약하므로, 팀이 어느 쪽을 쓸지 일찍 정하세요.

</Accordion>
<Accordion header="번역이 TMS나 ICU를 납품하는 에이전시에서 오는 경우">

`vue-i18n`의 복수형 문법(`"no item | one item | {count} items"`)은 ICU가 아니며 이식성이 없습니다. TMS 내보내기로는 이 형식이 나오지 않고, 번역가에게 따로 알려 줘야 합니다. `vue-i18n`은 커스텀 메시지 컴파일러로 ICU를 읽을 수 있고, Tolgee는 기본으로 읽으며, Intlayer는 `format` 옵션으로 ICU나 `vue-i18n` 문자열을 읽습니다. 첫 카탈로그가 생기기 전에 포맷을 합의하세요.

</Accordion>
<Accordion header="대규모 앱, 많은 라우트, 번들 또는 SSR 페이로드 예산">

처음부터 범위가 지정된 콘텐츠와 동적 로딩을 계획하세요. `vue-i18n`은 벤치마크에서 누출 0%를 달성했지만, 라우트별 네임스페이스를 직접 설정했을 때만 그랬고, 이를 강제하는 장치는 없습니다. 공유 컴포넌트가 전역 네임스페이스를 import하면 분할이 조용히 무너집니다. Intlayer는 컴포넌트별로 콘텐츠를 선언해 라우트가 사용하는 사전만 import하도록 하지만, Vue 벤치마크에서는 아직 확인되지 않았습니다. Paraglide는 생성된 함수의 tree-shaking에 의존하며, 로케일별 로딩은 없습니다.

</Accordion>
<Accordion header="타입 안전성을 양보할 수 없는 경우">

`vue-i18n`은 `createI18n`에 스키마 제네릭을 넘겨 타입을 지정할 수 있습니다. 동작은 하지만, 카탈로그를 지연 로딩하는 순간 깨집니다. 스키마가 아직 없을 수도 있는 메시지를 기술하기 때문입니다. 이를 관리하고 싶지 않다면 콘텐츠에서 타입을 생성하는 라이브러리를 고르세요. Paraglide나 Intlayer입니다. 각 라이브러리가 빌드 시 무엇을 잡아내는지는 [누락된 번역 감지하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md) 글에서 비교합니다.

- [누락된 번역 감지하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md)

</Accordion>
<Accordion header="콘텐츠가 UI 레이블 이상인 경우">

Markdown 페이지, 중간에 `<RouterLink>`가 들어간 문장, 로케일별 컴포넌트. `vue-i18n`에는 컴포넌트 보간을 위한 `<i18n-t>`가 있는데, 동작은 하지만 장황합니다. Intlayer의 콘텐츠 노드는 markdown, HTML, 중첩 객체를 바로 받으므로, 콘텐츠가 많은 앱에 더 잘 맞습니다.

</Accordion>
<Accordion header="번역을 AI로 만들 예정인 경우">

그렇다면 중앙 집중식 JSON을 유지할 이유가 사라집니다. 코로케이션된 콘텐츠에 누락된 로케일을 채워 주는 CLI를 더하는 편이 더 빠릅니다. Intlayer의 `fill` 명령은 여러분의 API 키(OpenAI, Anthropic, Mistral, Gemini)로 실행되며, 변경된 부분만 다시 번역합니다.

</Accordion>
</AccordionGroup>

## Nuxt i18n: @nuxtjs/i18n이 더하는 것

`@nuxtjs/i18n`은 `vue-i18n`에 Nuxt 사이트에 필요한 것들을 더한 것입니다:

- 현지화된 라우트: 라우팅 전략(`prefix`, `prefix_except_default`, `prefix_and_default`, `no_prefix`)과 `useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>` 같은 헬퍼.
- 브라우저 기반 언어 감지와 쿠키 저장.
- SEO 태그: `useLocaleHead`가 `hreflang` 링크, `og:locale`, `<html lang>`을 출력합니다.
- 시작할 때 전부가 아니라 로케일별로 로드되는 로케일 파일.

페이지가 몇 개 안 되는 콘텐츠 사이트라면 이것만으로도 모듈을 쓸 이유가 충분합니다. 다만 `vue-i18n`의 한계를 공유합니다. 카탈로그가 로케일 전체를 담기 때문에, 페이지가 10개 정도를 넘어가면 SSR 페이로드에 모든 라우트의 텍스트가 실립니다. 이를 나누려면 라우트별 메시지를 직접 연결하거나, 범위가 지정된 콘텐츠로 옮겨야 합니다.

Intlayer가 콘텐츠를 제공하는 동안 `@nuxtjs/i18n` API를 유지하려면, [`@intlayer/nuxt-i18n` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/nuxtjs-i18n.md)가 라우팅 컴포저블을 그대로 재현합니다. 새로 설정한다면 [Nuxt 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md)를 참고하세요.

- [`@intlayer/nuxt-i18n` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/nuxtjs-i18n.md)
- [Nuxt 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md)

## 각 라이브러리의 아쉬운 점

- **`vue-i18n`**: 무거운 런타임, 고유한 복수형 포맷, 선택 사항이며 지연 로딩에 취약한 타입, 기본적으로 라우트별 범위 지정 없음, 조용히 쌓이는 죽은 키. Vue 3 앱에서 `legacy: true`를 그대로 두면 Vue 2 호환 레이어가 유지되고 `useI18n()` 타입을 잃습니다.
- **`fluent-vue`**: 메시지 문법은 좋지만 키 타입이 없고, 기본 Vite 설정은 모든 언어를 모든 페이지에 번들링합니다.
- **`@tolgee/vue`**: 키 타입이 없으며, 인컨텍스트 편집이 이 라이브러리를 고르는 주된 이유입니다.
- **Paraglide**: 저장소에 커밋되는 생성 파일, push 전마다 재생성, 그리고 로케일을 반응형 store에서 읽지 않고 메시지를 호출할 때마다 결정함. 프로젝트는 2026년 11월 General Translation에 합류했습니다.
- **Intlayer**: 빌드 플러그인 필수, 더 작은 생태계, 기본 문법이 ICU가 아님(ICU는 `format` 옵션이나 compat 어댑터를 거침), Vue 벤치마크에서 아직 확인되지 않은 라우트별 분할, 그리고 설계상 콘텐츠가 코드베이스 곳곳에 흩어져 있어 번역가에게 JSON 하나로 내보내려면 도구가 필요합니다.

## 코드로 보는 각 선택지

제목과 복수형이 있는 장바구니 요약이라는 같은 컴포넌트를 각 후보로 작성했습니다. 흥미로운 부분은 템플릿이 아니라, 콘텐츠가 어디에 있고 `vue-tsc`가 그것에 대해 무엇을 아는지입니다.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="스페인어">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

파이프로 구분하는 복수형은 ICU가 아니라 vue-i18n 고유의 포맷이며, `{count}`는 이름이 있는 보간입니다. 템플릿에서는 전역 `$t`를 호출할 수도 있습니다. `createI18n`에 메시지 스키마 제네릭을 넘기지 않으면 `t`는 아무 문자열이나 받습니다.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="영어">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="프랑스어">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="스페인어">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Fluent 문법은 복수형과 문법적 변형을 잘 처리합니다. 메시지 id는 타입이 없는 문자열이고, Vite 플러그인은 모든 로케일을 모든 페이지에 번들링합니다.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

모든 메시지가 생성된, 타입이 지정된 함수이므로 누락된 키는 import 오류가 됩니다. `paraglide/` 폴더는 저장소 안에 생성되고 변경될 때마다 재생성됩니다.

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
      ko: plural({ one: "{{count}}개 상품", other: "{{count}}개 상품" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

모든 로케일이 컴포넌트 옆의 파일 하나에 들어 있습니다. 타입은 빌드 시 생성되므로 `title`은 자동 완성되고, 오타가 있으면 `vue-tsc`가 실패합니다. `<title />`은 비주얼 에디터가 대상으로 삼을 수 있는 노드를 렌더링하고, `{{ items(props.count) }}`는 일반 문자열을 반환합니다.

  </Tab>
</Tabs>

이미 `vue-i18n`을 쓰고 있나요? [`@intlayer/vue-i18n` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/vue-i18n.md)는 번들러 수준에서 패키지에 alias를 걸어, Intlayer가 콘텐츠를 제공하는 동안에도 `useI18n()`, `$t`, 파이프 복수형, `v-t`가 계속 동작하게 합니다. 이후 어댑터에서 벗어나는 방법은 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_vue-i18n_to_intlayer.md)에서 다루며, [Nuxt 전용 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_nuxtjs_i18n_to_intlayer.md)도 있습니다.

- [`@intlayer/vue-i18n` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/vue-i18n.md)
- [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_vue-i18n_to_intlayer.md)
- [Nuxt 전용 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_nuxtjs_i18n_to_intlayer.md)

## 결정하기 전에

기능 비교표는 라이브러리가 오늘 무엇을 하는지 알려 줍니다. 아래 항목들은 그 라이브러리와 함께 지내는 것이 어떨지 알려 줍니다.

**저장소 활동을 확인하세요.**

커밋, 이슈 응답 시간, 그리고 마지막 마이너 릴리스가 올해였는지. 메인테이너가 없는 좋은 설계는 예정된 마이그레이션입니다.

![JavaScript i18n 라이브러리 티어 리스트](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**누가 메인테이너에게 비용을 대고, 무엇을 판매하는지 물어보세요.**

여러 Vue i18n 라이브러리가 번역 관리 서비스를 판매하는 회사와 연결되어 있습니다:

- `vue-i18n`: Crowdin이 메인테이너의 GitHub 스폰서입니다.
- `@tolgee/vue`: 라이브러리가 Tolgee 자체 플랫폼으로 들어가는 입구입니다.
- Paraglide: 2026년 11월 16일 General Translation에 합류했으며, README는 이제 메시지 파일 번역에 GT를 추천합니다.

메인테이너에게는 자금이 필요하고, 후원은 대부분의 오픈 소스가 살아남는 방법입니다. 그래도 로드맵에는 영향을 줍니다. 호스팅되거나 처리된 단어 수로 과금하는 회사라면 여러분의 툴체인 안에서 번역을 무료로 만들 이유가 별로 없습니다. Intlayer는 단어당 과금하지 않습니다. `intlayer fill`은 여러분의 키로 모델을 호출하고, [셀프 호스팅 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)에는 좌석, 단어, 프로젝트 제한이 없습니다.

- [셀프 호스팅 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

**AI 에이전트에 대비되어 있나요?**

에이전트는 여전히 i18n에 약합니다. 로케일을 빠뜨리고, 키를 지어내고, 메시지 문법을 섞습니다. 라이브러리가 [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)나 [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)를 제공해서 에이전트가 콘텐츠를 나열하고, 채우고, 테스트할 수 있나요? 그리고 콘텐츠 로딩이 기본적으로 최적화되어 있나요, 아니면 누군가가 분기마다 네임스페이스와 지연 import를 검토해야 하나요?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)
- [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)

**사용되지 않는 콘텐츠 감지.**

카탈로그는 커지기만 합니다. Intlayer의 빌드는 사용되지 않는 필드를 제거하고 로그로 남깁니다(`build.purge`). Paraglide는 호출되지 않는 메시지 함수가 tree-shaking되므로 구조적으로 같은 결과에 도달합니다. 나머지는 모두 정리를 여러분에게 맡깁니다.

**개발자 경험.**

hover로 번역을 보여 주는 [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)나 [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md), 콘텐츠를 채우고 테스트하는 [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md), 하드코딩된 문자열을 추출하는 [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md), 그리고 개발자가 아닌 사람이 pull request 없이 콘텐츠를 수정할 수 있는 방법([비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)나 [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md))이 있는지 확인하세요.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

## 자주 묻는 질문

<FAQ>

<Question title="2027년에도 vue-i18n이 무난한 기본 선택인가요?">

대부분의 Vue 앱에서는 그렇습니다. 생태계가 가장 크고, 문서가 충실하며, 비용도 예측 가능합니다. 무거운 런타임, 고유한 복수형 포맷, 그리고 직접 만들고 지켜야 하는 라우트별 범위 지정이죠.

</Question>

<Question title="Vue 3에서는 어떤 vue-i18n 버전을 쓰나요?">

버전 9 이상은 Vue 3용이고, 버전 8은 Vue 2용입니다. Vue 3에서는 Composition API(`legacy: false`)와 `<script setup>` 안의 `useI18n()`을 사용하세요.

</Question>

<Question title="Nuxt에서 @nuxtjs/i18n을 쓸까요, vue-i18n을 직접 연결할까요?">

라우팅이 특이하거나 페이지가 적은 앱이 아니라면 모듈을 쓰세요. 직접 연결하면 로케일 라우트, 미들웨어, `hreflang`, 사이트맵을 모두 다시 만들어야 하는데, 이는 보기보다 손이 많이 갑니다.

</Question>

<Question title="컴파일러 기반 라이브러리가 필요한가요?">

번들 크기, SSR 페이로드, 생성된 타입, 빌드 시 누락 키 검사가 실제 요구 사항일 때만 필요합니다. 컴파일러가 주는 이점과 잘못될 수 있는 지점은 [컴파일러 vs 선언적 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md) 글에서 설명합니다.

- [컴파일러 vs 선언적 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

</Question>

<Question title="라이브러리 선택이 SEO에 영향을 주나요?">

간접적으로 영향을 줍니다. 크롤러가 신경 쓰는 것은 라우팅, `hreflang`, `<html lang>`, 그리고 텍스트가 서버 렌더링된 HTML에 들어 있는지 여부입니다. [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)를 참고하세요.

- [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## 더 알아보기

- [Vue i18n 벤치마크: 번들 크기, 누출, 로케일 전환 시간](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md)
- [vue-i18n vs Intlayer, 기능별 비교](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/vue-i18n_vs_intlayer.md)
- [vue-i18n은 시대에 뒤처졌을까?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/is_vue-i18n_outdated.md)
- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)
- [컴파일러 vs 선언적 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)
- [컴포넌트별 vs 중앙 집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)
- [Vite + Vue 앱에 i18n 설정하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+vue.md)
- [Nuxt 앱](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md)

다른 프레임워크용 같은 가이드

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_solid_i18n_library.md)
