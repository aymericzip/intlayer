---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JS 앱을 위한 오픈소스 Phrase Strings 대안"
description: "JavaScript 앱 관점에서 Phrase Strings와 Intlayer 비교: 가격 모델, 개발자 워크플로, 자신의 키로 하는 AI 번역, 셀프 호스팅과 한계."
keywords:
  - phrase 대안
  - phrase strings 대안
  - memsource 대안
  - phrase tms
  - 오픈소스 tms
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 초기 버전
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# JavaScript 앱을 위한 오픈소스 Phrase Strings 대안

Phrase는 하나의 브랜드 아래 두 제품이 있습니다. 문서용 번역 관리 시스템(TMS)인 Memsource가 2021년 1월, 소프트웨어 문자열을 키 기반으로 관리하는 도구인 Phrase를 인수했습니다. 2022년 9월 브랜드가 통합되면서 Memsource는 Phrase TMS가 되었고, 원래 제품은 Phrase Strings가 되었습니다.

이 역사를 보면 Phrase가 누구를 위한 도구인지 알 수 있습니다. 번역을 하나의 부서로 운영하며 번역 에이전시, 번역 메모리, 품질 점수, 그리고 문서·앱·마케팅 콘텐츠를 아우르는 워크플로를 다루는 현지화 팀입니다. 실제로는 전혀 다른 모습의 팀도 많습니다. 개발자 몇 명이 JavaScript 앱을 출시하고 대부분을 AI로 번역하는 팀입니다.

## 목차

<TOC/>

## 짧은 답

다음과 같다면 Phrase를 유지하세요.

- 현지화 팀이 번역 에이전시와 프리랜서 번역가를 관리하고, 번역 메모리와 품질 점수를 사용한다
- 앱 외에도 문서, InDesign 파일, 자막을 번역한다
- 구매 부서가 SSO, 감사 로그, 지원 계약을 갖춘 엔터프라이즈 공급업체를 요구한다

다음과 같다면 Intlayer를 검토하세요.

- 번역은 개발자가 책임지고, 따로 갖출 현지화 부서가 없다
- 앱이 React, Next.js, Vue, Nuxt, Svelte, Angular 또는 다른 JavaScript 프레임워크에서 동작한다
- AI 번역 비용을 모델 제공자에게 직접 내고, 모든 것을 셀프 호스팅할 수 있는 선택지를 원한다

## Phrase의 수익 구조

Phrase는 세 갈래로 플랜을 판매합니다. 비즈니스, 개발자와 디자이너, 프리랜서와 LSP입니다. 가격 페이지에서는 플랫폼을 통한 전문 번역도 단어당 미화 0.06달러부터 판매합니다(2026년 12월 10일 확인).

정당한 사업이고, 플랫폼도 이를 중심으로 만들어져 있습니다. AI 초벌 번역, 사람의 검토가 필요한 세그먼트를 표시하는 품질 점수, 클릭 한 번으로 연결되는 번역 업체가 그것입니다. 기능을 만든 개발자가 AI 번역을 검토하는 것으로 충분한 앱이라면, 쓰지 않는 파이프라인에 돈을 내는 셈입니다.

## 개발자 워크플로 비교

Phrase Strings에서는 코드가 키를, 플랫폼이 텍스트를 가집니다. 일반적인 흐름은 다음과 같습니다.

1. 개발자가 JSON 또는 YAML 파일에 키를 추가하고 Phrase CLI나 GitHub 동기화로 푸시한다.
2. 번역가나 AI가 Phrase에서 다른 로케일을 채운다.
3. 릴리스 전에 개발자가 번역을 다시 가져온다.

Intlayer에서는 흐름이 저장소 안에 머뭅니다.

1. 개발자가 컴포넌트와 그 `.content.ts` 파일을 작성하거나, `npx intlayer extract`로 컴포넌트에서 문자열을 추출한다.
2. `npx intlayer fill`이 빠진 로케일을 자신의 AI 키로 번역한다.
3. 로케일이 아직 빠져 있으면 `npx intlayer test`가 CI를 실패시킨다.

<iframe title="Intlayer를 사용하여 next-intl JSON 번역 자동화하는 방법" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

동기화 단계가 없으니 저장소와 플랫폼 사이에 충돌이 없고, 아무도 실행하지 않은 pull 때문에 릴리스가 막히지도 않습니다. 개발자가 아닌 사람에게도 화면은 있습니다. 비주얼 에디터는 실행 중인 앱을 편집하고 콘텐츠 파일에 다시 기록하며, CMS는 배포 없이 바뀌는 콘텐츠를 편집합니다.

