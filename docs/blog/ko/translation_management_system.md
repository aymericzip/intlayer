---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "번역 관리 시스템(TMS)이란? 2027 가이드"
description: "번역 관리 시스템이 하는 일, TMS 요금 방식, 오픈 소스 TMS, 그리고 AI로 번역하는 개발 팀이 TMS 없이 지낼 수 있는 경우를 정리했습니다."
keywords:
  - 번역 관리 시스템
  - TMS
  - TMS란
  - 오픈 소스 번역 관리 시스템
  - 번역 관리 소프트웨어
  - 무료 번역 관리 시스템
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# 번역 관리 시스템이란 무엇이고, 아직도 필요할까?

번역 관리 시스템(TMS, translation management system)은 제품의 텍스트를 모든 언어로 저장하고, 번역가나 기계 번역에 보내고, 번역된 파일을 다시 제품으로 전달하는 소프트웨어입니다. 문자열이 쓰이는 코드와 그것을 번역하는 사람 사이에 놓입니다.

20년 동안 이 중간 계층은 꼭 필요했습니다. 번역가는 Git 저장소에서 일할 수 없었고, 번역은 별도의 워크플로가 필요할 만큼 느리고 비쌌습니다. 이후 대규모 언어 모델이 번역을 빠르고 저렴하게 만들면서 그 워크플로가 존재할 이유도 상당 부분 사라졌습니다. 아래에서는 오늘날 TMS가 하는 일, 요금 방식, 오픈 소스 TMS, 그리고 개발 팀이 TMS를 건너뛸 수 있는 경우를 다룹니다.

## 목차

<TOC/>

## TMS가 하는 일

대부분의 TMS는 같은 작업을 다룹니다.

- 코드와 동기화: CLI나 Git 연동으로 원본 문자열을 플랫폼에 올리고, 번역을 파일이나 pull request로 가져옵니다.
- 번역가용 에디터: 문자열을 하나씩 원문, 코멘트, 스크린샷, 페이지 실시간 미리보기와 함께 보여 줍니다.
- 번역 메모리와 용어집: 이미 번역한 문장을 재사용하고, 합의한 용어를 강제합니다.
- 기계 번역과 AI 번역: DeepL, Google 또는 대규모 언어 모델이 만든 초안.
- 워크플로: 언어 배정, 검토, 승인, 로케일별 진행 상황 추적.
- 품질 검사: 누락된 플레이스홀더, 길이 제한, 일관되지 않은 용어.
- 배포: 저장소의 파일, 또는 모바일 앱을 위한 CDN 기반 over-the-air 업데이트.

## TMS 요금 방식

세 가지 측정 단위가 있고, 함께 쓰이는 경우가 많습니다.

| 측정 단위       | 무엇을 세는가                                    | 예시                                                   |
| :-------------- | :----------------------------------------------- | :----------------------------------------------------- |
| Hosted words    | 저장되어 있는 동안의 원본 단어 수 × 대상 언어 수 | Crowdin: 500단어를 10개 언어로 하면 5,000 hosted words |
| Processed words | 사람, 가져오기, AI가 만들거나 수정한 모든 단어   | Lokalise: 바뀐 텍스트에 AI를 다시 돌리면 다시 집계됨   |
| 좌석            | 접근 권한이 있는 사람 수, 때로는 역할별          | 개발자, 번역가, 검토자 좌석의 가격이 각각 다름         |

플랫폼과 별도로 사람의 번역을 단어 단위로 판매하는 업체도 있습니다. Phrase는 전문 번역을 단어당 0.06달러부터 제시합니다.

가격을 비교할 때는 자신의 성장에 맞춰 예측해 보세요. hosted words는 로케일을 추가할 때마다, processed words는 수정할 때마다(AI 수정 포함), 좌석은 팀이 커질 때마다 늘어납니다.

## TMS 현황

가격은 2026년 12월 10일 기준 각 업체의 요금 페이지에서 가져왔습니다.

| TMS      | 라이선스                                  | 셀프 호스팅            | 요금 기준                                         |
| :------- | :---------------------------------------- | :--------------------- | :------------------------------------------------ |
| Crowdin  | 독점                                      | 불가                   | Hosted words, Pro 월 75달러부터(연간 결제)        |
| Lokalise | 독점                                      | 불가                   | Processed words, 월 149달러부터                   |
| Phrase   | 독점                                      | 불가                   | 플랫폼 요금제 + 단어 단위 번역                    |
| Locize   | 독점, i18next 팀이 개발                   | 불가                   | 단어 수와 언어 수, 무료 요금제 이후 월 7달러부터  |
| Tolgee   | 오픈 코어: Apache-2.0 + EE 라이선스       | 가능                   | 클라우드 월 59유로부터(연간 결제), EE 라이선스 키 |
| Weblate  | GPL-3.0                                   | 가능                   | 셀프 호스팅 무료, 호스팅은 유료                   |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | 가능, 사용량 제한 없음 | 셀프 호스팅 무료, 클라우드 요금제                 |

