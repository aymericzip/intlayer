---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "앱을 번역하는 방법: 5가지 솔루션 비교 (2027)"
description: "앱을 여러 언어로 번역하는 방법: i18n 라이브러리, 컴파일러, 코딩 에이전트, 웹사이트 위젯, 번역 플랫폼의 장점, 한계, 단계를 비교합니다."
keywords:
  - 앱 번역 방법
  - 내 앱 번역하기
  - 앱을 여러 언어로 번역
  - 앱 다국어 지원
  - 웹사이트 번역
  - 앱 번역
  - AI 번역
  - React
  - Next.js
  - Vue
  - Intlayer
  - 국제화
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# 앱을 여러 언어로 번역하는 방법

앱을 번역하려면 텍스트를 코드 밖으로 옮기고, 각 언어로 번역한 다음, 사용자마다 알맞은 버전을 보여주면 됩니다. 직접 유지보수하는 웹 앱이라면 i18n 라이브러리를 쓰고 첫 번역은 AI에 맡기세요. 코드를 바꿀 수 없다면 번역 위젯을 사용하세요.

제가 개발하는 오픈 소스 라이브러리 Intlayer를 쓰면 기존 JavaScript 앱에 명령어 네 개면 됩니다.

```bash
npx intlayer init     # 프레임워크를 감지하고 패키지를 설치
npx intlayer extract  # 하드코딩된 텍스트를 콘텐츠 파일로 이동
npx intlayer fill     # 빠진 부분을 AI로 번역
npx intlayer test     # 아직 빠진 번역을 나열
```

