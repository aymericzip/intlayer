---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "JavaScript 앱을 위한 오픈소스 Lokalise 대안"
description: "Lokalise는 이제 AI 번역을 포함해 처리된 단어 수로 과금합니다. Intlayer는 JS 앱을 위한 오픈소스 대안입니다: 셀프 호스팅, 자신의 AI 키, 타입이 있는 콘텐츠."
keywords:
  - lokalise 대안
  - lokalise 경쟁사
  - lokalise 가격
  - 오픈소스 lokalise 대안
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 초기 버전
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript 앱을 위한 오픈소스 Lokalise 대안

Lokalise는 개발자가 거부감 없이 쓰는 번역 관리 시스템(TMS)으로 이름을 알렸습니다. 깔끔한 에디터, 탄탄한 API, Figma 플러그인, 모바일 앱용 over-the-air 업데이트가 그 이유였습니다. 하나의 키 세트로 웹, iOS, Android를 출시하는 제품 팀에게는 지금도 잘 맞습니다.

Lokalise는 이제 processed words로 과금하고, AI 번역도 여기에 포함됩니다. 번역 대부분을 AI가 만든다면, 모델 제공자에게서는 훨씬 저렴한 작업에 플랜의 단어당 요금을 내는 셈입니다.

## 목차

<TOC/>

## 짧은 답

다음과 같다면 Lokalise를 유지하세요.

- 네이티브 iOS·Android 앱을 출시하고 문자열 over-the-air 업데이트에 의존한다
- 개발자가 코드를 쓰기 전에 디자이너가 Figma에서 문구를 다듬는다
- 운영할 인프라가 없는 호스팅형 플랫폼을 원한다

다음과 같다면 Intlayer를 검토하세요.

- 제품이 React, Next.js, Vue, Nuxt, Svelte, Angular 또는 다른 JavaScript 프레임워크로 만든 웹 앱이다
- AI가 번역 대부분을 맡고 있어, 사실상 processed words 할당량에 비용을 내고 있다
- 콘텐츠를 코드베이스에서 타입과 함께 관리하고 싶거나, 셀프 호스팅이 필요하다

## Lokalise의 현재 과금 방식

Lokalise 플랜은 키나 좌석 수가 아니라 processed words를 기준으로 합니다. 헬프 센터에 따르면, 수동 입력이든 가져오기든 AI든 기계 번역이든, 기본 언어나 대상 언어의 콘텐츠를 생성하거나 수정하는 작업이 있으면 단어가 집계됩니다. 삭제한 키를 다시 가져오면 다시 집계됩니다.

2026년 12월 10일 기준 Lokalise 가격 페이지의 플랜:

| 플랜       | 가격      |
| :--------- | :-------- |
| Explorer   | 월 $149   |
| Growth     | 월 $379   |
| Advanced   | 월 $1,049 |
| Enterprise | 문의      |

AI를 먼저 쓰는 팀에서는 소스를 고쳐 AI를 다시 돌릴 때마다 단어가 다시 집계되고, AI 번역 가격은 모델의 실제 비용이 아니라 플랜에 따라 정해집니다.

## Intlayer로 같은 흐름 돌리기

<iframe title="웹 앱을 위한 비주얼 에디터 + CMS: Intlayer 설명" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer는 이 흐름을 저장소와 CI 안에 둡니다.

- 각 컴포넌트에는 모든 로케일을 담은 `.content.ts` 또는 JSON 파일이 있습니다. 타입이 생성되므로 빠진 키는 `tsc`가, 빠진 로케일은 빌드가 잡아냅니다.
- `npx intlayer fill`은 새로 추가되거나 바뀐 필드만 제공자(OpenAI, Anthropic, Mistral, Gemini)나 Ollama, LM Studio를 통한 로컬 모델로 보냅니다. 이미 번역한 내용은 저널 파일에 기록되므로, 바뀌지 않은 텍스트는 두 번 전송되지 않습니다.
- 개발자가 아닌 사람은 앱 위에서 동작하는 비주얼 에디터에서 텍스트를 편집하고, 변경 사항은 콘텐츠 파일에 다시 기록됩니다. 배포 없이 바뀌어야 하는 콘텐츠는 CMS가 맡습니다.
- Intlayer 클라우드를 쓰거나, CMS와 에디터를 Docker로 셀프 호스팅할 수 있습니다. 셀프 호스팅 버전은 Apache-2.0 + Commons Clause이며 좌석·단어·프로젝트 제한이 없습니다.
- `intlayer scan`은 배포된 페이지에서 `hreflang`, canonical 링크, `<html lang>`, 그리고 다른 로케일의 콘텐츠가 JavaScript 번들로 새어 들어가는지를 감사합니다. TMS는 이것을 확인하지 않습니다.