일부 TMS 업체는 i18n 라이브러리에도 자금을 댑니다. i18next의 README는 Locize를 제작자들의 공식 서비스로 소개합니다. Crowdin은 `next-intl`, Lingui, `vue-i18n`을 후원해 왔습니다. Paraglide는 2026년 11월 General Translation에 합류했습니다. 단어 단위로 과금하는 플랫폼의 지원을 받는 라이브러리는 저장소 안의 번역을 무료로 만들 이유가 거의 없습니다.

## 오픈 소스 TMS

플랫폼을 직접 소유해야 한다면 다음 세 가지를 살펴보세요.

- Weblate는 GPL 기반의 완전한 오픈 소스이며 대부분의 파일 형식을 읽습니다. 번역 메모리를 포함해 전통적인 호스팅형 TMS에 가장 가까운 오픈 소스 대안입니다.
- Tolgee는 오픈 코어입니다. 코드 대부분은 Apache-2.0이지만, 공식 바이너리에는 별도 라이선스의 엔터프라이즈 모듈이 들어 있고 키로 활성화됩니다.
- Intlayer는 라이브러리, CLI, 비주얼 에디터, CMS 백엔드, 대시보드까지 전부 MIT (Studio: Apache 2.0 + Commons Clause)입니다. 셀프 호스팅 모드에서는 백엔드에 좌석, 단어, 프로젝트 제한이 없고, AI는 자신의 프로바이더로 실행됩니다. JavaScript 프레임워크만 대상으로 하며 번역 메모리는 없습니다.

- [Intlayer 셀프 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

## 아직도 TMS가 필요할까?

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

TMS는 로케일마다 중앙 카탈로그가 하나 있고, Git을 쓰지 않는 사람들이 코드 밖에서 편집한다고 가정합니다. 그 조건이 맞다면 TMS가 알맞은 도구입니다.

다음과 같다면 아마 필요합니다.

- 번역가나 에이전시가 대부분의 작업을 하고, 번역 메모리와 용어집이 필요한 경우.
- 제품이 여러 플랫폼에 걸쳐 있는 경우: 웹, 네이티브 iOS와 Android, 백엔드 이메일, 문서.
- 법무나 브랜드 검토에서 릴리스 전에 모든 문자열을 승인해야 하는 경우.

다음과 같다면 아마 없어도 됩니다.

- 개발자가 문구를 쓰고 pull request에서 번역을 검토하는 경우.
- AI 모델이 모든 로케일의 초안을 만드는 경우.
- 앱이 하나의 JavaScript 프레임워크로 만들어진 경우.

두 번째 경우에는 TMS의 일이 저장소 안으로 옮겨 갑니다. 콘텐츠는 컴포넌트 옆에 있고, CLI가 자신의 AI 키로 빠진 로케일을 채우고, 번역이 빠지면 CI가 실패하며, 코드를 쓰지 않는 사람은 비주얼 에디터나 CMS를 사용합니다. [Intlayer TMS](https://intlayer.org/tms)는 바로 이 구성을 중심으로 만들어졌습니다.

- [Intlayer TMS](https://intlayer.org/tms)
- [CI/CD에서 번역 자동화하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_in_ci_cd_pipelines.md)
- [컴포넌트별 i18n과 중앙 집중식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="TMS와 CAT 도구의 차이는 무엇인가요?">

CAT(컴퓨터 보조 번역) 도구는 번역가가 작업하는 에디터로, 번역 메모리와 용어 제안 기능이 있습니다. TMS는 그 주변의 전체 흐름, 즉 프로젝트, 파일, 사람, 마감, 배포를 관리합니다. 최신 TMS 대부분은 CAT 에디터를 포함하고 있습니다.

</Question>

<Question title="TMS와 CMS의 차이는 무엇인가요?">

CMS는 페이지, 글, 상품 데이터 같은 콘텐츠를 관리하며, 보통 한 언어로 먼저 작성합니다. TMS는 다른 곳에 있는 콘텐츠의 번역을 관리합니다. Intlayer Studio처럼 현지화 기능이 내장된 헤드리스 CMS에서는 앱 콘텐츠에 대해 이 경계가 흐려집니다.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Question>

<Question title="무료 번역 관리 시스템이 있나요?">

Weblate와 Intlayer는 셀프 호스팅 시 무료이며 사용량 제한도 없습니다. Tolgee의 셀프 호스팅 버전은 Apache-2.0 부분이 무료입니다. Crowdin은 공개 오픈 소스 프로젝트에 무료이며, 여러 호스팅형 TMS에 작은 무료 요금제가 있습니다.

</Question>

<Question title="개발자에게 가장 좋은 TMS는 무엇인가요?">

누가 번역하느냐에 달려 있습니다. 번역가가 한다면 자신의 스택에 맞는 Git 연동이 가장 좋고 릴리스 속도에 맞는 측정 단위를 가진 TMS를 고르세요. 개발자와 AI가 한다면 CLI에 AI 번역이 있는 라이브러리를 쓰면 동기화 단계가 아예 사라집니다. [대안 비교 페이지](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/crowdin.md)에서 주요 선택지를 비교합니다.

- [대안 비교 페이지](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## 더 알아보기

- [Crowdin 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/crowdin.md)
- [Lokalise 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/Lokalise.md)
- [Phrase 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/phrase.md)
- [JavaScript 앱을 위한 소프트웨어 현지화 도구](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/software_localization_tools.md)
- [국제화란 무엇인가](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/what_is_internationalization.md)
