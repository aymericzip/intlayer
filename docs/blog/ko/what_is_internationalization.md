---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "i18n 뜻: 국제화란 무엇인가? (vs l10n)"
description: "i18n은 internationalization(국제화)의 약자입니다. i, 18글자, n. 다루는 범위, l10n·g11n·t9n과의 차이, 코드 예제와 흔한 실수를 정리했습니다."
keywords:
  - i18n 뜻
  - i18n 약자
  - i18n 이란
  - i18n
  - i18n vs l10n
  - l10n
  - 국제화
  - 현지화
  - 블로그
  - 웹 개발
  - 다국어
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# i18n 뜻: 국제화란 무엇이고 l10n과 어떻게 다른가

**i18n**은 internationalization(국제화)의 줄임말입니다. 첫 글자 i, 마지막 글자 n, 그리고 그 사이의 18글자를 뜻합니다. 코드를 바꾸지 않고도 어떤 언어와 지역(텍스트, 날짜, 숫자, 통화, 텍스트 방향)에든 맞출 수 있도록 소프트웨어를 만드는 일을 말합니다.

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 목차

<TOC/>

## i18n은 무슨 뜻인가요?

"i18n"은 뉴머로님(numeronym)입니다. 단어를 첫 글자, 생략한 글자 수, 마지막 글자로 줄여 쓰는 방식이죠. 원래 단어가 길어서 입력하기 번거롭기 때문에 개발자들이 이렇게 씁니다. 자주 쓰이는 다른 예로는 l10n(localization, 현지화)과 a11y(accessibility, 접근성)가 있습니다.

실제로 국제화된 앱은 텍스트와 형식을 코드 밖에 둡니다. 레이블을 하드코딩하는 대신:

```jsx
<button>Submit</button>
```

컴포넌트는 키를 읽고, 앱은 사용자의 언어에 맞는 사전을 로드합니다:

```jsx
<button>{t("submit_button")}</button>
```

일본어를 추가하려면 일본어 사전만 추가하면 되고, 컴포넌트는 그대로 둡니다.

## i18n vs l10n, g11n, t9n

| 용어 | 원래 단어            | 다루는 범위                                                                                    | 예시                                                         |
| :--- | :------------------- | :--------------------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| i18n | internationalization | 코드를 모든 로케일에 대응하도록 준비: 추출된 문자열, 로케일별 포맷팅, 오른쪽에서 왼쪽 레이아웃 | `<button>Submit</button>`을 `t("submit_button")`으로 교체    |
| l10n | localization         | 제품을 하나의 로케일에 맞춤: 번역된 텍스트, 현지 형식, 이미지, 법률 콘텐츠                     | "Envoyer"와 일/월/년 날짜 형식을 쓴 프랑스어 버전 출시       |
| g11n | globalization        | 여러 시장에 판매하기 위한 전체 전략으로, i18n과 l10n을 모두 포함                               | 독일과 일본 진출을 결정하고, 두 시장 모두를 위한 작업을 진행 |
| t9n  | translation          | 한 언어의 텍스트를 다른 언어로 옮기는 작업. l10n의 일부                                        | "Submit"을 "Envoyer"로 번역                                  |

i18n은 주로 개발자가 한 번 해두는 작업입니다. l10n은 새 로케일마다 반복되며, 보통 번역가가 맡습니다. i18n은 운전대를 어느 쪽에든 달 수 있는 자동차를 만드는 일이고, l10n은 영국에 팔기 위해 운전대를 실제로 오른쪽으로 옮기는 일이라고 생각하면 됩니다.

## 코드로 보는 i18n

라이브러리 없이 만든 최소한의 버전입니다:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

