---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "JavaScript 앱을 위한 소프트웨어 현지화 도구 (2027)"
description: "JavaScript 앱에 필요한 현지화 도구: i18n 라이브러리, 문자열 추출, AI 번역 또는 기계 번역, TMS 또는 CMS, CI 검사와 SEO 감사."
keywords:
  - 현지화 소프트웨어
  - 현지화 도구
  - 소프트웨어 현지화 도구
  - 현지화 플랫폼
  - 앱 현지화
  - i18n 도구
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# 소프트웨어 현지화 도구: JavaScript 앱을 위한 스택

"현지화 소프트웨어"는 매우 다른 것들을 가리킵니다. React 라이브러리, 문자열을 추출하는 명령어, 번역 플랫폼, 기계 번역 API, CI 검사 등입니다. 현지화 도구 목록은 보통 이들을 섞어 놓기 때문에 비교하기 어렵습니다.

이 가이드는 작업을 여섯 개의 계층으로 나누고, 각 계층의 대표 도구를 소개하며, JavaScript 앱에서 잘 작동하는 세 가지 스택을 보여 줍니다. 도구가 다른 네이티브 모바일, 게임, 문서는 다루지 않습니다.

## 목차

<TOC/>

## 여섯 개의 계층

| 계층               | 역할                                       | 대표 도구                                                                   |
| :----------------- | :----------------------------------------- | :-------------------------------------------------------------------------- |
| 1. i18n 라이브러리 | 올바른 텍스트, 복수형, 날짜, 숫자를 렌더링 | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer    |
| 2. 추출            | 하드코딩된 문자열을 컴포넌트 밖으로 옮기기 | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`     |
| 3. 번역            | 나머지 로케일 만들기                       | 번역가, DeepL, Google 번역, LLM(OpenAI, Anthropic, Mistral)                 |
| 4. 관리            | 사람이 번역을 편집하고 검토하게 하기       | TMS(Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, 비주얼 에디터 |
| 5. 품질 검사       | 릴리스 전에 누락되거나 깨진 번역 찾기      | 타입, 누락 키 테스트, 의사 로케일, ICU 검증                                 |
| 6. 배포와 SEO      | 사용자와 크롤러에게 올바른 로케일 제공     | 로케일 라우팅, `hreflang`, 현지화된 사이트맵, 번들 감사                     |

가장 많은 관심을 받는 것은 4계층입니다. 영업팀이 뒤에 있는 계층이기 때문입니다. 제 경험상 프로덕션 버그는 1, 5, 6계층에서 나옵니다.

## 1. i18n 라이브러리

라이브러리는 콘텐츠가 어디에 있고, 그중 얼마가 브라우저에 도달하는지를 결정합니다. [TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)에서 대부분의 라이브러리는 namespace를 손으로 나누기 전까지 다른 모든 페이지의 콘텐츠(번들 속 번역 콘텐츠의 약 90%)를 함께 보냈습니다. 다운로드 수가 아니라 이 기준으로 고르세요. [React 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)에서 선택 과정을 설명합니다.

- [TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)
- [React 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)

## 2. 추출

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

추출 도구는 세 가지 수준에서 작동합니다. 키 추출 도구(`formatjs extract`, `i18next-cli extract`)는 이미 함수로 감싼 키를 모아 카탈로그에 씁니다. 메시지 추출 도구(`lingui extract`)는 원문을 키로 사용하므로, 키를 만드는 대신 텍스트를 매크로로 감쌉니다. 코드 재작성 도구는 하드코딩된 텍스트를 스스로 찾습니다. `i18next-cli localize`는 그것을 `t()`로 감싸고 프로젝트를 Locize에 연결하며, Intlayer 컴파일러는 그것을 저장소 안의 각 컴포넌트 옆 콘텐츠 파일로 옮깁니다.

- [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [컴파일러 vs 선언형 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

## 3. 번역

세 가지 방법이 있고, 함께 쓰이는 경우가 많습니다.

- 사내 또는 에이전시의 사람 번역가는 마케팅 문구와 법률 문서에 가장 잘 맞지만, 가장 느리고 비싼 선택지입니다.
- 기계 번역(DeepL, Google 번역)은 빠르고 저렴하지만, 문장 단위로 작업하고 제품에 대해 아무것도 모릅니다.
- 대규모 언어 모델은 컨텍스트를 받을 수 있습니다. 컴포넌트, 어조, 유지해야 할 용어 등입니다. 그래서 많은 팀이 이제 UI 번역을 LLM 초안으로 시작합니다.

모델 호출이 어디서 일어나는지가 청구 금액을 좌우합니다. TMS 안에서는 AI 번역이 플랫폼의 조건으로 과금됩니다. 자신의 CLI에서 호출하면 모델 프로바이더에 직접 비용을 냅니다.

## 4. 관리

사람들이 "현지화 플랫폼"이라고 부르는 계층입니다. 두 가지 모델이 있습니다.

- TMS는 모든 문자열의 사본을 보관하고 저장소와 동기화합니다. 번역가나 에이전시가 대부분의 작업을 할 때 적합합니다. [번역 관리 시스템이 하는 일](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/translation_management_system.md)을 참고하세요.
- 저장소가 단일 진실 공급원으로 남고, 그 위에 코드를 쓰지 않는 사람을 위한 비주얼 에디터나 CMS를 둡니다. 개발자와 AI가 대부분의 작업을 할 때 적합합니다.

- [번역 관리 시스템이 하는 일](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/translation_management_system.md)

## 5. 품질 검사

번역 버그가 프로덕션까지 가는 이유는 아무도 확인하지 않기 때문입니다. 네 가지 검사로 대부분을 잡을 수 있습니다.

- 키에 타입을 붙여 `t("checkout.totl")`이면 build가 실패하게 합니다.
- CI에서 누락 번역 테스트를 돌려 절반만 번역된 로케일이 배포되지 않게 합니다.
- 플레이스홀더와 복수형을 검증해 `{count}`가 `{개수}`로 번역되지 않게 합니다.
- 의사 로케일로 하드코딩된 문자열과 긴 텍스트에서 깨지는 레이아웃을 찾습니다.

- [누락된 번역 감지하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md)
- [번역 테스트하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_testing_strategies.md)

## 6. 배포와 SEO

검색 엔진이 찾지 못하는 번역 페이지, 또는 JavaScript에 다른 9개 언어를 싣고 있는 번역 페이지는 절반만 완성된 것입니다. URL의 로케일, `<html lang>`, 서로를 가리키는 `hreflang` alternate, 현지화된 사이트맵, 그리고 다른 로케일의 콘텐츠가 번들에 얼마나 들어가는지 확인하세요. [i18n SEO 스캐너](https://intlayer.org/i18n-seo-scanner)는 모든 공개 URL에서 이 검사를 수행하고, `npx intlayer scan`은 CI에서 같은 검사를 실행합니다.

- [i18n SEO 스캐너](https://intlayer.org/i18n-seo-scanner)
- [scan 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/scan.md)
- [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)

## 잘 작동하는 세 가지 스택

<Tabs defaultTab="classic">
  <Tab label="TMS 중심" value="classic">

번역가나 에이전시가 있고 여러 플랫폼을 가진 제품을 위한 스택입니다.

- 라이브러리: `react-i18next`, `next-intl` 또는 `vue-i18n`
- 추출: 라이브러리 자체의 추출 도구
- 번역: TMS의 번역가, 초안으로 기계 번역
- 관리: Crowdin, Lokalise 또는 Phrase, GitHub 연동으로 동기화
- 검사: CI의 누락 키 스크립트

검증되었고 문서도 잘 갖춰진 스택입니다. 단어나 좌석 단위로 비용을 내며, 동기화 사이에 저장소와 플랫폼의 내용이 어긋날 수 있습니다.

  </Tab>
  <Tab label="저장소 중심" value="repo">

개발자가 문구를 책임지고 AI가 초안을 쓰는 JavaScript 앱을 위한 스택입니다.

- 라이브러리와 추출: Intlayer, 컴파일러 또는 `.content.ts` 파일
- 번역: 자신의 AI 키나 로컬 모델로 `intlayer fill`
- 관리: pull request, 그리고 비주얼 에디터 또는 셀프 호스팅 CMS
- 검사: 생성된 타입, CI의 `intlayer test`와 `intlayer scan`

진실 공급원이 하나뿐이고 단어 단위 청구도 없지만, JavaScript 프레임워크로 한정되며 번역 메모리가 없습니다.

  </Tab>
  <Tab label="하이브리드" value="hybrid">

기존 라이브러리가 있고 마케팅팀이 쓰는 TMS가 있는 팀을 위한 스택입니다.

- 라이브러리: Intlayer 호환 어댑터나 JSON 동기화 플러그인을 통해 지금 것을 유지
- 번역: 앱에는 `intlayer fill`, 마케팅 페이지에는 TMS
- 관리: 번역가에게는 TMS, 개발자에게는 비주얼 에디터
- 검사: CI의 `intlayer test`

재작성 없이 앱 문자열에 드는 단어 단위 비용을 줄입니다.

- [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)
- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)

  </Tab>

</Tabs>

## 자주 묻는 질문

<FAQ>

<Question title="현지화 소프트웨어란 무엇인가요?">

제품을 다른 언어와 지역에 맞게 조정하는 소프트웨어입니다. 앱의 경우 코드 안의 i18n 라이브러리와, 텍스트를 추출, 번역, 검토, 테스트, 배포하는 도구를 뜻합니다. 번역 관리 시스템은 이 도구 중 하나일 뿐, 스택 전체가 아닙니다.

</Question>

<Question title="무료 현지화 소프트웨어가 있나요?">

있습니다. i18n 라이브러리는 오픈 소스입니다. 번역 관리의 경우 Weblate와 Intlayer는 셀프 호스팅 시 무료이고, Intlayer의 CLI는 자신의 AI 키로 번역합니다. 호스팅형 TMS는 보통 작은 무료 요금제를 제공합니다.

</Question>

<Question title="AI가 현지화 도구를 대체할 수 있나요?">

AI는 번역 단계의 대부분을 대체하지만, 나머지는 대체하지 못합니다. 텍스트를 렌더링할 라이브러리, 모델이 놓친 부분을 잡는 검사, 사람이 검토하고 수정할 방법은 여전히 필요합니다.

</Question>

</FAQ>

## 더 알아보기

- [번역 관리 시스템이란](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/translation_management_system.md)
- [앱을 여러 언어로 번역하는 방법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_translate_an_app.md)
- [Crowdin 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/crowdin.md)
- [Lokalise 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/Lokalise.md)
- [Phrase 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/phrase.md)
- [i18n 라이브러리 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)