- [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [셀프 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)
- [scan 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/scan.md)

## 나란히 비교

|                  | Lokalise                              | Intlayer                                  |
| :--------------- | :------------------------------------ | :---------------------------------------- |
| 라이선스         | 독점                                  | MIT (Studio: Apache 2.0 + Commons Clause) |
| 호스팅           | Lokalise 클라우드                     | 무료 셀프 호스팅 또는 Intlayer 클라우드   |
| 과금             | Processed words, 플랜별               | 셀프 호스팅 시 무료, 모델 비용만          |
| AI 번역          | 내장, processed words로 집계          | 자신의 키 또는 로컬 모델                  |
| 기준 원본        | 저장소와 동기화되는 Lokalise 프로젝트 | 저장소, 선택적으로 CMS                    |
| 타입 안전성      | 사용하는 i18n 라이브러리에 따라 다름  | 콘텐츠에서 생성                           |
| 디자인 도구      | Figma 플러그인                        | 없음                                      |
| 모바일           | iOS·Android SDK, over-the-air         | React Native와 Expo만                     |
| 플랫폼           | 모두                                  | JavaScript 프레임워크만                   |
| i18n 및 SEO 감사 | 없음                                  | `intlayer scan`, Chrome 확장 프로그램     |

## Intlayer의 한계

- JavaScript 프레임워크만 지원합니다. 네이티브 iOS·Android, PHP, Ruby, Python, Java, .NET은 지원하지 않습니다.
- 디자인 도구와의 연동이 없어서, Figma에서 쓴 문구는 직접 옮겨야 합니다.
- 번역 메모리와 용어집 관리 기능이 없습니다. 용어와 어조는 `applicationContext` 프롬프트에 적습니다.
- 셀프 호스팅에는 운영 시간이 듭니다. 아무것도 운영하고 싶지 않다면 클라우드 버전을 쓰거나 호스팅형 TMS를 유지하세요.

## 자주 묻는 질문

<FAQ>

<Question title="개발자 주도 팀에는 오픈소스 i18n 라이브러리와 TMS 중 무엇이 나은가요?">

개발자가 문구를 쓰고 검토하는 팀이라면, CLI에 AI 번역이 있는 라이브러리가 대체로 유리합니다. 기준 원본이 하나이고, 동기화가 없으며, 모든 키에 타입이 붙습니다. 개발자가 아닌 사람이 콘텐츠 대부분을 번역하거나, 라이브러리가 지원하지 않는 플랫폼까지 제품이 걸쳐 있다면 TMS가 제 몫을 합니다.

</Question>

<Question title="Lokalise의 주요 경쟁사는 어디인가요?">

호스팅형 TMS로는 Crowdin, Phrase, Transifex, Smartling이 있습니다. 오픈소스로는 GPL 기반의 Weblate와 오픈 코어인 Tolgee가 있습니다. AI로 번역하는 JavaScript 앱이라면 Intlayer가 라이브러리, CLI, 셀프 호스팅 가능한 CMS로 TMS를 대체합니다.

</Question>

<Question title="운영 인력이 없는 스타트업에 맞는 번역 플랫폼은?">

호스팅형입니다. Intlayer라면 클라우드 버전이나 CLI만 쓰는 방법이 있습니다. `fill`과 `test`는 서버 없이 기존 CI에서 실행됩니다. 셀프 호스팅은 무료지만 백업과 업그레이드를 직접 책임져야 합니다.

</Question>

<Question title="컴포넌트를 다시 쓰지 않고 Lokalise에서 옮길 수 있나요?">

네. Lokalise에서 파일을 내려받은 뒤, 사용하는 라이브러리의 호환 어댑터(`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui)나 JSON 동기화 플러그인을 쓰면 됩니다. 컴포넌트는 지금의 API를 그대로 유지합니다.

- [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)
- [JSON 동기화 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)

</Question>

</FAQ>

## 더 알아보기

- [Crowdin 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/crowdin.md)
- [Phrase 대안](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/l10n_platform_alternative/phrase.md)
- [CI/CD에서 번역 자동화하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_in_ci_cd_pipelines.md)
- [누락된 번역 찾기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md)
