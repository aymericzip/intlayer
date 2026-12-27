---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Chrome & Firefox 확장 프로그램, i18n & SEO 스캐너
description: Intlayer Chrome 확장 프로그램을 사용하여 모든 웹사이트의 i18n 설정을 검사하세요. 프레임워크, i18n 라이브러리, 로케일, hreflang 및 SEO 태그를 감지하고 전체 i18n SEO 감사를 실행합니다.
keywords:
  - Chrome 확장 프로그램
  - i18n 스캐너
  - hreflang 검사기
  - 다국어 SEO
  - Intlayer
  - 현지화
  - 개발 도구
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "사이트의 Intlayer 기능(애널리틱스, 라이브 콘텐츠, 기능 플래그, A/B 테스트, 데이터베이스) 테스트, 기능 플래그 변경, 셀프 호스팅 Studio 연결"
  - version: 9.5.13
    date: 2026-09-30
    changes: "브라우저 AI 에이전트를 위한 WebMCP 지원 추가"
  - version: 9.5.6
    date: 2026-09-22
    changes: "초기 이력"
author: aymericzip
---

# Chrome & Firefox 확장 프로그램: i18n & SEO 스캐너

## 개요

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)는 **Intlayer**의 공식 Chrome 확장 프로그램입니다. 웹사이트에서 실행하여 사이트가 국제화를 어떻게 처리하는지 확인할 수 있습니다. 어떤 프레임워크와 i18n 라이브러리를 사용하는지, 어떤 로케일을 제공하는지, 다국어 SEO 태그가 올바르게 설정되었는지 즉시 점검할 수 있습니다.

Intlayer 사용 여부와 상관없이 모든 웹사이트에서 작동합니다.

