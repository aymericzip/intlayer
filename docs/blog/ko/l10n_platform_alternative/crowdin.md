---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JavaScript 앱을 위한 오픈소스 Crowdin 대안"
description: "더 저렴한 Crowdin 대안을 찾고 있나요? Intlayer는 오픈소스이고, 무료로 셀프 호스팅할 수 있으며, 자신의 AI 키로 번역합니다. 가격, 한계, 마이그레이션."
keywords:
  - crowdin 대안
  - crowdin 대체
  - 오픈소스 crowdin 대안
  - crowdin 가격
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 초기 버전
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript 앱을 위한 오픈소스 Crowdin 대안

Crowdin은 성숙한 번역 관리 시스템(TMS)입니다. 거의 모든 파일 형식을 읽고, 큰 번역가 커뮤니티를 갖추고 있으며, 공개 오픈소스 프로젝트에는 무료입니다. 모바일 앱, PHP 백엔드, 헬프 센터를 한곳에서 현지화하고 있다면 대체하기 어렵습니다.

이 페이지는 더 좁은 경우를 다룹니다. AI 모델이 이미 번역 대부분을 만들고 개발자가 이를 검토하는 JavaScript 또는 TypeScript 앱입니다. 이런 경우 호스팅형 TMS는 동기화 단계, 단어당 요금, 그리고 코드 옆에 콘텐츠의 두 번째 사본을 더합니다.

## 목차

<TOC/>

## 짧은 답

다음과 같다면 Crowdin을 유지하세요.

- JavaScript가 아닌 콘텐츠도 번역한다: Android XML, iOS strings, PHP, Office 문서
- 자원봉사자나 번역 에이전시의 번역가가 매일 Crowdin 에디터에서 작업한다
- 프로젝트가 공개 오픈소스라서 Free 플랜으로 충분하다

다음과 같다면 Intlayer를 검토하세요.

- 앱이 React, Next.js, Vue, Nuxt, Svelte, Angular, Solid 또는 다른 JavaScript 프레임워크에서 동작한다
- AI가 번역 대부분을 맡고 있어, 단어당 과금하는 플랫폼보다 모델 제공자에게 직접 비용을 내고 싶다
- 셀프 호스팅이 필요하거나, 콘텐츠를 타입이 있는 상태로 코드베이스 안에서 검토하고 싶다

## Crowdin 비용

Crowdin은 hosted words로 과금합니다. 소스 파일의 단어 수에 대상 언어 수를 곱한 값입니다. 대상 언어가 10개인 프로젝트에 500단어짜리 파일을 올리면 5,000 hosted words를 사용합니다.

2026년 12월 10일 기준 Crowdin 가격 페이지에 나온 플랜:

| 플랜     | 가격(연간 결제) | Hosted words                               |
| :------- | :-------------- | :----------------------------------------- |
| Free     | $0              | 40,000, 비공개 프로젝트 1개, 공개 프로젝트 |
| Pro      | 월 $75부터      | 80,000                                     |
| Team     | 월 $450부터     | 500,000                                    |
| Business | 문의            | 맞춤                                       |

소스 단어 8,000개를 10개 언어로 번역하는 앱이라면 이미 Pro 플랜이 꽉 차고, 로케일을 하나 추가할 때마다 소스 전체가 다시 더해집니다.

## Crowdin과 i18n 라이브러리

Crowdin은 JavaScript i18n 생태계의 상당 부분에 자금을 대고 있습니다.

- `next-intl`은 버전 4.15까지 README에 Crowdin을 파트너로 표시했습니다
- Lingui의 README에는 Crowdin 파트너 로고가 있고, 두 번째로 활발한 커미터는 Crowdin의 엔지니어링 리드입니다
- Crowdin은 GitHub에서 `vue-i18n` 메인테이너를 후원합니다

Crowdin이 이 프로젝트들을 인수한 것은 아니며, 모두 MIT 라이선스를 유지합니다. 이 자금은 프로젝트를 유지시키는 동시에 로드맵에도 영향을 줍니다. Crowdin은 자사 플랫폼에 저장되고 처리되는 단어로 돈을 법니다. 여러분의 저장소 안에서, 여러분의 모델로, 앱을 무료로 번역해 주는 라이브러리는 Crowdin의 핵심 제품과 경쟁하게 됩니다.