- [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)
- [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
- [test 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/test.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)

## 나란히 비교

|                  | Phrase Strings                            | Intlayer                                  |
| :--------------- | :---------------------------------------- | :---------------------------------------- |
| 대상             | 현지화 팀, 번역 에이전시, 대기업          | JavaScript 앱을 출시하는 개발자           |
| 라이선스         | 독점                                      | MIT (Studio: Apache 2.0 + Commons Clause) |
| 호스팅           | Phrase 클라우드                           | 무료 셀프 호스팅 또는 Intlayer 클라우드   |
| AI 번역          | 내장, Phrase 플랜 기준                    | 자신의 키 또는 로컬 모델                  |
| 사람 번역        | 플랫폼에서 판매, 단어당 미화 0.06달러부터 | 자체 리뷰어                               |
| 번역 메모리, QA  | 있음                                      | 없음                                      |
| 기준 원본        | 저장소와 동기화되는 Phrase 프로젝트       | 저장소, 선택적으로 CMS                    |
| 타입 안전성      | 사용하는 i18n 라이브러리에 따라 다름      | 콘텐츠에서 생성                           |
| AI 에이전트      | MCP 서버                                  | MCP 서버, Agent Skills, LSP               |
| 문서             | 있음, Phrase TMS를 통해                   | Markdown만(`intlayer doc translate`)      |
| 플랫폼           | 모두                                      | JavaScript 프레임워크만                   |
| i18n 및 SEO 감사 | 없음                                      | `intlayer scan`, Chrome 확장 프로그램     |

## Intlayer의 한계

- 현지화 팀이 의존하는 도구가 하나도 없습니다. 번역 메모리, 용어집 관리, 품질 점수, 공급업체 관리가 없습니다. 용어와 어조는 `applicationContext` 프롬프트에 적습니다.
- 문서 형식은 Markdown뿐입니다. Word, InDesign, 자막은 지원하지 않습니다.
- JavaScript 프레임워크만 지원합니다. PHP, Ruby, Python, Java, .NET, 네이티브 iOS, 네이티브 Android는 지원하지 않습니다. React Native와 Expo는 지원합니다.
- 셀프 호스팅한다면 백업, 업그레이드, 모델 비용은 직접 부담합니다.

## '무료'가 포함하는 것

Intlayer는 처음부터 끝까지 MIT (Studio: Apache 2.0 + Commons Clause)입니다. 라이브러리, CLI, 비주얼 에디터, CMS 백엔드, 대시보드가 모두 해당합니다. 셀프 호스팅 모드에서는 백엔드가 과금을 완전히 끕니다. 좌석, 프로젝트, 저장 공간 제한이 없고, AI는 자신의 제공자 설정으로 동작합니다. 호스팅되는 Intlayer 클라우드에는 서버를 운영하고 싶지 않은 팀을 위한 유료 플랜이 있습니다.

그래도 두 가지는 비용을 냅니다. 실행할 머신, 그리고 모델이 소비하는 토큰입니다.

- [셀프 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

## 자주 묻는 질문

<FAQ>

<Question title="Phrase와 Memsource는 같은 것인가요?">

Memsource가 2021년 1월 Phrase를 인수했고, 2022년 9월 두 브랜드가 통합되었습니다. Memsource TMS는 Phrase TMS가, 원래의 Phrase 제품은 Phrase Strings가 되었습니다.

</Question>

<Question title="Phrase의 오픈소스 대안이 있나요?">

JavaScript 앱이라면 Intlayer가 Phrase Strings를 대체하며 Apache-2.0 + Commons Clause으로 셀프 호스팅할 수 있습니다. 문서 번역과 전통적인 TMS 워크플로에는 GPL 기반의 완전한 오픈소스인 Weblate가 있습니다. Tolgee는 오픈 코어로, 코드 대부분은 Apache-2.0이지만 엔터프라이즈 기능에는 라이선스 키가 필요합니다.

</Question>

<Question title="Intlayer를 기존 스택에 통합할 수 있나요?">

스택이 JavaScript라면 가능합니다. 호환 어댑터가 `next-intl`, `vue-i18n`, `react-i18next`, `react-intl`, Lingui의 API를 유지하고, 동기화 플러그인이 JSON이나 PO 파일을 그대로 둡니다.

- [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>

<Question title="Phrase와 Intlayer를 함께 쓸 수 있나요?">

네. Intlayer는 콘텐츠를 JSON이나 PO 파일로 쓸 수 있고, Phrase Strings가 이를 가져올 수 있습니다. 마케팅 문서에는 Phrase를 유지하고, 앱은 개발자가 Intlayer로 관리하게 할 수 있습니다.

</Question>

</FAQ>

## 더 알아보기

- [Crowdin 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/crowdin.md)
- [Lokalise 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/Lokalise.md)
- [CI/CD에서 번역 자동화하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