앱이 이미 `next-intl`, `i18next` 또는 다른 i18n 라이브러리를 쓰고 있다면 [그대로 두고 Intlayer를 얹을 수 있습니다](#지금-쓰는-i18n-라이브러리에-intlayer-얹기).

<TOC/>

## 내 앱에는 어떤 솔루션이 맞을까

| 솔루션                    | 예시                                                               | 적합한 경우                      | 주요 한계                                  |
| :------------------------ | :----------------------------------------------------------------- | :------------------------------- | :----------------------------------------- |
| i18n 라이브러리           | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | 직접 유지보수하는 앱             | 텍스트를 컴포넌트 밖으로 옮겨야 함         |
| 컴파일러 또는 추출 도구   | Intlayer, Lingo.dev, `i18next-cli`                                 | 하드코딩된 텍스트가 많은 기존 앱 | 휴리스틱 방식의 감지라 결과 검토 필요      |
| 코딩 에이전트             | Claude Code, Cursor, Codex                                         | 설정을 대신 맡기고 싶을 때       | 실행할 검사가 없으면 문자열을 놓칠 수 있음 |
| 웹사이트 위젯 또는 프록시 | Weglot, Localize                                                   | 코드를 바꿀 수 없는 사이트       | 구독료가 들고 번역이 저장소 밖에 있음      |
| 번역 플랫폼               | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | 번역가가 있는 팀                 | 앱에는 여전히 i18n 라이브러리가 필요       |

함께 쓸 수도 있습니다. 흔한 구성은 i18n 라이브러리, 초벌 번역용 AI, 중요한 페이지를 검토하는 사람입니다.

네이티브 모바일 앱에는 고유한 형식이 있습니다. Xcode의 String Catalogs, Android의 `strings.xml`, Flutter의 ARB 파일입니다. React Native는 [React Native와 Expo 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_react_native+expo.md)를 참고하세요.

## i18n 솔루션을 직접 만들어야 할까

기존 솔루션을 쓰는 것을 추천합니다. 언어별 JSON 파일과 `t()` 함수는 반나절이면 만들 수 있고, i18n의 동작 방식을 배우는 재미있는 방법이기도 합니다. 하지만 프로덕션에서는 그 뒤에 따라오는 모든 것을 유지보수해야 합니다.

- 언어 감지, 쿠키, 리디렉션
- 현지화된 URL, `hreflang`, 사이트맵
- 복수형, 날짜, 숫자, 오른쪽에서 왼쪽으로 쓰는 언어
- 하이드레이션 오류 없는 서버 렌더링
- 현재 언어만 로드해 페이지를 가볍게 유지하기
- 사용자보다 먼저 빠진 번역 찾기

i18n 라이브러리 메인테이너는 이런 사례에 몇 년을 들입니다. 다른 사용자가 버그나 느린 페이지를 제보하면 다음 업데이트에서 수정 사항을 받을 수 있습니다. Intlayer만 해도 커밋이 약 9,000개(2026년 12월 기준 8,980개)이며, [테스트와 릴리스 수치](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/is_intlayer_stable.md)도 공개되어 있습니다. `i18next`는 2011년부터 유지보수되고 있습니다. 어떤 라이브러리를 고르든 그 작업을 다시 하는 대신 거기서 출발합니다.

## 1. i18n 라이브러리 사용하기

i18n 라이브러리는 각 텍스트를 언어별로 한 번씩 저장하고 사용자에게 맞는 것을 보여줍니다. 복수형과 날짜, 라이브러리에 따라서는 `/fr/about` 같은 현지화된 URL도 처리합니다.

대부분의 라이브러리에서는 각 텍스트를 키로 바꾸고 언어별로 JSON 파일을 하나씩 둡니다. Intlayer에서는 번역이 컴포넌트 옆 파일에 있습니다.

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      ko: "다시 오신 것을 환영합니다",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

프레임워크에 맞는 라이브러리를 고르려면:

- [React i18n 라이브러리 고르는 법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)
- [Vue i18n 라이브러리 고르는 법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_vue_i18n_library.md)
- [Svelte i18n 라이브러리 고르는 법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_svelte_i18n_library.md)
- [Solid i18n 라이브러리 고르는 법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_solid_i18n_library.md)
- [Angular i18n 라이브러리 비교](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. 텍스트 자동으로 추출하기

기존 앱에서는 하드코딩된 텍스트를 모두 찾는 일이 번역보다 오래 걸립니다. 이 작업을 하는 도구는 두 종류입니다.

- 추출 도구는 코드를 한 번 다시 씁니다. `i18next-cli instrument`는 텍스트를 `t()` 호출로 감싸고, `intlayer extract`는 콘텐츠 파일로 옮깁니다.
- 컴파일러는 빌드 시점에 실행되므로 컴포넌트에 일반 텍스트를 계속 쓸 수 있습니다. [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)와 Lingo.dev가 이 방식입니다.

둘 다 어떤 문자열이 사용자에게 보이는지 추측합니다. diff를 검토하고, API 오류처럼 런타임에만 존재하는 텍스트는 직접 처리해야 한다고 생각하세요.

- [기존 Next.js 앱 다국어화하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/transform_existing_nextjs_app_using_compiler.md)
- [기존 Vite와 React 앱 다국어화하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/transform_existing_vite_react_app_using_compiler.md)
- [컴파일러 방식과 선언 방식 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

## 3. 코딩 에이전트에게 맡기기

"내 앱을 번역해 줘"는 모호한 프롬프트입니다. 대상 언어, 그대로 둘 단어, 작업이 끝났음을 증명할 검사를 알려주세요.

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

에이전트가 파일을 직접 번역한다면 `intlayer fill`용 API 키는 필요 없습니다. [에이전트 스킬](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)과 [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)가 최신 문서를 제공합니다.

- [AI 에이전트는 어떤 i18n 라이브러리를 추천해야 할까](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/best_i18n_library_for_ai_agents.md)

## 4. 번역 위젯 추가하기

위젯이나 프록시는 렌더링된 페이지를 번역하므로 코드가 거의 바뀌지 않습니다. 웹사이트 빌더로 만든 마케팅 사이트나 아무도 다시 배포할 수 없는 사이트에 적합합니다.

구독 전에 세 가지를 확인하세요. 단어와 언어 수에 따라 가격이 어떻게 오르는지, 언어마다 검색 엔진이 색인할 수 있는 URL이 있는지, 해지하면 번역이 어떻게 되는지입니다. 로그인이 필요한 페이지라면 서비스가 어떤 데이터를 읽는지도 살펴보세요.

## 5. 플랫폼에서 번역가와 작업하기

번역 관리 시스템(TMS)은 번역가에게 편집 화면, 검토 단계, 이력을 제공합니다. 앱의 번역 파일과 동기화하지만 화면에 표시하지는 않으므로 솔루션 1은 여전히 필요합니다.

여러 사람이 텍스트를 편집하기 시작하면 도입할 만합니다. 개인 프로젝트라면 Git에 있는 번역 파일로 충분합니다.

- [번역 관리 시스템이란](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/translation_management_system.md)
- [JavaScript 앱을 위한 현지화 도구](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/software_localization_tools.md)

## 지금 쓰는 i18n 라이브러리에 Intlayer 얹기

지금 쓰는 i18n 라이브러리와 Intlayer 중 하나를 고를 필요는 없습니다. 둘을 함께 쓰는 방법은 두 가지입니다.

![기존 i18n 라이브러리와 함께 동작하는 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**라이브러리는 그대로 두고 번역에 Intlayer를 사용합니다.** [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 Intlayer에 메시지 파일의 위치를 알려주세요. `intlayer fill`이 JSON이나 PO 파일을 채우고, `intlayer test`가 빠진 부분을 찾으며, 앱은 원래 라이브러리로 계속 실행됩니다.

**코드는 그대로 두고 엔진을 교체합니다.** [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 사용 중인 라이브러리의 API를 제공하고 콘텐츠는 Intlayer에서 가져옵니다. `useTranslations()`나 `t()` 호출과 메시지 파일은 그대로 두고, `useIntlayer`로는 컴포넌트를 하나씩 옮길 수 있습니다.

`npx intlayer init`은 라이브러리를 감지해 맞는 어댑터를 설치하고 설정을 작성합니다. 첫 번째 방법을 원한다면 대신 해당 라이브러리의 "어댑터 없이" 가이드를 따르세요.

| 사용 중인 라이브러리 | 어댑터 없이                                                                                            | 호환 어댑터                                                                                     |
| :------------------- | :----------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `next-intl`          | [가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-intl.md)     | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)     |
| `next-i18next`       | [가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-i18next.md)  | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-i18next.md)  |
| `react-i18next`      | [가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_react-i18next.md) | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md) |
| `i18next`            | [가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_i18next.md)       | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/i18next.md)       |
| `react-intl`         | [가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_react-intl.md)    | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-intl.md)    |
| `vue-i18n`           | [가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_vue-i18n.md)      | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`       |                                                                                                        | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/nuxtjs-i18n.md)   |
| Lingui               |                                                                                                        | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/lingui.md)        |
| `svelte-i18n`        |                                                                                                        | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/svelte-i18n.md)   |
| `ngx-translate`      |                                                                                                        | [어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/ngx-translate.md) |

Paraglide용 어댑터는 없지만 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/migrate_from_paraglide_to_intlayer.md)가 있습니다. Weglot 같은 위젯은 번역을 자체 서비스에 보관하므로 어댑터가 읽을 수 없습니다.

## 기존 앱을 단계별로 번역하기

<Steps>
<Step number={1} title="프로젝트 설정">

프로젝트 루트에서 실행하세요.

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

그런 다음 언어와 AI 제공업체를 지정하세요.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext`는 앱이 하는 일을 모델에 알려주며, "Save"나 "Home" 같은 짧은 라벨을 번역할 때 도움이 됩니다.

</Step>
<Step number={2} title="텍스트 추출">

```bash
npx intlayer extract
```

변환할 컴포넌트를 고르세요. 한 페이지부터 시작해 여전히 렌더링되는지 확인한 뒤 나머지를 진행하세요.

</Step>
<Step number={3} title="번역">

```bash
npx intlayer fill
```

![npx intlayer fill 명령어가 제목을 영어, 프랑스어, 스페인어로 번역하는 모습](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

이 명령어는 빠진 콘텐츠를 번역하고 기존 번역은 유지합니다. 토큰 비용은 AI 제공업체에 지불하며, Ollama로 로컬 모델을 실행할 수도 있습니다.

</Step>
<Step number={4} title="결과 확인">

```bash
npx intlayer test
```

홈, 가격, 결제, 법률 문서처럼 가장 중요한 페이지는 원어민에게 읽어 달라고 하세요. 독일어나 프랑스어 텍스트는 영어보다 긴 경우가 많으니 버튼 밖으로 넘치는 텍스트도 찾아보세요.

</Step>
<Step number={5} title="사용자와 검색 엔진이 각 언어를 찾을 수 있게 하기">

언어 전환기를 추가하고, 언어마다 고유한 URL을 부여하고, `hreflang` 링크를 선언하세요. 코드는 프레임워크별 가이드에서 다룹니다.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
- [Vite와 React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack.md)
- [Vite와 Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro.md)
- [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## 자주 묻는 질문

<FAQ>

<Question title="앱을 무료로 번역하려면 어떻게 하나요?">

오픈 소스 i18n 라이브러리를 쓰고 번역은 직접 작성하거나, 이미 비용을 내고 있는 코딩 에이전트나 로컬 모델에 맡기세요. Intlayer의 라이브러리와 CLI는 Apache 2.0 라이선스로 무료이며, `intlayer fill`은 Ollama와도 동작하므로 API 비용 없이 번역할 수 있습니다.

</Question>
<Question title="코드를 다시 쓰지 않고 앱을 번역할 수 있나요?">

네. 컴파일러는 컴포넌트에 일반 텍스트를 그대로 둔 채 빌드 시점에 텍스트를 추출합니다. 위젯은 코드를 거의 건드리지 않지만, 번역이 외부 서비스에 의존하게 됩니다.

</Question>
<Question title="ChatGPT나 Claude로 앱을 번역할 수 있나요?">

네, 둘 다 번역 파일을 번역할 수 있습니다. 모델에 앱의 목적과 그대로 둘 단어 목록을 알려준 뒤 `intlayer test` 같은 검사를 실행하세요. 큰 파일에서는 모델이 문자열을 건너뛸 수 있습니다.

</Question>
<Question title="번역 시스템을 직접 만들어야 하나요, 라이브러리를 써야 하나요?">

출시할 제품이라면 라이브러리를 쓰세요. 조회 함수는 금방 작성하지만 문제는 언어별 URL, 쿠키, 복수형, 서버 렌더링, SEO에서 생기며, 기존 라이브러리는 이미 이를 처리합니다.

</Question>
<Question title="Intlayer를 next-intl이나 i18next와 함께 쓸 수 있나요?">

네. 기존 라이브러리가 메시지 파일을 계속 렌더링하는 동안 Intlayer가 파일을 채울 수도 있고, 호환 어댑터로 같은 API 뒤의 엔진을 교체할 수도 있습니다. 두 경우 모두 번역 호출은 그대로입니다.

</Question>
<Question title="앱을 어떤 언어로 먼저 번역해야 하나요?">

분석 도구에서 국가와 브라우저 언어를 확인하고, 이미 사용자가 있는 한두 개 언어부터 시작하세요. 나중에 언어를 추가할 때는 설정에 한 줄을 더하고 `intlayer fill`을 다시 실행하면 됩니다.

</Question>

</FAQ>