실제 앱에는 이것보다 많은 것이 필요합니다. 복수형, 페이지별·로케일별 지연 로딩, 타입이 지정된 키, 로케일 라우팅 등이죠. 바로 이런 부분을 i18n 라이브러리가 처리합니다. 스택에 맞는 라이브러리를 고르려면:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)
- [Vue와 Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_vue_i18n_library.md)
- [Svelte와 SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [앱을 여러 언어로 번역하는 방법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_translate_an_app.md)

## 무엇을 국제화해야 하나요?

1. 텍스트: 제목, 본문, 버튼, 플레이스홀더.
2. 오류 메시지: "Invalid email address"는 프랑스어로 "Adresse e-mail non valide"가 됩니다.
3. 이메일과 알림: 비밀번호 재설정, 주문 확인, 푸시 메시지.
4. 접근성 레이블: `alt` 텍스트와 `aria-label` 값. 스크린 리더가 사용자의 언어로 읽어 주도록 해야 합니다.
5. 숫자: 미국에서는 "1,000.50", 독일에서는 "1.000,50".
6. 통화: 기호, 기호의 위치, 구분 기호가 달라집니다("$1,000.50" vs "1.000,50 €"). 금액 자체를 환산하는 것은 가격 정책의 문제로, i18n의 범위 밖입니다.
7. 단위: 미국 사용자에게는 68°F, 대부분의 다른 사용자에게는 20°C.
8. 텍스트 방향: 아랍어와 히브리어는 오른쪽에서 왼쪽으로 읽으므로 레이아웃을 좌우 반전해야 합니다.
9. 날짜와 시간: 미국에서는 "12/25/2026, 3:00 PM", 프랑스에서는 "25/12/2026 15:00".
10. 시간대: 오후 3시(EST) 웨비나는 런던의 시청자에게는 오후 8시(GMT)입니다.

## i18n이 중요한 이유

영어를 읽지 못하는 사람은 제품이 자신의 언어를 지원해야만 사용할 수 있고, 날짜, 가격, 단위가 자신에게 익숙한 형식이어야 정확하게 읽을 수 있습니다. 또한 URL, `hreflang` 태그, `<html lang>`을 올바르게 설정하면 검색 엔진이 각 언어 버전을 해당 시장에서 순위에 올릴 수 있습니다. [SEO와 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md) 및 [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)를 참고하세요.

- [SEO와 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md)
- [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)

## 흔한 i18n 과제

![i18n 문제 일러스트](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- 유지보수: 콘텐츠가 바뀔 때마다 모든 언어에 반영해야 합니다. 그렇지 않으면 버전 간에 차이가 벌어집니다.
- 문자열 연결: `"Hello, " + username + "!"`는 어순이 다른 언어에서 깨집니다. `Hello, {username}!` 같은 플레이스홀더를 쓰세요.
- 복수형: 영어는 두 가지 형태, 아랍어는 여섯 가지, 일본어는 한 가지입니다. ICU MessageFormat이나 라이브러리의 복수형 API를 쓰세요. [ICU 메시지 형식](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/icu_message_format.md)을 참고하세요.
- 텍스트 길이: 독일어 문자열은 영어보다 긴 경우가 많아서, 너비가 고정된 버튼을 넘쳐 버립니다.
- 인코딩: 어디서나 UTF-8을 쓰세요. 그렇지 않으면 라틴 문자가 아닌 문자가 깨집니다.
- 언어 전환: 사용자는 앱을 새로 고치거나 다시 로그인하지 않고도 언어를 바꿀 수 있기를 기대합니다.
- 오른쪽에서 왼쪽(RTL) 지원: RTL을 뒤늦게 추가하면 레이아웃을 다시 작업해야 합니다.
- 문화적 의미: 아이콘, 색상, 제스처는 어디서나 같은 뜻을 갖지 않습니다.

- [ICU 메시지 형식](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/icu_message_format.md)

## 모범 사례

- 첫 커밋부터 i18n을 계획하세요. 나중에 도입하면 코드베이스 전체에서 하드코딩된 문자열을 찾아다녀야 합니다.
- 라이브러리를 쓰세요. 복수형, 보간(interpolation), 포맷팅은 이미 해결된 문제입니다.
- 컴포넌트에 하드코딩된 텍스트를 하나도 남기지 마세요. lint 규칙으로 강제할 수 있습니다.
- 날짜, 숫자, 통화, 목록은 직접 포맷하지 말고 `Intl` API를 쓰세요. [날짜, 시간, 숫자 포맷팅](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/date_time_number_formatting_locales.md)을 참고하세요.
- 누락된 번역은 사용자에게 닿기 전에 CI에서 잡아내세요. [누락된 번역 감지하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md)를 참고하세요.
- 번역가에게 맥락을 주세요. 스크린샷, 비주얼 에디터, 미리보기 환경이 있으면 UI에 맞지 않는 번역을 막을 수 있습니다.

- [날짜, 시간, 숫자 포맷팅](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/date_time_number_formatting_locales.md)
- [누락된 번역 감지하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/detecting_missing_translations.md)

## 번역 파일 vs CMS

블로그나 마케팅 사이트라면 WordPress, Wix, Drupal 같은 CMS가 보통 다국어를 기본으로 지원합니다. 비즈니스 로직이 있는 애플리케이션이라면 콘텐츠는 대개 코드베이스 안의 번역 파일에 두고 i18n 라이브러리로 관리합니다.

번역 파일에는 한 가지 단점이 있습니다. 콘텐츠를 바꾸려면 코드를 수정하고 배포해야 한다는 점입니다. 콘텐츠를 headless CMS로 옮기면 이 문제는 해결되지만, 그만큼의 비용이 따릅니다:

- 모든 CMS가 다국어를 잘 지원하지는 않아서, 플러그인과 우회책이 쌓여 갑니다.
- 로케일을 CMS에 한 번, 앱에 한 번, 이렇게 두 번 설정해야 합니다.
- 콘텐츠가 CMS와 코드에 나뉘어 있으면 일관성을 유지하기 어렵습니다.
- 프리미엄 CMS 요금제와 i18n 애드온에는 비용이 듭니다.

누가 콘텐츠를 수정하는지를 기준으로 고르세요. 개발자가 수정한다면 저장소 안의 파일로 충분합니다. 콘텐츠 팀이 수정한다면 CMS나 번역 파일과 연결된 에디터를 계획하세요.

## 자주 묻는 질문

<FAQ>

<Question title="i18n은 무엇의 약자인가요?">

Internationalization(국제화)입니다. "18"은 첫 글자 "i"와 마지막 글자 "n" 사이에 있는 18개의 글자를 대신합니다.

</Question>

<Question title="i18n은 어떻게 발음하나요?">

보통 "아이-에이틴-엔(i-eighteen-n)"이라고 읽습니다. 그냥 "internationalization"이라고 말하는 사람도 있습니다.

</Question>

<Question title="i18n과 l10n의 차이는 무엇인가요?">

i18n은 어떤 로케일이든 지원할 수 있도록 코드를 준비하는 것입니다. l10n(현지화)은 텍스트를 번역하고 현지 형식을 적용해서 제품을 특정 로케일 하나에 맞추는 것입니다.

</Question>

<Question title="i18n은 번역과 같은 건가요?">

아닙니다. 번역(t9n)은 텍스트만 다룹니다. i18n은 복수형, 날짜, 숫자, 통화, 텍스트 방향, 그리고 이 모든 것을 교체할 수 있게 만드는 코드 구조까지 포함합니다.

</Question>

<Question title="기존 앱에 나중에 i18n을 추가할 수 있나요?">

네, 하지만 처음부터 하는 것보다 비용이 더 듭니다. 하드코딩된 문자열을 모두 찾아서 추출해야 하고, 한 언어를 기준으로 만든 레이아웃은 더 긴 텍스트나 오른쪽에서 왼쪽으로 쓰는 문자에 맞춰 다시 작업해야 하는 경우가 많습니다.

</Question>

</FAQ>
