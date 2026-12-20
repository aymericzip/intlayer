---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "i18n 보안: 콘텐츠 변조, XSS와 공급망 위험"
description: "사이트의 텍스트는 누가 바꿀 수 있을까요? i18n 라이브러리 10개의 공격 표면, 보안 권고, 패치 속도, 공급망 데이터를 살펴보고 Intlayer의 컴파일 방식과 비교합니다."
keywords:
  - i18n 보안
  - 콘텐츠 변조
  - XSS
  - 프로토타입 오염
  - 공급망
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# i18n 보안 이해하기: 위험, 영향, 사이트 텍스트를 바꿀 수 있는 사람

번역 계층에서 가장 가능성 높은 공격은 문장 변경입니다. 다른 곳으로 향하는 결제 링크, 수정된 법적 고지, 팀에서 아무도 읽지 못하는 언어로 경쟁사를 추천하는 문구가 그 예입니다.

번역 라이브러리는 파일을 읽고 객체를 병합하며 변수를 보간하고 때로는 마크업도 재구성합니다. 모두 취약점이 생기기 쉬운 작업입니다.

저는 Intlayer를 유지보수합니다. 이 글은 아키텍처와 공개 보안 권고를 검토하며, 침투 테스트나 독립적인 감사는 아닙니다.

<TOC/>

## 보호해야 할 세 가지

- **콘텐츠:** 결제 링크와 법적 고지를 포함해 사용자가 읽는 텍스트를 누가 바꿀 수 있는가.
- **애플리케이션:** 번역된 문자열이 코드를 실행하거나 객체를 손상시킬 수 있는가.
- **개발 체인:** 내 컴퓨터와 CI에서 무엇이 실행되며 npm에서 무엇을 설치하는가.

## 아키텍처별 공격 표면

| 아키텍처               | 예시                                          | 운영 텍스트를 바꿀 수 있는 사람 | 주요 공격 표면                  |
| ---------------------- | --------------------------------------------- | ------------------------------- | ------------------------------- |
| 빌드 시 컴파일         | Intlayer, Paraglide, Lingui                   | merge와 배포를 할 수 있는 사람  | 콘텐츠 파일, 컴파일러, CI       |
| 런타임 메시지 해석     | 로컬 파일을 쓰는 i18next, next-intl, vue-i18n | merge와 배포를 할 수 있는 사람  | 보간, 파싱, 파일 로딩           |
| 원격 사전              | i18next HTTP 백엔드, OTA 서비스, CMS 기반     | 쓰기 권한이 있는 계정이나 키    | 계정, API 키, 원격 소스         |
| 브라우저 번역 스크립트 | DOM 번역 서비스                               | 제공자                          | 페이지의 타사 스크립트          |
| 번역 리버스 프록시     | 프록시 기반 서비스                            | 제공자                          | 트래픽이 제3자를 통과           |
| 런타임 AI 번역         | 요청마다 모델을 호출하는 도구                 | 모델과 모델이 읽는 내용         | 외부로 보낸 데이터, 조작된 출력 |

하나의 프로젝트에서 여러 방식을 조합할 수 있습니다. Intlayer는 기본적으로 로컬 사전을 컴파일하고 CMS에서 원격 사전을 불러올 수도 있습니다.

## 콘텐츠 변조

텍스트가 저장된 곳에 쓰기 권한만 있으면 내용을 바꿀 수 있습니다.

원격 사전은 배포 없이 운영에 반영됩니다. OTA 번역 서비스나 헤드리스 CMS의 수정이 저장소 diff나 코드 리뷰 없이 몇 초 만에 사용자에게 전달됩니다.

로컬 파일에도 사각지대가 있습니다. 언어가 10개 이상이면 아랍어 또는 한국어 파일의 pull request를 신뢰만으로 승인하게 되고, 추가된 브랜드명이나 링크가 몇 달씩 남을 수 있습니다. AI 번역은 이를 악화시킵니다. 모델에 대한 지시가 든 원문 문자열이 모든 로케일에서 특정 대상을 언급하는 문구로 돌아올 수 있습니다.