![Intlayer Chrome 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Chrome 확장 프로그램 링크](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Firefox 부가 기능 링크](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## 주요 기능

- **기술 감지**: 프레임워크(Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) 및 i18n 라이브러리(Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang)를 식별합니다. 각 감지 항목은 전역 변수, 쿠키, DOM 마커 등 이를 유발한 증거를 보여줍니다.
- **로케일**: `lang` 속성, hreflang 및 `og:locale` 태그, URL 로케일 접두사, 로케일 쿠키 또는 스토리지 항목에서 찾은 로케일을 나열합니다.
- **SEO i18n 태그**: `html lang`, `html dir`, 표준(canonical) 링크, hreflang 태그, `x-default`, `og:locale` 및 현지화된 내부 링크 비율을 검사합니다.
- **로케일 간 이동**: hreflang 태그를 기반으로 현재 페이지를 클릭 한 번으로 현지화된 버전으로 전환합니다.
- **사이트맵 검색**: 사이트의 사이트맵에 나열된 모든 페이지를 검색하고 현재 탭에서 엽니다.
- **전체 감사**: [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner)와 동일한 감사를 실행하고 실시간 점수를 표시합니다.
- **Intlayer 기능**: Intlayer로 만든 내 사이트에서 애널리틱스와 라이브 콘텐츠를 테스트하고, 기능 플래그를 변경하고, A/B 테스트를 미리 보고, 데이터베이스 테이블을 나열합니다.
- **AI 에이전트 도구(WebMCP)**: 브라우저에서 실행되는 AI 에이전트가 현재 웹사이트를 대신 검사하고, 탐색하고, 감사할 수 있습니다.

## 설치

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Chrome 웹 스토어에서 [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)를 설치한 후 툴바에 고정하세요.

이 확장 프로그램은 Chrome 및 Chrome 웹 스토어 확장을 지원하는 모든 Chromium 기반 브라우저(Edge, Brave, Arc, Opera)에서 작동합니다.

  </Tab>
  <Tab label="Firefox" value="firefox">

Firefox 부가 기능에서 [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)를 설치한 후 툴바에 고정하세요.

  </Tab>
</Tabs>

## 사용법

### 페이지 검사

1. 검사하려는 웹사이트를 엽니다.
2. 툴바의 **Intlayer i18n Scanner** 아이콘을 클릭합니다.
3. 팝업에 현재 페이지에 대한 **감지된 기술**, **로케일**, **SEO i18n 태그** 섹션이 표시됩니다.

감지는 브라우저에서 로컬로 실행되며, 현재 활성 탭에서만 동작합니다.

### 로케일 간 이동

![Intlayer Chrome 확장 프로그램 탐색](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

**탐색** 섹션에는 현재 페이지의 hreflang 태그에서 읽은 **현지화된 버전**이 표시됩니다. 로케일을 클릭하면 해당 버전이 현재 탭에서 열립니다.

**사이트맵 페이지**에서 사이트맵의 URL을 검색하고, 결과를 클릭해 해당 페이지를 엽니다.

### 전체 감사 실행

![Intlayer Chrome 확장 프로그램 감사 점수](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

**전체 감사** 섹션으로 스크롤하고 **전체 i18n 감사 실행**을 클릭합니다. 각 검사가 완료될 때마다 결과가 실시간으로 스트리밍되며 다음 그룹으로 분류됩니다.

- **페이지**: `html lang` 및 `dir` 속성, 현재 로케일, hreflang 태그, `x-default`, 표준 링크, 현지화된 내부 링크, 언어 선택기, 국기 아이콘 및 JavaScript 번들에 포함된 미사용 로케일 콘텐츠.
- **Robots.txt**: 존재 여부 및 로케일 경로가 크롤링 가능하게 유지되는지 여부.
- **사이트맵**: 존재 여부, 나열된 모든 로케일, 대체 링크 및 `x-default`.
- **도메인**: 사이트 전체에서 발견된 로케일 수.

각 검사는 통과, 경고 또는 실패로 표시되며, 점수는 페이지의 전반적인 i18n SEO 상태를 요약합니다.

### 내 사이트의 Intlayer 기능 테스트

페이지에서 Intlayer가 감지되면 감지된 기술 아래에 **Intlayer 기능** 섹션이 나타납니다.

1. **Intlayer 기능 테스트**를 클릭한 다음, 로그아웃 상태라면 **Studio에 로그인**을 클릭합니다. 셀프 호스팅 Studio는 [먼저 주소를 설정](#자체-호스팅-studio에-연결하기)하세요.
2. 패널로 돌아옵니다. `auth.applicationURL`이 사이트를 포함하는 프로젝트를 찾고, 해당 설정이 사용하는 기능을 나열합니다.
3. 여러 개라면 프로젝트와 환경을 선택한 뒤 각 기능을 테스트합니다.

**사용하지 않는 기능 보기**는 나머지 기능을 문서 링크와 함께 나열합니다. 사용 중인 기능이 여기에 있으면 `npx intlayer config push`를 다시 실행하세요. 확장 프로그램은 Studio에 저장된 설정을 읽습니다.

#### 애널리틱스

**애널리틱스 확인**을 클릭합니다. Intlayer 서버가 `auth.applicationURL`을 방문해 SDK가 있는지, 어떤 액세스 키를 사용하는지 확인합니다. 확인에는 최대 1분이 걸릴 수 있으며, 이 방문은 통계에 포함되지 않습니다. 패널에는 Studio가 마지막 페이지 뷰를 받은 시점이나 수정할 내용이 표시됩니다. [애널리틱스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md#작동-확인하기)를 참고하세요.

#### 라이브 콘텐츠

**라이브 콘텐츠**를 클릭합니다. Studio가 [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md) 서버에 테스트를 보내고, 패널은 각 연결이 작동하는지 보여 줍니다. Studio에서 `intlayer live`, `intlayer live`와 웹 서버 사이, 그리고 페이지까지입니다. 프록시 모드와 자체 포트 모두에서 작동합니다.

이어서 패널은 사이트가 받는 feature flag를 나열합니다. Studio에서 플래그나 콘텐츠를 변경하면 변경 사항이 사이트에 도착할 때 이름이 표시됩니다.

#### 기능 플래그

**테스트**를 클릭해 환경의 [플래그](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md)를 나열한 뒤 Studio에서처럼 값을 변경합니다. 변경은 해당 환경의 모든 방문자에게 적용되며 프로덕션에서는 확인을 요청합니다. 규칙이 있는 플래그는 값 앞에 적용되는 규칙 수를 표시합니다. 프로젝트 역할에 플래그 쓰기 권한이 있어야 하며, 없으면 목록은 읽기 전용입니다.

#### A/B 테스트

**테스트**를 클릭해 [실험](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)과 그 arm을 나열한 뒤 arm을 클릭해 현재 탭에서 확인합니다. 이 탭만 바뀌며 이 방문은 결과에 포함되지 않습니다. **미리보기 중지**는 배정된 arm으로 돌아갑니다.

#### 데이터베이스

**테스트**를 클릭해 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md) 테이블을 레코드 수, 방문자의 읽기 가능 여부와 함께 나열합니다.

### 자체 호스팅 Studio에 연결하기

계정 메뉴에서 **Studio 인스턴스**를 펼치고 [자체 호스팅 인스턴스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)의 `STUDIO_URL`과 `BACKEND_URL`을 입력한 다음 **연결**을 클릭합니다. 브라우저가 API 호스트에 대한 접근 권한을 요청합니다. 이후 계정과 Intlayer 기능은 해당 인스턴스를 사용하며, 전체 감사는 계속 `back.intlayer.org`에서 실행됩니다.

### AI 에이전트와 함께 사용하기(WebMCP)

이 확장 프로그램은 웹사이트와 확장 프로그램이 브라우저에서 실행되는 AI 에이전트에 도구를 제공할 수 있게 하는 브라우저 표준 [WebMCP](https://webmachinelearning.github.io/webmcp/)를 지원합니다. 팝업이 열려 있는 동안 에이전트는 사용자와 같은 방식으로 확장 프로그램을 사용할 수 있습니다. 예를 들면 다음과 같습니다.

- 현재 웹사이트가 국제화를 어떻게 처리하는지, 그리고 해당 i18n 라이브러리에 맞는 Intlayer 마이그레이션 가이드를 설명합니다.
- 사이트 탐색: 페이지의 현지화된 버전으로 전환하거나, 사이트맵에 있는 페이지를 찾아 엽니다.
- 전체 감사를 실행하고, 실패한 검사를 요약하며, 수정 방법을 제안합니다.
- 문서를 바탕으로 Intlayer에 관한 질문에 답합니다.

## 개인정보 보호 및 권한

확장 프로그램은 최소한의 권한만 요청합니다.

- **activeTab** 및 **scripting**: 감지기는 사용자가 보고 있는 탭에서 팝업을 열 때만 실행됩니다.
- **back.intlayer.org**: 검사한 페이지의 URL과 감지된 기술, 전체 감사를 실행할 때 스캔할 URL, 사이트의 Intlayer 기능을 테스트할 때 사이트의 origin을 받습니다. Studio 세션도 읽고, 요청하면 기능 플래그를 변경합니다. 세션과 Intlayer 기능에는 셀프 호스팅 인스턴스가 이를 대신합니다.
- **mcp.intlayer.org**: WebMCP 브라우저 에이전트를 사용할 수 있을 때만 Intlayer 문서 도구를 불러오기 위해 연결됩니다.

브라우징 기록은 수집되지 않으며 백그라운드에서 실행되는 항목이 없습니다.

## FAQ

<FAQ>

<Question title="웹사이트에서 Intlayer를 사용해야 하나요?">

아닙니다. 어떤 프레임워크나 i18n 라이브러리를 사용하든 상관없이 모든 웹사이트를 검사할 수 있습니다.

</Question>
<Question title="기술이 감지되지 않는 이유는 무엇인가요?">

감지는 전역 변수, 쿠키, 메타 태그, DOM 마커 등 페이지가 브라우저에 노출하는 정보에 의존합니다. 일부 프로덕션 빌드는 이러한 마커를 제거하므로 라이브러리를 사용 중이더라도 흔적이 남지 않을 수 있습니다.

</Question>
<Question title="감사에서 발견된 문제를 어떻게 해결하나요?">

대부분의 검사는 라우팅 또는 메타데이터 설정과 관련이 있습니다. Intlayer를 사용하면 hreflang, 표준 링크, `x-default`, 현지화된 링크, 사이트맵 및 robots.txt가 [설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)에서 자동으로 생성됩니다. 사용 중인 프레임워크(예: [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack.md))의 통합 가이드를 참조하세요.

- [설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack.md)

</Question>

</FAQ>

## 관련 도구

- [VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
