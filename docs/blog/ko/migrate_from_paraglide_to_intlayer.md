---
createdAt: 2026-12-04
updatedAt: 2026-12-04
priority: 8
title: "GT가 인수한 Paraglide, 2027년에 Intlayer로 옮겨야 할까?"
description: "Paraglide JS가 General Translation에 합류했습니다. 작은 번들 때문에 Paraglide를 선택했다면, 메시지를 컴포넌트로 옮기고 Intlayer 컴파일러로 추출해 현재 로케일만 전송하는 방법을 알아보세요."
keywords:
  - Paraglide
  - Paraglide JS
  - 마이그레이션
  - General Translation
  - Intlayer
  - 컴파일러
  - TanStack Start
  - 국제화
  - i18n
  - 번들 크기
  - 블로그
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# 2027년에 Paraglide JS에서 다른 도구로 이전을 고려하는 이유

Paraglide JS는 TanStack이 권장하던 i18n 라이브러리 중 하나입니다. TanStack Router의 공식 i18n 가이드와 `start-i18n-paraglide` 예제 모두 이 라이브러리를 사용합니다.

2026년 11월 16일 Paraglide JS가 General Translation(GT)에 합류했습니다. MIT 라이선스는 유지되며 기존 앱도 계속 작동합니다. 다만 프로젝트의 방향은 달라졌습니다. [Paraglide README](https://github.com/opral/paraglide-js)는 이제 메시지 파일 번역에 GT를 권장합니다. 컴포넌트 안에 문구를 다시 작성하려는 개발자에게 GT는 자사 SDK인 [`gt-react` 또는 `gt-next`](https://github.com/generaltranslation/gt)를 제안합니다.

앞으로 몇 달 동안 Paraglide의 유지보수가 소홀해질 위험이 있습니다. 발표에 따르면 GT 팀이 유지보수를 맡지만, 창시자가 GT에 합류한다는 언급은 없습니다. 개발사인 Inlang이 합류한 것도 아니고, 기존 핵심 개발자 대부분은 이미 다른 회사로 옮겼습니다.
GT는 자체 SDK도 보급해야 하는데, 2026년 12월 현재 이 SDK는 아직 성숙하지 않았습니다(아래 참고). 버그와 보안 문제는 수정하겠다고 약속했지만 로드맵은 GT의 번역 CLI, 대시보드, 추론에 초점을 둡니다. [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js)의 주간 npm 다운로드는 11월 7~13일 151만 건에서 11월 27일~12월 3일 132만 건으로 약 13% 감소했습니다. 두 번째 기간은 미국 추수감사절 주간과 겹쳐 계절적 요인도 있습니다.

번역을 판매하는 회사에 의존하고 싶지 않다면 Intlayer로 자신의 컴퓨터에서 무료로 번역을 생성할 수 있습니다. OpenAI, Anthropic, Mistral 등의 API 키를 쓰거나 Ollama 또는 LM Studio에서 로컬 모델을 실행하면 됩니다.

<TOC/>

## Paraglide가 잘하는 일

Paraglide는 메시지마다 `m.hero_title()` 같은 별도의 JavaScript 함수를 생성합니다. 페이지는 호출하는 함수만 가져오므로 번들러가 다른 페이지의 메시지를 제거할 수 있습니다. [TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)에서 다른 페이지 콘텐츠가 섞인 비율은 0%였습니다. 대다수 라이브러리는 로케일마다 큰 JSON 하나를 전송합니다.

- [TanStack Start i18n 라이브러리 - 2026 벤치마크 리포트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)

## 그에 따르는 비용

각 메시지 함수는 모든 로케일의 텍스트를 가져옵니다.

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

프랑스어 사용자는 페이지에 있는 모든 문자열의 영어, 스페인어, 독일어 버전까지 내려받습니다. 로케일이 두 개면 번역의 절반이 쓰이지 않고, 열 개면 전송된 번역의 90%가 표시되지 않습니다. Paraglide에는 동적 로딩 모드가 없으며 메시지 함수를 하나씩 지연 로딩하면 수천 건의 요청이 발생합니다.

또 다른 비용은 `getLocale()`입니다. 프로바이더가 없어 `m.key()`를 호출할 때마다 쿠키, 스토리지, URL에서 로케일을 다시 확인합니다. 문자열 200개가 있는 페이지는 렌더링할 때마다 이 작업을 200번 수행합니다.

자세한 내용은 [Intlayer는 Paraglide보다 가벼울까?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/is_intlayer_lighter_than_paraglide.md)를 참고하세요.

- [Intlayer는 Paraglide보다 가벼운가요?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/is_intlayer_lighter_than_paraglide.md)

## Svelte에는 자연스럽지만 React에서는 아쉬운 점

Paraglide는 프로젝트에 일반 JavaScript를 생성하므로 같은 결과물을 Svelte, Vue, 바닐라 JS, React에서 사용할 수 있습니다. Svelte 템플릿에서 `{m.hero_title()}`는 자연스러운 표현이고, 트리 셰이킹 효과도 Svelte + Vite 벤치마크에서 가장 좋습니다.

- React에서는 문자열마다 함수 호출을 쓰는 방식(`<>{m.hero_title()}</>`)을 안티패턴으로 볼 수 있습니다.
- React는 결과가 로케일에 의존하는지 모르므로 언어를 바꿔도 다시 렌더링하지 않습니다. Paraglide의 `setLocale()`는 기본적으로 페이지 전체를 새로 고칩니다.
- 각 컴포넌트가 렌더링될 때마다 로케일 확인을 포함한 함수 호출이 반복됩니다.
- 문장 안의 링크나 `<strong>` 같은 서식은 문자열을 반환하는 함수로 표현하기 어렵습니다.

Intlayer도 여러 프레임워크를 지원하며 각 렌더링 방식에 맞게 통합됩니다. React의 컨텍스트와 서버 컴포넌트, Vue의 ref, Svelte의 스토어, Solid와 Angular의 시그널을 활용합니다. Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro와 Express, Hono 등의 서버 프레임워크도 지원합니다.

## General Translation은 어떨까?

GT는 자사 CDN으로 AI 번역을 제공하는 신생 프레임워크입니다. `gt-react`를 쓰는 프로덕션 앱 [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/t3code_i18n_reverse_engineered.md)를 분석한 결과는 다음과 같습니다.

- gzip 압축 후 런타임이 **38 KB**로 `react-i18next`의 약 두 배였습니다.
- 앱 전체에서 로케일별로 카탈로그 하나를 사용해 프랑스어 사용자가 받는 데이터의 **63%**는 열어 보지 않은 화면용이었습니다.
- 각 문자열이 코드 속 영어 원문과 카탈로그 속 번역으로 **두 번** 전송됐습니다.
- 영어 원문의 해시가 키이므로 오타만 고쳐도 키가 바뀝니다.

- [T3 Code의 i18n을 리버스 엔지니어링했습니다: 품질은 더 이상 약속이 아닙니다](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/t3code_i18n_reverse_engineered.md)

번들 크기 때문에 Paraglide를 선택했다면 GT의 설계 방향은 그 반대입니다.

## Intlayer를 선택하는 이유

Intlayer도 사전을 사용하는 위치에서 가져오므로 다른 페이지의 콘텐츠가 섞이지 않습니다. Paraglide와 달리 `importMode: "dynamic"`을 지정하면 현재 로케일만 불러옵니다. 프로바이더가 렌더링당 한 번 로케일을 읽고, 컴파일러는 JSX에 직접 작성한 텍스트를 빌드 시 추출합니다.

TanStack Start에서 페이지 10개를 대상으로 측정한 gzip 압축 결과입니다.

| 구성                               | 페이지당 평균 JS | 기준 대비 증가량 | 다른 로케일 비율 | 다른 페이지 비율 |
| ---------------------------------- | ---------------- | ---------------- | ---------------- | ---------------- |
| 기준(i18n 없음)                    | 111.0 KB         | -                | 0.0%             | 0.0%             |
| `paraglide`(모든 전략)             | 125.1 KB         | +14.1 KB         | 49.7%            | 0.0%             |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**     | **+7.6 KB**      | **0.0%**         | **0.0%**         |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> 전체 측정값은 [TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)와 [Next.js 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)를 참고하세요.

- [TanStack Start i18n 라이브러리 - 2026 벤치마크 리포트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)
- [Next.js i18n 라이브러리 - 2026 벤치마크 리포트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)

## 기능 비교

| 기능                                | Intlayer                                                           | Paraglide JS                        | General Translation(`gt-react`, `gt-next`)        |
| ----------------------------------- | ------------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------- |
| **유지보수 주체**                   | Intlayer 팀(Apache-2.0)                                            | 2026년 11월부터 GT 팀(MIT)          | AI 번역을 판매하는 GT(SDK는 MIT)                  |
| **컴포넌트 주변의 번역**            | ✅ 같은 위치의 콘텐츠 파일 또는 컴파일러로 추출하는 텍스트         | ❌ 로케일별 JSON 파일 하나          | ⚠️ 원문은 인라인, 번역은 중앙 카탈로그            |
| **TypeScript 통합**                 | ✅ 타입 자동 생성                                                  | ✅ 타입이 있는 메시지 함수          | ⚠️ 키에 타입을 지정할 수 없음(원문 해시)          |
| **누락 번역 감지**                  | ✅ 타입 오류, 빌드 경고, CI의 `npx intlayer test`                  | ⚠️ 기본 로케일로 대체               | ⚠️ 원문으로 대체                                  |
| **서식 있는 콘텐츠(JSX, Markdown)** | ✅ 직접 지원                                                       | ⚠️ 문자열만 지원                    | ✅ `<T>` 안에서 JSX 사용                          |
| **복수형**                          | ✅ `plural()`, `enu()`                                             | ✅ 변형 지원                        | ✅ `<Plural>`, `<Branch>`                         |
| **현지화된 라우팅**                 | ✅ 내장, 현지화된 경로(Next.js, Vite)                              | ✅ `urlPatterns`와 라우터 재작성    | ✅ `gt-next` 미들웨어                             |
| **페이지별 분할**                   | ✅ 사전 단위                                                       | ✅ 메시지 단위(번들러에 따라 다름)  | ❌ 앱 전체에 로케일별 카탈로그 하나               |
| **현재 로케일만 로드**              | ✅ `importMode: "dynamic"` 또는 `"fetch"`                          | ❌ 메시지마다 모든 로케일 포함      | ⚠️ 카탈로그 하나와 코드에 포함된 영어 원문        |
| **로케일 확인**                     | ✅ 프로바이더에서 한 번                                            | ⚠️ 메시지를 호출할 때마다           | ✅ 프로바이더에서 한 번                           |
| **런타임 크기(gzip)**               | 약 5 KB                                                            | 1.8 KB 및 앱에 생성되는 런타임      | 약 38 KB                                          |
| **AI 번역**                         | ✅ 자체 API 키나 로컬 모델(Ollama, LM Studio)로 무료 사용          | ⚠️ 내장 기능 없음, 문서에서 GT 안내 | ⚠️ GT의 유료 호스팅 서비스                        |
| **시각적 편집기 / CMS**             | ✅ 로컬 편집기와 선택적 CMS                                        | ⚠️ inlang 앱                        | ✅ GT 대시보드(호스팅)                            |
| **VS Code 확장**                    | ✅ 정의로 이동, 추출, 인레이 힌트, 키 이름 변경                    | ⚠️ 플러그인을 통한 Sherlock(inlang) | ❌ 찾지 못함                                      |
| **LSP(Zed, Neovim 등)**             | ✅ `@intlayer/lsp`                                                 | ❌ 없음                             | ❌ 없음                                           |
| **프레임워크**                      | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, 백엔드 등 | 모든 JS 프레임워크                  | React, Next.js, React Native, TanStack Start, Vue |

> 런타임 크기의 출처는 [TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)와 [T3 Code 분석](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/t3code_i18n_reverse_engineered.md)입니다. [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md), [AI 프로바이더 설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)도 참고하세요.

- [TanStack Start i18n 라이브러리 - 2026 벤치마크 리포트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)
- [T3 Code의 i18n을 리버스 엔지니어링했습니다: 품질은 더 이상 약속이 아닙니다](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/t3code_i18n_reverse_engineered.md)
- [공식 VS 코드 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [Intlayer LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [Intlayer 구성 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

## API 대응표

| Paraglide JS                        | Intlayer                                               |
| ----------------------------------- | ------------------------------------------------------ |
| `project.inlang/settings.json`      | `intlayer.config.ts`                                   |
| `messages/{locale}.json`            | 컴포넌트의 일반 텍스트(컴파일러) 또는 `.content.ts`    |
| `m.hero_title()`                    | JSX의 `Ship faster` 또는 `content.title`               |
| `m.greeting({ name })`              | JSX의 `Hello {name}` 또는 `content.greeting({ name })` |
| `getLocale()` / `setLocale()`       | `react-intlayer`의 `useLocale()`                       |
| `localizeHref()`                    | `intlayer`의 `getLocalizedUrl()`                       |
| `server.ts`의 `paraglideMiddleware` | Vite 플러그인 `intlayer()`에 내장                      |
| 라우터의 `rewrite`(`deLocalizeUrl`) | 라우트 세그먼트 `{-$locale}`                           |
| `urlPatterns`(현지화된 경로명)      | `intlayer.config.ts`의 `routing.rewrite`               |
| `paraglideVitePlugin`               | `vite-intlayer`의 `intlayer()`                         |

## 단계별 마이그레이션

다음 예제는 React와 TanStack Start를 사용합니다. Next.js, Svelte, Vue, Astro에서도 해당 Intlayer 패키지를 사용하면 같은 절차를 적용할 수 있습니다.

<Steps>
<Step number={1} title="Intlayer 설치">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

명령어가 프레임워크를 감지해 `intlayer`, `react-intlayer`, `vite-intlayer`를 설치하고 `intlayer.config.ts`를 생성합니다. 선택지가 나오면 **Compiler**를 선택하세요.

</Step>
<Step number={2} title="로케일 이전 및 컴파일러 활성화">

`project.inlang/settings.json`에서 로케일을 복사하세요.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
    // Write the extracted content next to each component
    output: ({ fileName, extension }) => `./${fileName}${extension}`,
  },
};

export default config;
```

</Step>
<Step number={3} title="Vite 플러그인 교체 및 Paraglide 미들웨어 제거">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

`intlayer()` 플러그인이 `paraglideMiddleware`의 로케일 감지와 리디렉션을 처리합니다. 따라서 `src/server.ts`(또는 파일 안의 미들웨어 호출)와 `src/router.tsx`의 `rewrite` 블록을 삭제할 수 있습니다.

</Step>
<Step number={4} title="라우트를 {-$locale} 아래로 이동">

Paraglide는 라우터 재작성으로 로케일 접두사를 제거합니다. Intlayer는 선택적 라우트 세그먼트를 사용하므로 TanStack Router가 로케일을 인식하며 타입이 지정된 링크도 계속 작동합니다.

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

[TanStack Start 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack.md)에서 전체 `route.tsx`, 루트 레이아웃, 현지화된 링크와 로케일 전환기를 확인할 수 있습니다.

- [Intlayer를 사용하여 TanStack Start 웹사이트 번역하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="문자열을 컴포넌트로 옮기기">

각 `m.key()` 호출을 그 함수가 반환하는 영어 텍스트로 바꾸세요.

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

이제 컴포넌트는 메시지를 가져오거나 키를 참조하지 않습니다. 규모가 큰 프로젝트라면 코딩 에이전트에 다음과 같이 요청하세요.

```text
이 프로젝트에서 Paraglide JS를 제거해 줘. "paraglide/messages"에서 가져온
메시지 함수 호출(m.key() 또는 m.key({ ... }))마다 messages/en.json에서
영어 원문을 찾아 JSX 안에 직접 쓰거나 속성의 문자열 리터럴로 넣어 줘.
{param} 자리표시자는 JSX 표현식({param})이나
템플릿 리터럴로 바꾸고 사용하지 않는 import는 삭제해 줘.
아직 messages/*.json은 수정하지 마.
```

</Step>
<Step number={6} title="컴파일러로 콘텐츠 추출">

개발 서버를 실행하거나 빌드하세요. 컴파일러는 컴포넌트에서 사용자에게 표시되는 JSX 텍스트와 `title`, `placeholder`, `alt`, `aria-label` 등을 감지해 각 컴포넌트 옆에 콘텐츠 파일을 만듭니다. 빌드 결과에서는 해당 텍스트가 `useIntlayer()` 호출로 바뀌고 소스 파일은 그대로 유지됩니다.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

브랜드명이나 ID처럼 추출할 필요가 없는 문자열에는 `intlayer-ignore-next-line` 주석을 사용하세요. 자세한 내용은 [컴파일러 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)를 참고하세요.

- [Intlayer 컴파일러: i18n을 위한 자동화된 콘텐츠 추출](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

</Step>
<Step number={7} title="기존 번역 복원">

추출된 파일에는 아직 영어만 있습니다. 프랑스어, 스페인어 등 기존 번역은 `messages/*.json`에 남아 있습니다. 삭제하기 전에 먼저 복사하세요.

```text
Intlayer 컴파일러가 생성한 각 *.content.json 파일의 영어 값을
messages/en.json에서 찾아 줘. 같은 키로 messages/{locale}.json에서
번역을 읽어 각 로케일의 "translation" 아래에 추가해 줘.
{param} 자리표시자는 {{param}}으로 변환해 줘.
```

누락된 번역이 있는지 확인하고 자신의 API 키나 로컬 모델로 나머지를 번역하세요.

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Paraglide 제거">

`project.inlang/`, `messages/`, `src/paraglide/`와 의존성 `@inlang/paraglide-js`를 삭제하세요. 번들 시각화 도구로 각 페이지에 현재 언어의 해당 페이지 콘텐츠만 포함되는지 확인하세요.

</Step>
</Steps>

## 콘텐츠 파일을 직접 작성하려면?

컴파일러는 선택 사항입니다. 콘텐츠 파일을 직접 관리하려면 컴포넌트 옆에 다음과 같이 선언하세요.

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      ko: "모든 언어로 앱을 출시하세요",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        ko: "{{name}}님, 다시 오신 것을 환영합니다",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

기존 컴포넌트에서 한 번에 콘텐츠 파일을 생성하려면 `npx intlayer extract`를 실행하세요. 어떤 방식이 적합한지는 [컴파일러와 선언적 i18n 비교](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)를 참고하세요.

- [컴파일러 기반 i18n에 대한 찬반 논쟁](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="Paraglide JS는 계속 유지보수되나요?">

네. General Translation은 Paraglide가 무료 MIT 라이선스를 유지하며 버그와 보안 문제를 계속 수정할 것이라고 밝혔습니다. 신규 개발은 GT의 번역 CLI, 대시보드와 추론에 집중됩니다.

</Question>

<Question title="messages/*.json 파일을 이전하지 않고 그대로 쓸 수 있나요?">

일부 가능합니다. [syncJSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)에 `format: "icu"`를 설정하면 `messages/{locale}.json`을 Intlayer 사전으로 읽습니다. 단순한 `{param}` 메시지는 그대로 작동하지만 Paraglide의 복수형은 구조가 달라 [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)로 다시 작성해야 합니다. 하나의 큰 사전이 유지되므로 페이지별 분할도 적용되지 않습니다.

- [Sync JSON (i18n 브리지) - ICU / i18next 지원이 포함된 Sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)
- [복수형 콘텐츠 / Intlayer의 복수형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)

</Question>

<Question title="현지화된 URL이 바뀌나요?">

라우팅 모드를 유지하면 바뀌지 않습니다. `prefix-no-default`는 Paraglide의 기본 `url` 전략처럼 `/about`, `/fr/about`을 생성합니다. `/fr/a-propos`처럼 현지화된 경로명은 `routing.rewrite`에서 설정하세요. [사용자 정의 URL 재작성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md)을 참고하세요.

- [맞춤형 URL 재작성 구현](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md)

</Question>

<Question title="한 번에 한 페이지씩 이전해도 되나요?">

네. Paraglide와 Intlayer는 런타임을 공유하지 않아 컴포넌트를 옮기는 동안 함께 사용할 수 있습니다. 마지막 `m.` import를 없앤 뒤 Paraglide를 제거하세요.

</Question>

</FAQ>

## 더 읽어보기

- [Intlayer는 Paraglide보다 가벼운가요?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/is_intlayer_lighter_than_paraglide.md)
- [2026년 Paraglide JS를 사용하여 TanStack Start 애플리케이션을 국제화하는 방법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_tanstack-start_paraglide.md)
- [T3 Code의 i18n을 리버스 엔지니어링했습니다: 품질은 더 이상 약속이 아닙니다](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/t3code_i18n_reverse_engineered.md)
- [Intlayer 컴파일러: i18n을 위한 자동화된 콘텐츠 추출](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [i18n 번들 크기 및 성능 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)
