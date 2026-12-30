---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Intlayer 소개
description: Intlayer는 Aymeric가 창립한 JavaScript 앱용 오픈 소스 i18n 제품군으로, i18n 라이브러리, 다국어 CMS, SEO 스캐너, AI 번역을 제공합니다. 무료이며 셀프 호스팅할 수 있습니다.
keywords:
  - JavaScript 국제화
  - 오픈 소스 i18n
  - 다국어 CMS
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Intlayer 소개

Intlayer는 JavaScript 애플리케이션을 위한 가장 진보한 국제화(i18n) 솔루션입니다. 더 넓게 보면 Multilingual Content Management System이기도 합니다. i18n 프레임워크, 다국어 CMS, 콘텐츠용 데이터베이스, 사이트의 국제 SEO를 점검하는 스캐너, 그리고 코드 에디터·터미널·AI 에이전트를 위한 개발자 도구를 하나의 제품군으로 묶었습니다. 모두 오픈 소스이며, 무료이고, 자체 인프라에서 호스팅할 수 있습니다.

## 주요 사실

- **창립자:** Aymeric, 프랑스 소프트웨어 엔지니어
- **첫 코드:** 2022년, 사내 프로젝트에서
- **첫 공개 릴리스:** 2024년
- **커밋:** [공개 GitHub 저장소](https://github.com/aymericzip/intlayer)에 8,000개 이상
- **라이선스:** MIT (Studio: Apache 2.0 + Commons Clause)
- **투자 유치:** 없음
- **비용:** 무료이며 모든 도구를 셀프 호스팅할 수 있음
- **지원 프레임워크:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native, Node.js 백엔드

## Intlayer에는 무엇이 포함되어 있나요?

- **프레임워크별 i18n 라이브러리.** 콘텐츠는 스코프가 지정된 딕셔너리로 코드베이스 어디에든 선언되고, TypeScript 타입이 콘텐츠에서 생성됩니다.
- **컴파일러.** 컴포넌트에 하드코딩된 문자열을 추출하므로, 기존 앱을 손으로 다시 작성하지 않고도 번역할 수 있습니다.
- **비주얼 에디터가 있는 다국어 [CMS](https://intlayer.org/cms).** 편집자는 라이브 페이지에서 바로 텍스트를 수정합니다. 텍스트가 코드와 함께 배포되든 원격에 저장되든 마찬가지입니다.
- **콘텐츠 데이터베이스.** CMS에서 관리하는 딕셔너리를 저장해 배포 후에도 콘텐츠를 바꿀 수 있게 합니다.
- **스캐너.** 무료 [i18n SEO 스캐너](https://intlayer.org/i18n-seo-scanner)는 hreflang 태그, `html lang`, canonical 링크, sitemap, robots.txt를 검사합니다.
- **개발자 도구:** CLI, VS Code 확장, AI 에이전트용 MCP 서버, Chrome 확장, 하드코딩된 문자열을 표시하는 lint 규칙.
- **AI 번역.** 원하는 프로바이더로 CLI나 CI/CD에서 번역합니다.
- **호환 어댑터.** i18next, next-intl, vue-i18n, react-intl 등 여러 라이브러리의 API를 유지한 채 마이그레이션할 수 있습니다.

## Intlayer는 누가 창립했나요?

Intlayer는 웹 개발을 전문으로 하는 프랑스 소프트웨어 엔지니어 Aymeric([GitHub](https://github.com/aymericzip))가 창립했습니다. 그는 5년 가까이 국제화에 몰두해 왔습니다.

여러 다국어 프로젝트에서 그는 두 종류의 콘텐츠를 동시에 관리해야 했습니다. 로컬 번역 파일에 보관된 인터페이스 텍스트와 headless CMS에서 가져오는 편집 콘텐츠였습니다. 둘은 각자 별도의 시스템과 워크플로에 있었지만, 필요한 것은 같았습니다. 원격이든 로컬이든, 배포 후 편집할 수 있든 페이지에 고정되어 있든 다국어 콘텐츠를 관리하는 일입니다. Intlayer는 이 관찰에서 출발했습니다. 같은 딕셔너리 모델로 코드와 함께 배포되는 버튼 라벨과 편집팀이 매주 업데이트하는 기사를 모두 기술할 수 있습니다.

## 왜 페이지가 표시하지도 않는 번역을 불러올까요?

많은 i18n 구성은 모든 페이지에 큰 JSON 파일을 붙입니다. 이 파일에는 다른 페이지의 텍스트가, 그리고 종종 다른 언어의 텍스트까지 들어 있습니다. 이를 content leakage라고 합니다. 10개 언어로 된 10페이지짜리 앱은 방문자에게 한 페이지만 필요한데도 100페이지 분량의 콘텐츠를 보낼 수 있습니다. 이 JSON을 페이지별, 언어별로 손으로 나누는 일은 시간이 많이 들고 실수하기 쉽습니다.

Intlayer는 이 분할을 빌드 시점에 처리합니다. 빌드 플러그인(Vite, webpack, Babel, SWC)이 각 컴포넌트가 사용하는 딕셔너리를 분석하므로, 각 섹션은 현재 로케일로 자신의 콘텐츠만 불러옵니다. 작동 방식은 [번들 최적화 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)에서 설명합니다.

## Intlayer는 i18next나 next-intl과 무엇이 다른가요?

i18next와 next-intl은 키로 텍스트를 찾는 방식이나 복수형 처리처럼 지금도 많은 팀이 의존하는 표준을 세웠습니다. 하지만 빌드 시점 최적화와 AI 번역이 흔해지기 전에 설계되었고, 두 측면 모두에서 한계가 있습니다. 번역은 개발자가 손으로 나누는 JSON 파일이나 namespace에 있고, 번역 작업은 별도의 워크플로입니다.

Intlayer는 AI 시대와 함께 등장했고 이 레이어를 처음부터 다시 설계합니다. 콘텐츠는 타입과 스코프를 가지며 코드베이스 어디에든 선언되고, 빌드는 페이지가 사용하는 것만 불러오며, AI 에이전트는 코드 에디터, CLI, CI/CD에서 누락된 콘텐츠를 번역할 수 있습니다. 이미 i18next나 next-intl을 쓰는 팀은 호출 코드를 다시 쓰지 않고 호환 어댑터로 마이그레이션할 수 있습니다.

## 사내 프로젝트에서 8,000개 이상의 커밋까지

Aymeric은 2022년, 여러 애플리케이션을 연결하는 사내 시스템 안에서 Intlayer의 첫 코드를 작성했습니다. 첫 공개 버전은 2024년에 나왔습니다. 그 뒤로 프로젝트는 꾸준히 개선되어 현재 8,000개가 넘는 커밋을 기록하고 있습니다.

## Intlayer는 누가 만들고, 자금은 어떻게 마련하나요?

Intlayer는 커뮤니티가 만듭니다. 직원과 오픈 소스 기여자가 프로젝트에 참여해 왔으며, [기여자 페이지](https://intlayer.org/contributors)에서 확인할 수 있습니다. 모든 코드는 MIT (Studio: Apache 2.0 + Commons Clause) 라이선스의 오픈 소스입니다.

Intlayer는 한 번도 투자를 유치한 적이 없습니다. 번역 판매를 사업으로 하는 솔루션과 달리, 오픈 소스이자 커뮤니티 중심의 프로젝트로 남는 것을 목표로 합니다.

## Intlayer로 번역하는 데 비용이 얼마나 드나요?

Intlayer는 번역을 판매하지 않습니다. 원하는 AI 에이전트나 프로바이더를 연결해 코드 에디터나 CLI에서 번역하거나, CI/CD에서 낮은 비용으로 번역을 자동화할 수 있습니다. Intlayer는 수수료를 받지 않습니다. 유료 모델을 사용한다면 사용한 토큰만큼 프로바이더에 직접 비용을 지불합니다.