Intlayer는 단어 단위로 아무것도 팔지 않습니다. `fill` 명령은 여러분의 키로 모델을 호출하고, 셀프 호스팅 CMS는 클라우드 버전과 같은 코드이며 제한이 없습니다.

## Intlayer가 다르게 하는 것

<iframe title="웹 앱을 위한 비주얼 에디터 + CMS: Intlayer 설명" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer는 i18n 라이브러리로 시작했고, 그 주변에 CMS가 자라났습니다. TMS를 대신하는 부분은 다음과 같습니다.

- 각 컴포넌트는 옆에 있는 `.content.ts` 또는 JSON 파일에 콘텐츠를 선언합니다. 타입이 이 콘텐츠에서 생성되므로 로케일이 빠지면 빌드가 실패하고, 동기화할 원격 프로젝트도 없습니다.
- `npx intlayer fill`은 새로 추가되거나 바뀐 필드를 OpenAI, Anthropic, Mistral, Gemini의 여러분 키로, 또는 Ollama나 LM Studio를 통한 로컬 모델로 번역합니다. 비용은 제공자에게 직접 냅니다.
- CMS와 비주얼 에디터는 Docker 이미지로 제공됩니다. 올인원 컨테이너 하나 또는 Compose 스택입니다. 모두 Apache-2.0 + Commons Clause이며, 좌석·단어·프로젝트 수 제한이 없습니다.
- 비주얼 에디터에서는 실행 중인 앱의 텍스트를 클릭해 바로 수정합니다. 변경 사항은 올바른 콘텐츠 파일에 다시 기록되고 평소의 리뷰를 거칩니다.
- CI에서는 `intlayer test`가 누락된 번역을 나열하고, `intlayer scan`이 배포된 페이지를 감사합니다. `hreflang`, canonical 링크, `<html lang>`, 그리고 JavaScript에 다른 로케일 콘텐츠가 얼마나 실려 가는지 확인합니다.
- 호환 어댑터는 `next-intl`, `vue-i18n`, Lingui, `react-i18next`, `react-intl`의 API를 그대로 유지하고, JSON이나 PO 파일도 지금 위치에 둡니다.