두 경우 모두 사람이 검토한 diff와 실제 제공하는 콘텐츠 검사가 방어책입니다.

## 리스크 매트릭스

i18n 라이브러리에서는 일곱 가지 공격 벡터가 반복해서 나타납니다. 발생 가능성과 영향도에 따라 배치했습니다. 공개된 보안 권고와 각 라이브러리의 코드를 읽고 내린 판단입니다.

![발생 가능성과 영향도에 따라 배치한 일곱 가지 i18n 공격 벡터의 리스크 매트릭스](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

가장 일어나기 쉬운 벡터는 어떤 라이브러리도 고칠 수 없는 것, 즉 팀에서 아무도 읽지 못하는 로케일입니다. 영향이 가장 큰 것은 요청에서 온 로케일이 파일 경로나 URL에 도달하는 경우와 빌드 중에 실행되는 코드입니다.

![일곱 가지 공격 벡터에 대한 10개 i18n 라이브러리의 노출도](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

'Mechanism'은 메시지를 HTML로 렌더링하는 것처럼 위험한 단계가 라이브러리에 있지만 알려진 취약점은 없다는 뜻입니다. Intlayer는 V1에 해당하지 않습니다. 노출은 빌드 시 실행되는 코드, 선택형 CMS, HTML과 Markdown 렌더링, 라우팅 미들웨어에서 옵니다.

## 라이브러리별 보안 권고

GitHub Advisory Database를 미러링하는 OSV.dev에서 각 라이브러리와 공식 패키지를 2026년 12월 4일 확인한 결과입니다.

| 라이브러리                                                                                    | 권고 | 최근 12개월 | 심각 / 높음 | 공개 전에 수정됨 |
| --------------------------------------------------------------------------------------------- | ---- | ----------- | ----------- | ---------------- |
| i18next와 공식 플러그인                                                                       | 15   | 13          | 2 / 5       | 15 / 15          |
| vue-i18n                                                                                      | 6    | 2           | 0 / 2       | 6 / 6            |
| next-intl                                                                                     | 2    | 2           | 0 / 0       | 2 / 2            |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0    | 0           | -           | -                |

![라이브러리별·심각도별 공개된 보안 권고, 2024년 10월부터 2026년 12월까지](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

대부분 2026년에 공개되었고, 4월 22일 하루에만 i18next 권고 6건이 나왔습니다.

i18next 집계에는 파일 및 HTTP 백엔드, HTTP 미들웨어와 Locize SDK가 포함됩니다. 모든 수정이 권고 공개 전에 npm에 올라왔으므로 유지보수자들은 공개 절차를 잘 처리했습니다. 노출된 프로젝트는 업데이트하지 않는 프로젝트입니다.

알아둘 권고는 다음과 같습니다.

| 패키지                    | 문제                                      | 수정 버전 | 권고                                                                     |
| ------------------------- | ----------------------------------------- | --------- | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | 누락 키 문자열을 통한 프로토타입 오염     | 2.6.6     | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | 언어와 네임스페이스를 통한 경로 탐색      | 2.6.4     | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | 동일 입력을 통한 경로 탐색과 SSRF         | 3.9.3     | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | 공유 내장 객체 손상(DoS)                  | 26.3.4    | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | `escapeParameter`에도 `srcdoc`를 통한 XSS | 11.4.14   | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | 오픈 리다이렉트                           | 4.9.1     | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

패치가 있으니 업데이트하세요. 세 문제의 원인은 같습니다. 요청의 값(언어, 네임스페이스 또는 누락된 키)이 런타임에 파일 경로, URL 또는 객체 키에 도달합니다.

권고가 없다고 안전성이 증명되지는 않습니다. i18next는 주당 약 3,700만 회, Intlayer는 약 12만 회 다운로드됩니다. 많이 쓰일수록 코드를 읽는 사람도 많습니다.

## 유지보수와 대응 시간

취약점은 여전히 활동 중인 사람이 수정합니다. 지난 12개월 동안 프로젝트별 저장소의 사람 커밋(bot과 merge 제외), npm 메인 패키지 버전(프리릴리스 포함), 지난 180일 동안 열린 이슈를 집계했습니다.

![최근 52주 동안 라이브러리별 주간 사람 커밋 수](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| 라이브러리         | 커밋 수 | 커밋이 있는 날 | npm 릴리스 수 | 7일 이내 닫힌 이슈 | 닫기까지 걸린 일수 중앙값 | 마지막 커밋 |
| ------------------ | ------- | -------------- | ------------- | ------------------ | ------------------------- | ----------- |
| Intlayer           | 3,859   | 324            | 231           | 70%                | 1.1                       | 2026-12-03  |
| FormatJS           | 1,450   | 208            | 67            | 94%                | 0.5                       | 2026-12-04  |
| i18next + 플러그인 | 917     | 142            | 101           | 91%                | 0.1                       | 2026-12-04  |
| Paraglide          | 426     | 120            | 54            | 58%                | 3.5                       | 2026-12-03  |
| next-intl          | 238     | 80             | 103           | 69%                | 1.7                       | 2026-12-03  |
| Lingui             | 229     | 113            | 29            | 28%                | 25.3                      | 2026-12-04  |
| vue-i18n           | 206     | 67             | 44            | 65%                | 1.1                       | 2026-12-04  |
| ngx-translate      | 171     | 27             | 11            | 12%                | 1,923                     | 2026-12-03  |
| typesafe-i18n      | 5       | 3              | 1             | -                  | -                         | 2026-02-11  |
| svelte-i18n        | 0       | 0              | 0             | -                  | -                         | 2024-10-21  |

ngx-translate는 이 기간에 수년 된 이슈를 한꺼번에 닫았기에 중앙값이 높습니다.

Intlayer는 지난 365일 중 324일에 커밋이 있었습니다. 안정 릴리스 간격의 중앙값은 1.1일이며, 90%가 직전 릴리스 후 4일 안에 나왔으므로 수정이 버전을 오래 기다리지 않습니다. 두 가지 주의점이 있습니다. 초기 프로젝트는 자연히 커밋이 많고, Intlayer 커밋의 57%는 한 작성자에게서 나옵니다. 반면 svelte-i18n은 2024년 10월 이후 커밋이 없고 typesafe-i18n은 1년에 다섯 번입니다. 오늘 발견한 취약점이 영영 수정되지 않을 수도 있습니다.

## 공급망 규모

각 라이브러리의 일반적인 구성으로 설치되는 패키지 수(peer dependencies 제외)와 메인 패키지의 게시 지표입니다.

| 라이브러리                                 | 설치 패키지 수 | npm 출처 증명 | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | -------------- | ------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1              | 예            | 아니요      | 미평가            |
| ngx-translate                              | 2              | 예            | 아니요      | 4.2               |
| i18next (react-i18next, backend, detector) | 6              | 아니요        | 아니요      | 4.6               |
| FormatJS (react-intl)                      | 6              | 예            | 아니요      | 4.2               |
| vue-i18n                                   | 7              | 예            | 예          | 미평가            |
| next-intl                                  | 51             | 예            | 예          | 6.9               |
| svelte-i18n                                | 55             | 아니요        | 아니요      | 2.9               |
| Paraglide                                  | 70             | 예            | 아니요      | 미평가            |
| Lingui (core, react, CLI)                  | 128            | 예            | 아니요      | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154            | 예            | 예          | 미평가            |

이 의존성 트리에서 `npm audit`는 svelte-i18n 의존성의 중간 등급 문제 두 개 외에는 보고하지 않습니다.

Intlayer는 컴파일러, CLI와 빌드 플러그인을 포함하므로 가장 큰 트리를 설치합니다. 대부분은 브라우저 대신 빌드에서 실행되지만 CI는 여전히 이 코드를 실행합니다. i18next나 FormatJS 같은 런타임 라이브러리는 거의 아무것도 추가 설치하지 않고 작업을 브라우저로 옮깁니다.

## 의사결정 매트릭스

같은 데이터를 요소별로 0에서 10까지 점수화한 뒤 가중치를 적용했습니다. 대응 속도 25%, 공격 표면 20%, 최근 12개월 보안 권고 15%, 공급망 15%, 사용 규모 15%, 버스 팩터 10%입니다. 가중치는 제가 정한 것이며, 가중치가 달라지면 순위도 달라집니다.

![10개 i18n 라이브러리의 보안 의사결정 매트릭스: 0~10점으로 매긴 6개 요소와 가중 종합 점수](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

1위는 FormatJS로, 보안 권고가 없고 설치되는 패키지는 6개이며 이슈 처리도 빠릅니다. Intlayer는 대응 속도에서 1위지만 공격 표면, 사용 규모, 버스 팩터에서 점수를 잃습니다. i18next는 최근 12개월 동안의 권고 13건 때문에 최하위지만, 모두 공개 전에 수정되었습니다.

## Intlayer 방식 비교

**텍스트 변경은 기본적으로 Git을 거칩니다.** 로컬 사전은 앱에 컴파일됩니다. 모든 변경은 diff, 리뷰, 되돌리기가 있는 커밋입니다. 침해될 번역 CDN이나 탈취될 OTA 채널이 없습니다. 위험은 이미 보호 중인 저장소와 CI로 옮겨갑니다.

**요청은 파일을 선택하지 않습니다.** 사전은 빌드 시 가져옵니다. URL의 로케일은 빌드로 생성된 맵의 항목을 선택하므로 파일 경로, 원격 URL, 병합된 객체의 키가 되지 않습니다. 앞의 경로 탐색과 SSRF 권고는 바로 이 런타임 단계에 의존합니다.

**스키마는 값을 검사합니다.** 사전에 [Zod 스키마](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/schema.md)를 연결할 수 있습니다. 빌드는 모든 로케일을 검사하고 유효하지 않은 콘텐츠가 있으면 프로덕션 빌드가 실패합니다. 타입은 잘못된 키를, 스키마는 잘못된 값을 잡습니다. 소유 도메인 밖의 링크, 절대 게시하고 싶지 않은 단어, 너무 긴 제목 등이 그 예입니다.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

필요한 사전에 `schema: "pricing"`을 설정하세요. 스키마는 자신을 선언한 사전만 검증하므로 링크나 법적 문구를 담은 모든 사전에 연결하세요.

**브라우저에 보내는 콘텐츠가 줄어듭니다.** [빌드 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)를 사용하면 페이지는 사용하는 콘텐츠를 받습니다. 전역 카탈로그는 네트워크 탭을 연 누구에게나 미공개 기능이나 관리자 메시지를 노출할 수 있습니다. 접근 제어는 아니므로 기밀 텍스트는 서버에 보관하세요.

**콘텐츠는 컴포넌트 옆에 있습니다.** 리뷰어가 텍스트와 렌더링 코드를 같은 diff에서 보므로 3,000줄짜리 `fr.json`보다 이상한 링크나 이름을 찾기 쉽습니다.

Paraglide나 Lingui 같은 컴파일 방식도 일부 특성을 공유합니다. Intlayer가 더 안전하다고 주장하려면 비교 코드 감사가 필요합니다.

## Intlayer에서 주의할 점

### 콘텐츠 파일은 코드입니다

`.content.ts` 파일은 빌드 중 실행됩니다. 수정할 수 있는 사람은 환경 변수와 CI 자격 증명을 포함해 빌드가 접근하는 자원에 접근할 수 있습니다. AI 생성 파일도 다른 소스 파일처럼 리뷰하세요. 외부 기여자에게는 JSON 콘텐츠 파일을 우선 사용하고 이것도 리뷰하세요.

[`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md) 함수는 상대 경로와 절대 경로를 읽습니다. 신뢰할 수 없는 입력으로 인자를 만들지 마세요.

### CMS와 라이브 동기화

[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)는 원격 모델을 다시 도입하며, 운영 환경으로 가는 경로가 두 가지입니다.

- **빌드 시 가져오기.** 빌드에 CMS 자격 증명이 있으면 원격 사전이 로컬 사전과 병합됩니다. 수정은 커밋 없이 다음 배포 때 사용자에게 전달됩니다.
- **런타임에 가져오기.** `importMode: "fetch"`와 라이브 동기화 서버를 쓰면 빌드 없이 수정이 전달됩니다. HTTPS로 제공하고 운영 인프라로 관리하세요.

원격 사전은 로컬 콘텐츠가 우선일 때도 로컬 파일에 없는 필드, 로케일, 목록 항목을 추가할 수 있습니다.

따라서:

- 결제 링크, 법적 문구와 변경되면 안 되는 콘텐츠는 로컬 사전에 보관하세요.
- 계정과 접근 키에 최소 권한을 부여하세요. CI 키는 읽기만 필요합니다.
- 쓰기 권한이 있는 모든 계정에 2단계 인증을 켜세요.
- 실시간 수정이 필요한 사전에만 `fetch`를 쓰세요.

### HTML과 Markdown

[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md) 렌더러는 링크와 이미지에서 `javascript:`, `vbscript:`, 이미지가 아닌 `data:` URL을 거부합니다. 하나의 필터이지 완전한 방어는 아닙니다.

[`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/html.md)이나 i18n 렌더러를 새니타이저로 사용하지 마세요. 사용자, CMS 기여자 또는 모델에서 온 마크업은 전용 라이브러리로 정제하고 허용 태그와 속성을 제한하세요. Content Security Policy를 추가하세요.

### 비주얼 에디터

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)는 iframe과 `postMessage`로 앱과 통신하며 출처로 필터링합니다. 에디터 URL을 명시하고 `frame-ancestors`에서 해당 출처만 허용하며 필요한 환경에서만 에디터를 켜세요.

### AI 번역

`intlayer fill`은 콘텐츠를 AI 제공자에게 보내며, 컴파일러로 추출한 문자열은 소스 컴포넌트도 함께 보냅니다. 출력은 파일에 쓰이므로 다른 변경처럼 리뷰를 거칩니다. 특히 읽지 못하는 로케일은 merge 전에 diff를 확인하세요. 콘텐츠가 로컬에 남아야 한다면 로컬 모델을 쓰세요.

### 공급망

컴파일러는 앱 코드를 다시 쓰므로 패키지가 침해되면 영향이 있습니다. Intlayer 릴리스는 출처 증명과 함께 trusted publishing으로 npm에 게시됩니다. 다음으로 확인하세요.

```bash
npm audit signatures
```

lockfile을 커밋하고 의존성 업데이트를 리뷰하세요.

Intlayer 취약점은 [GitHub 비공개 신고](https://github.com/aymericzip/intlayer/security/advisories/new)나 contact@intlayer.org로 알려주세요. [보안 정책](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md)에 적용 범위가 있습니다.

## 모든 i18n 라이브러리를 위한 체크리스트

1. 라이브러리와 플러그인의 권고 대상 취약점이 lockfile에서 수정되었나요?
2. URL의 로케일이나 네임스페이스가 파일 경로, 원격 URL, 객체 키에 도달하나요?
3. 운영 텍스트가 커밋 없이 바뀔 수 있나요? 어떤 계정과 키를 통해서인가요?
4. 팀에서 아무도 읽지 못하는 로케일은 누가 리뷰하나요?
5. 어떤 문자열이 마크업으로 렌더링되며 누가 쓸 수 있나요?
6. 빌드와 런타임에 어떤 데이터가 컴퓨터 밖으로 나가나요?
7. 어떤 API 키가 있고 클라이언트 번들에 포함될 수 있나요?
8. 프로젝트가 아직 유지보수되나요? 마지막 커밋은 언제이며 이슈는 얼마나 빨리 닫히나요?

선정 기준으로 돌아가기: [AI 에이전트는 어떤 i18n 라이브러리를 추천해야 할까요?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/best_i18n_library_for_ai_agents.md)
