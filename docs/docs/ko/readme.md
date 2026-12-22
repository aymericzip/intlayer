<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Intlayer 로고" />
  </a>
</p>

<h1 align="center">
  <strong>컴포넌트별 i18n</strong>
</h1>
<h2 align="center">
  <strong>AI 기반 번역. 시각적 편집기. Intlayer Studio.</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md" rel="">Docs</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="npm 버전" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="GitHub 스타" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="월간 다운로드" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="라이선스"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="마지막 커밋"/>
  </a>
</p>

![비디오 시청하기](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/시작하기-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Intlayer란 무엇인가요?

대부분의 i18n 라이브러리는 너무 복잡하거나, 너무 경직되어 있거나, 최신 프레임워크를 위해 설계되지 않았습니다.

Intlayer는 웹 및 모바일 애플리케이션을 위한 **최신 i18n 솔루션**입니다.  
Intlayer는 다양한 프레임워크에서 작동하며 **AI 번역**과 무료 **시각적 편집기**를 제공합니다.

**로케일별 콘텐츠 파일**, **TypeScript 자동 완성**, **트리 쉐이킹 가능한 사전**, **CI/CD 통합**을 통해 Intlayer는 국제화를 **더 빠르고, 깔끔하며, 스마트하게** 만듭니다.

## Intlayer의 주요 장점:

| 기능                                                                                                                                      | 설명                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Feature" width="1100">       | **멀티 프레임워크 지원**<br><br>Intlayer는 Next.js, React, Solid, Remix, Vue.js, Nuxt, Preact, Express 등을 포함한 모든 주요 프레임워크 및 라이브러리와 호환됩니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="Feature" width="1100">          | **JavaScript 기반 콘텐츠 관리**<br><br>JavaScript의 유연성을 활용하여 콘텐츠를 효율적으로 정의하고 관리하세요. <br><br> - [콘텐츠 선언](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Feature" width="1100">         | **컴파일러**<br><br>Intlayer 컴파일러는 컴포넌트에서 콘텐츠를 자동으로 추출하고 사전 파일을 생성합니다.<br><br> - [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="Feature" width="1100">     | **타입 안전 환경**<br><br>TypeScript를 활용하여 콘텐츠 정의와 코드가 오류가 없음을 보장하며, IDE 자동 완성의 혜택을 누릴 수 있습니다.<br><br> - [TypeScript 구성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Feature" width="1100">           | **바이패스된 설정**<br><br>최소한의 설정으로 빠르게 시작하세요. 국제화, 라우팅, AI, 빌드 및 콘텐츠 관리 설정을 쉽게 조정할 수 있습니다. <br><br> - [Next.js 통합 탐색](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Feature" width="1100">             | **간소화된 콘텐츠 검색**<br><br>모든 콘텐츠 요소에 대해 `t` 함수를 호출할 필요가 없습니다. 단일 hook을 사용하여 모든 콘텐츠를 직접 가져오세요.<br><br> - [React 통합](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Feature" width="1100">           | **일관된 서버 컴포넌트 구현**<br><br>Next.js 서버 컴포넌트에 완벽하게 적합하며, 클라이언트와 서버 컴포넌트 모두에서 동일한 구현을 사용하세요. 각 서버 컴포넌트에 `t` 함수를 전달할 필요가 없습니다. <br><br> - [서버 컴포넌트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                                                                                 |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Feature" width="1100">            | **정리된 코드베이스**<br><br>코드베이스를 더 체계적으로 유지하세요: 1 컴포넌트 = 동일 폴더 내 1 사전. 컴포넌트 근처의 번역은 유지 관리성과 명확성을 높여줍니다. <br><br> - [Intlayer 작동 방식](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Feature" width="1100">          | **향상된 라우팅**<br><br>Next.js, React, Vite, Vue.js 등을 위한 복잡한 애플리케이션 구조에 완벽하게 적응하는 앱 라우팅을 완전 지원합니다.<br><br> - [Next.js 통합 탐색](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Feature" width="1100">         | **마크다운 지원**<br><br>개인정보 보호 정책, 문서 등과 같은 다국어 콘텐츠를 위해 로컬 파일 및 원격 마크다운을 가져오고 해석합니다. 마크다운 메타데이터를 해석하고 코드에서 액세스할 수 있도록 합니다.<br><br> - [콘텐츠 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">           | **무료 시각적 편집기**<br><br>앱에서 텍스트를 클릭하면 실제 화면에서 문맥을 확인하며 번역을 수정할 수 있습니다. 변경 사항을 콘텐츠 파일에 저장하고 Git에서 검토하세요.<br><br> - [Intlayer 편집기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100">   | **Intlayer Studio**<br><br>다국어 데이터베이스를 관리하고 번역을 자동화하세요. A/B 테스트를 실행하고 언어별 전환을 추적할 수 있습니다. Studio는 호스팅 서비스를 이용하거나 직접 호스팅할 수 있습니다.<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md) <br> - [데이터베이스(미리 보기)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md) <br> - [A/B 테스트(미리 보기)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md) <br> - [분석](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md)                                                                                               |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="셀프 호스팅" width="1100"> | **셀프 호스팅**<br><br>Docker 또는 Docker Compose로 자체 인프라에서 Studio와 API를 실행하세요. Intlayer Cloud 계정은 필요하지 않습니다.<br><br> - [설치 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="Feature" width="1100">               | **AI 기반 번역**<br><br>원하는 AI 에이전트를 연결해 231개 언어로 번역하세요. 개인 API 키를 사용하면 제공업체가 정한 토큰 요금만 지불합니다. Intlayer는 추가 번역 수수료를 부과하지 않습니다.<br><br> - [CI/CD 통합](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md) <br> - [자동 완성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/autoFill.md)                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="Feature" width="1100">              | **AI 에이전트를 위한 설계**<br><br>Intlayer 스킬은 Claude Code 같은 에이전트에 프로젝트 설정 방법을 안내합니다. 에이전트는 MCP 서버를 통해 사전을 빌드하고 누락된 번역을 채울 수 있습니다. LSP 플러그인을 사용하면 Claude Code가 사전 키의 정의와 사용 위치를 찾을 수 있습니다.<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md) <br> - [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)                                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="Feature" width="1100">           | **VS Code 확장 프로그램**<br><br>사전 키나 필드에 커서를 두고 `F12`를 누르면 `.content.ts` 파일의 정의로 이동합니다.<br><br> - [VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Feature" width="1100">          | **상호 운용성**<br><br>react-i18next, next-i18next, next-intl, react-intl, vue-i18n과의 상호 운용성을 허용합니다. <br><br> - [Intlayer 및 react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_react-intl.md) <br> - [Intlayer 및 next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-intl.md) <br> - [Intlayer 및 next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-i18next.md) <br> - [Intlayer 및 vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_vue-i18n.md) <br> - [Intlayer 호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md) |

| 가벼운 번들                                                                                                                                                                                                                                                                                                  | 성능 및 벤치마크                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                                                                 | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                                                                            | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                                                                 | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                                                                           | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Intlayer는 컴포넌트별로 번역을 불러오고 사용하지 않는 사전을 번들에서 제외합니다.<br><br> - [빌드 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/how_works_intlayer.md#애플리케이션-빌드-최적화) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | 프레임워크별로 i18n 라이브러리 4개의 페이지 로딩 시간과 언어 전환 시간을 비교하세요.<br><br> - [모든 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md) |

## 📦 설치

오늘 바로 Intlayer와 함께 여정을 시작하고 더 원활하고 강력한 국제화 접근 방식을 경험해 보세요.

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/시작하기-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ 빠른 시작 (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md"> 전체 가이드 받기 → </a>

## 🎥 YouTube 라이브 튜토리얼

[![How to Internationalize your application using Intlayer](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/시작하기-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## 목차

Intlayer를 시작하고 프로젝트에 통합하는 방법을 배우려면 종합 문서를 살펴보세요.

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 시작하기</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md" rel=''>왜 Intlayer인가요?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/introduction.md" rel=''>소개</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 Intlayer 제품</summary>
<ul>
  <li><a href="https://intlayer.org/ko/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/ko/ab-testing" rel=''>A/B 테스트</a></li>
  <li><a href="https://intlayer.org/ko/database" rel=''>데이터베이스</a></li>
  <li><a href="https://intlayer.org/ko" rel=''>i18n 라이브러리</a></li>
  <li><a href="https://intlayer.org/ko/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/ko/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ 개념</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/how_works_intlayer.md" rel=''>Intlayer 작동 방식</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md" rel=''>구성</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md" rel=''>컴파일러</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md" rel=''>Intlayer 편집기</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md">셀프 호스팅</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md" rel=''>사전</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md" rel=''>로케일별 콘텐츠 선언 파일</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/translation.md" rel=''>번역</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md" rel=''>열거</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/condition.md" rel=''>조건</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/nesting.md" rel=''>중첩</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md" rel=''>마크다운</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/function_fetching.md" rel=''>함수 가져오기</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md" rel=''>삽입</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md" rel=''>파일</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 환경</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md" rel=''>Next.js 16과 Intlayer</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_14.md" rel=''>Next.js 14 (App Router)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md" rel=''>컴파일러를 사용한 Next.js</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md" rel=''>React CRA</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md" rel=''>컴파일러를 사용한 Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_solid_start.md" rel=''>Solid Start</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_angular_21.md" rel=''>Angular</a></li>  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_express.md" rel=''>백엔드</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_hono.md" rel=''>Hono</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_elysia.md" rel=''>Elysia</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 벤치마크</summary>
<table>
  <tr>
    <th width="50%">가벼운 번들</th>
    <th width="50%">성능 및 벤치마크</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/how_works_intlayer.md#애플리케이션-빌드-최적화">빌드 최적화</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md">모든 벤치마크</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 블로그</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/what_is_internationalization.md" rel=''>i18n이란 무엇인가요?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md" rel=''>i18n 및 SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-i18next.md" rel=''>Intlayer 및 i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_react-i18next.md" rel=''>Intlayer 및 react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-intl.md" rel=''>Intlayer 및 next-intl</a></li>
</ul>
</details>

## Intlayer Studio

콘텐츠와 기능 플래그를 한곳에서 관리하세요. 제품 설명을 자동으로 번역한 뒤 두 가지 제목을 테스트해 언어별로 어느 쪽이 더 많은 전환을 유도하는지 확인할 수 있습니다.

[Intlayer Studio](https://studio.intlayer.org) · [다국어 콘텐츠 관리 시스템](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

![Studio Preview](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### 셀프 호스팅

Studio를 사용해 보려면 Docker 컨테이너 하나로 시작하세요. 각 서비스를 따로 실행하려면 Docker Compose를 사용하세요. 설정 마법사를 시작하고 Docker 옵션을 선택하세요.

```bash
npx intlayer init infra
```

설정 마법사에 도메인을 입력하세요. 예를 들어 `example.com`을 입력하면 마법사가 Studio 주소로 `studio.example.com`을 제안합니다.

[설치 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

## 🌐 다른 언어로 된 Readme

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 커뮤니티

Intlayer는 커뮤니티와 함께, 커뮤니티를 위해 만들어졌으며 여러분의 피드백을 환영합니다!

- 제안이 있으신가요? [이슈 열기](https://github.com/aymericzip/intlayer/issues)
- 버그나 개선 사항을 발견하셨나요? [PR 제출](https://github.com/aymericzip/intlayer/pulls)
- 도움이 필요하거나 연결하고 싶으신가요? [Discord 참여하기](https://discord.gg/7uxamYVeCk)

다음 채널에서도 팔로우하실 수 있습니다:

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### 기여하기

프로젝트 기여에 대한 자세한 가이드는 [`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md) 파일을 참조하세요. 개발 프로세스, 커밋 메시지 컨벤션, 릴리스 절차에 대한 필수 정보가 들어 있습니다. 여러분의 기여는 매우 소중하며, 프로젝트 개선을 위한 노력을 높이 평가합니다!

[GitHub](https://github.com/aymericzip/intlayer), [GitLab](https://gitlab.com/ay.pineau/intlayer) 또는 [Bitbucket](https://bitbucket.org/intlayer/intlayer/)에서 기여해 보세요.

### 지원해 주셔서 감사합니다

Intlayer가 마음에 드신다면 GitHub에서 ⭐을 주세요. 다른 사람들이 프로젝트를 발견하는 데 도움이 됩니다! [왜 GitHub 스타가 중요한지 확인해 보세요](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-).

[![Star History Chart](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)