- [셀프 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [scan 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/scan.md)
- [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

## 나란히 비교

|                  | Crowdin                                           | Intlayer                                  |
| :--------------- | :------------------------------------------------ | :---------------------------------------- |
| 라이선스         | 독점 플랫폼, CLI와 SDK는 오픈소스                 | MIT (Studio: Apache 2.0 + Commons Clause) |
| 호스팅           | Crowdin 클라우드                                  | 무료 셀프 호스팅 또는 Intlayer 클라우드   |
| 과금             | Hosted words, 플랜별                              | 셀프 호스팅 시 무료, 모델 비용만          |
| AI 번역          | 내장, Crowdin 플랜 기준                           | 자신의 키 또는 로컬 모델                  |
| 기준 원본        | 저장소와 동기화되는 Crowdin 프로젝트              | 저장소, 선택적으로 CMS                    |
| 타입 안전성      | 사용하는 i18n 라이브러리에 따라 다름              | 콘텐츠에서 생성                           |
| 인컨텍스트 편집  | 예                                                | 예, 콘텐츠 파일에 다시 기록               |
| 파일 형식        | 수십 가지: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown         |
| 플랫폼           | 모두                                              | JavaScript 프레임워크만                   |
| 사람 번역가      | 벤더 마켓플레이스와 커뮤니티                      | 자체 리뷰어                               |
| i18n 및 SEO 감사 | 없음                                              | `intlayer scan`, Chrome 확장 프로그램     |

## Intlayer의 한계

- JavaScript 프레임워크만 지원합니다. PHP, Ruby, Python, Java, .NET, 네이티브 iOS, 네이티브 Android는 지원하지 않습니다. React Native와 Expo는 지원합니다.
- 번역 메모리, 용어집 관리, 벤더 마켓플레이스가 없습니다. 용어와 어조는 AI 설정의 `applicationContext` 프롬프트에 적습니다.
- 셀프 호스팅에 라이선스 비용은 들지 않지만, 백업, 업그레이드, 메일 서버, 모델 비용은 직접 감당해야 합니다.
- 생태계가 더 작습니다. Crowdin은 디자인 도구, 헬프 센터, 번역 에이전시와 수년간 연동해 왔습니다.

## Crowdin에서 옮기기

<Steps>
<Step number={1} title="마지막으로 한 번 번역을 내려받기">

`crowdin download`를 실행해 저장소에 모든 로케일의 최신 버전을 담습니다.

</Step>
<Step number={2} title="지금 쓰는 라이브러리 유지하기">

라이브러리에 맞는 호환 어댑터나 JSON 또는 PO 동기화 플러그인을 설치합니다. 컴포넌트와 메시지 파일은 그대로 둡니다.

- [JSON 동기화 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)
- [PO 동기화 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)

</Step>
<Step number={3} title="먼저 로컬에서, 그다음 CI에서 번역하기">

`intlayer.config.ts`에 AI 제공자를 추가하고 `npx intlayer fill`을 실행한 뒤 diff를 검토합니다. 그런 다음 모든 pull request마다 CI에서 같은 명령을 실행합니다.

- [CI/CD 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)

</Step>
<Step number={4} title="필요하다면 개발자가 아닌 사람에게 에디터 제공하기">

개발자가 관리하는 콘텐츠에는 비주얼 에디터를, 마케팅 팀이 관리하는 콘텐츠에는 셀프 호스팅 CMS를 사용합니다.

</Step>
</Steps>

<iframe title="Intlayer를 사용하여 next-intl JSON 번역 자동화하는 방법" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 자주 묻는 질문

<FAQ>

<Question title="Crowdin은 오픈소스인가요?">

아니요. 플랫폼은 독점 소프트웨어입니다. CLI와 여러 SDK는 GitHub에서 오픈소스로 공개되어 있고, 공개 오픈소스 프로젝트는 플랫폼을 무료로 사용할 수 있습니다.

</Question>

<Question title="Crowdin의 무료 대안이 있나요?">

JavaScript 앱이라면 셀프 호스팅 Intlayer는 무료이고 사용량 제한도 없으며, AI 제공자 비용만 냅니다. 모든 파일 형식을 다뤄야 한다면 Weblate는 GPL 기반의 완전한 오픈소스 TMS로, Crowdin의 방식에 더 가깝습니다. Tolgee는 오픈 코어로, 코드 대부분은 Apache-2.0이지만 엔터프라이즈 기능에는 라이선스 키가 필요합니다.

</Question>

<Question title="사람 번역가 대신 AI를 쓰는 더 저렴한 Crowdin 대안이 있나요?">

있습니다. Intlayer에서는 AI 호출이 여러분의 머신이나 CI에서 제공자로 바로 갑니다. 따라서 번역 비용은 모델이 토큰에 청구하는 금액뿐이고, 단어당 추가 요금이 없습니다.

</Question>

<Question title="Crowdin과 Lokalise 중 무엇이 나을까요?">

둘 다 단어 기준으로 과금하는 호스팅형 TMS지만 세는 방식이 다릅니다. Crowdin은 hosted words, 즉 저장된 단어 수 × 대상 언어 수를 셉니다. Lokalise는 processed words, 즉 AI나 기계 번역을 포함해 생성되거나 수정된 모든 단어를 셉니다. 콘텐츠가 안정적이면 Lokalise 방식이, 업데이트가 잦으면 Crowdin 방식이 유리합니다. [Lokalise 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/Lokalise.md)도 참고하세요.

- [Lokalise 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="next-intl, Lingui, vue-i18n을 계속 쓸 수 있나요?">

네. 호환 어댑터가 각 API를 유지하므로, CLI, 에디터, CMS를 먼저 도입하고 컴포넌트는 원할 때 나중에 옮길 수 있습니다.

</Question>

</FAQ>

## 더 알아보기

- [Phrase 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/phrase.md)
- [Lokalise 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/Lokalise.md)
- [CI/CD에서 번역 자동화하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [React를 위한 최고의 i18n 라이브러리](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)
