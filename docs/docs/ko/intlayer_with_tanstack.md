---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - 앱을 번역하는 완전 가이드"
description: "TanStack Start에 Intlayer 설정: 라우트의 로케일 파라미터, SSR 안전한 번역 콘텐츠, 현지화된 head 메타데이터, hreflang과 사이트맵."
keywords:
  - 국제화
  - 문서
  - Intlayer
  - TanStack Start
  - React
  - i18n
  - TypeScript
  - 로케일 라우팅
  - Sitemap
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "알 수 없는 접두사와 경로에 실제 404 상태로 응답. `contentDir`과 `compiler.output` 대신 콘텐츠 규칙 사용"
  - version: 9.12.0
    date: 2026-12-12
    changes: "메타데이터를 `await getIntlayer`로 읽기 (지원 중단된 `getIntlayerAsync` 대체). 현지화된 링크와 내비게이션에 `localize` 사용"
  - version: 9.8.2
    date: 2026-11-17
    changes: "LocalizedLink에서 상대 경로와 params 리듀서를 유지하고, 언어 전환기에서 보조 키 클릭을 무시"
  - version: 9.4.0
    date: 2026-08-25
    changes: "라우트 head 함수에서 메타데이터 사전의 정적·동적·캐시된 동적 해석 비교"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API 사용법을 직접 속성 액세스로 업데이트"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init 명령어 추가"
  - version: 7.4.0
    date: 2025-12-11
    changes: "validatePrefix를 도입하고 14단계: 현지화된 경로로 404 페이지 처리하기 추가."
  - version: 7.3.9
    date: 2025-12-05
    changes: "13단계: 서버 액션에서 로케일 가져오기(선택 사항) 추가."
  - version: 7.2.3
    date: 2025-11-18
    changes: "13단계: Nitro 적응 추가."
  - version: 7.1.0
    date: 2025-11-17
    changes: "getPrefix 함수를 추가하여 기본 접두사 수정, useLocalizedNavigate, LocaleSwitcher 및 LocalizedLink 사용."
  - version: 6.5.2
    date: 2025-10-03
    changes: "문서 업데이트"
  - version: 5.8.1
    date: 2025-09-09
    changes: "TanStack Start용으로 추가됨"
author: aymericzip
---

# Intlayer를 사용하여 TanStack Start 웹사이트 번역하기

## 목차

<TOC/>

TanStack Start 앱에 Intlayer를 추가합니다. 언어별 URL(`/about`, `/fr/about`), 번역된 페이지와 메타데이터, 언어 전환기, 현지화된 sitemap을 갖추게 됩니다. 콘텐츠는 TypeScript로 타입이 지정됩니다.

## 왜 다른 대안 대신 Intlayer인가요?

Intlayer가 `react-i18next`, `use-intl`, `paraglide`와 다른 점:

<AccordionGroup>
<Accordion header="전체 TanStack Start 지원">

Intlayer는 TanStack Start에 완전히 최적화되어 **다국어 라우팅**, **쿠키 관리**, **사이트맵 생성**, **동적 콘텐츠 로딩** 및 국제화(i18n) 노력을 확장하는 데 필요한 모든 기능을 제공합니다.

</Accordion>
<Accordion header="번들 크기">

페이지는 JSON 파일 전체가 아니라 컴포넌트가 사용하는 콘텐츠만 로드합니다. 그만큼 번들과 페이지 크기가 줄어듭니다.

</Accordion>
<Accordion header="유지관리성">

애플리케이션 콘텐츠의 범위를 지정하면 대규모 애플리케이션의 **유지 관리가 용이해집니다**. 전체 콘텐츠 코드베이스를 검토해야 하는 인지적 부담 없이 단일 기능 폴더를 복제하거나 삭제할 수 있습니다. 또한 Intlayer는 **완전한 TypeScript 타입 지원**을 제공하여 콘텐츠의 정확성을 보장합니다.

</Accordion>
<Accordion header="AI 에이전트">

콘텐츠를 같은 위치에 배치하면 LLM(대형 언어 모델)에 **필요한 컨텍스트가 줄어듭니다**. Intlayer에는 누락된 번역을 테스트하기 위한 **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)** 및 **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**가 포함되어 있어, AI 에이전트를 위한 개발자 경험(DX)을 더욱 원활하게 만듭니다.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)

</Accordion>
<Accordion header="자동화">

`intlayer fill`은 원하는 LLM으로 누락된 콘텐츠를 번역하며 CI/CD에서도 작동합니다. 비용은 AI 제공업체에만 지불합니다. 컴파일러는 컴포넌트의 텍스트를 추출하고, Intlayer Studio는 백그라운드에서 번역합니다:

- [웹 플랫폼](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
<Accordion header="성능">

대규모 JSON 파일을 구성 요소에 연결하면 성능 및 반응성 문제가 발생할 수 있습니다. Intlayer는 빌드 시 콘텐츠 로딩을 최적화합니다.

</Accordion>
<Accordion header="비개발자와의 협업 및 확장 (Scaling with non-dev)">

Intlayer는 단순한 i18n 솔루션 그 이상으로 관리에 도움이 되는 **자체 호스팅 [비주얼 편집기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)** 및 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)**를 제공합니다. 다국어 콘텐츠를 **실시간**으로 제공하여 번역가, 카피라이터, 기타 팀원과 원활하게 협업할 수 있습니다. 콘텐츠는 로컬 및/또는 원격으로 저장될 수 있습니다.

- [비주얼 편집기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![TanStack Start(React)의 라이브러리 크기(gzip): react-intlayer 4.8 KiB, lingui 3.7, use-intl 13.0, react-i18next 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

TanStack Start에서 측정했습니다([벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)). 기능별 비교는 [Intlayer를 선택하는 이유](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)를 참고하세요.

## TanStack Start 애플리케이션에서 Intlayer를 설정하기 위한 단계별 가이드

<Tabs defaultTab="video">
  <Tab label="비디오" value="video">

<iframe title="TanStack Start를 위한 최고의 i18n 솔루션? Intlayer를 만나보세요" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="코드" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="데모 CodeSandbox - Intlayer를 사용하여 애플리케이션을 국제화하는 방법"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="데모" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="데모 - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub에서 [애플리케이션 템플릿](https://github.com/aymericzip/intlayer-tanstack-start-template)을 참조하세요.

기존 TanStack Start 앱에서 시작하거나, [TanStack Start 빠른 시작](https://tanstack.com/start/latest/docs/framework/react/quick-start)으로 새 앱을 만드세요.

<Steps>
<Step number={1} title="`intlayer init`으로 빠르게 설정하기">

프로젝트 루트에서 `init` 명령을 실행합니다:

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

프레임워크와 패키지 매니저를 감지한 뒤 다음 작업을 수행합니다:

- 스택에 맞는 Intlayer 패키지를 설치합니다
- `intlayer.config.ts` 설정 파일을 생성합니다
- Intlayer 타입을 `tsconfig.json`에, `.intlayer`를 `.gitignore`에 추가합니다
- `vite.config.ts`에 `intlayer()` 플러그인을 추가하고, TanStack Router가 `.content` 파일을 라우트로 인식하지 않도록 합니다
- 루트 문서를 `IntlayerProvider`로 감쌉니다. 로케일이 URL에 포함되는 경우 라우트를 `{-$locale}` 아래로 옮깁니다
- 프로젝트에서 ESLint, oxlint 또는 Prettier를 사용한다면 Intlayer lint 및 Prettier 플러그인을 등록합니다

`--interactive`를 사용하면 로케일이 URL에 어떻게 표시될지와 콘텐츠를 어떻게 선언할지도 묻고, 이어서 선택 도구를 추가할 수 있습니다: AI 번역, GitHub Actions 워크플로, 에이전트 skills, MCP 서버, VS Code 확장 프로그램, Studio.

> AI 에이전트와 CI 작업은 프롬프트에 응답할 수 없습니다. `--interactive` 없이 `npx intlayer init`을 실행하세요.

이미 설정된 항목은 건너뛰므로 다시 실행해도 안전합니다. 모든 옵션과 하위 명령은 [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)를 참고하세요.

- [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)

`init`을 실행했다면 2~4단계는 이미 완료되었습니다. 생성된 파일을 검토하고 `intlayer.config.ts`에 로케일을 추가한 뒤 5단계로 진행하세요.

</Step>
<Step number={2} title="Intlayer 패키지 설치">

패키지 매니저로 패키지를 설치합니다:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  구성 관리, 번역, [콘텐츠 선언](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md), 트랜스파일 및 [CLI 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)를 위한 국제화 도구를 제공하는 핵심 패키지입니다.

- **react-intlayer**
  Intlayer를 React 애플리케이션과 통합하는 패키지입니다. React 국제화를 위한 컨텍스트 제공자와 훅을 제공합니다.

- **vite-intlayer**
  Intlayer를 [Vite 번들러](https://vite.dev/guide/why.html#why-bundle-for-production)와 통합하기 위한 Vite 플러그인과 사용자의 기본 로케일 감지, 쿠키 관리 및 URL 리디렉션 처리를 위한 미들웨어를 포함합니다.

</Step>
<Step number={3} title="프로젝트 구성">

### 아키텍처

이 아키텍처에서는 모든 지역화된 라우트가 `{-$locale}` 라우트 세그먼트 아래에 중첩됩니다. 이 접근 방식은 각 언어에 고유한 전용 URL을 보장하며 자동 로케일 접두사 지정, 유효성 검사 및 SEO 최적화를 가능하게 합니다.

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 설정

앱에서 사용할 언어를 선언하세요:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> 이 구성 파일을 통해 지역화된 URL, 미들웨어 리디렉션, 쿠키 이름, 콘텐츠 선언의 위치 및 확장자 설정, 콘솔에서 Intlayer 로그 비활성화 등을 수행할 수 있습니다. 사용 가능한 매개변수의 전체 목록은 [구성 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)를 참조하세요.

- [구성 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

</Step>
<Step number={4} title="Vite 구성에 Intlayer 통합">

`intlayer()` 플러그인을 추가하세요:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> `intlayer()` Vite 플러그인은 Intlayer를 Vite와 통합하는 데 사용됩니다. 콘텐츠 선언 파일의 빌드를 보장하고 개발 모드에서 이를 감시합니다. Vite 애플리케이션 내에서 Intlayer 환경 변수를 정의합니다. 또한 성능 최적화를 위한 별칭을 제공합니다.

</Step>
<Step number={5} title="루트 레이아웃 생성">

`useParams`로 URL의 로케일을 읽어 `<html>`의 `lang`과 `dir`을 설정하고 `IntlayerProvider`에 전달합니다:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="로케일 레이아웃 생성">

로케일 접두사를 처리하고 유효성 검사를 수행하는 레이아웃을 생성합니다.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // 선언된 로케일이 아님(`/xx`, `/concept`): 리디렉션 없이 그 자리에서 404로 응답
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> 여기서 `{-$locale}`은 현재 로케일로 대체되는 동적 라우트 매개변수입니다. 이 표기법은 슬롯을 선택 사항으로 만들어 `'prefix-no-default'` 등의 라우팅 모드와 함께 작동할 수 있게 합니다.

> 동일한 라우트에서 여러 동적 세그먼트를 사용하는 경우(예: `/{-$locale}/other-path/$anotherDynamicPath/...`) 이 슬롯이 문제를 일으킬 수 있습니다.
> `'prefix-all'` 모드의 경우 슬롯을 `$locale`로 바꾸는 것이 좋습니다.
> `'no-prefix'` 또는 `'search-params'` 모드의 경우 슬롯을 완전히 제거할 수 있습니다.

</Step>
<Step number={7} title="콘텐츠 선언">

번역을 저장하기 위해 콘텐츠 선언을 생성하고 관리합니다:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> 콘텐츠 선언은 애플리케이션 어디에서나 정의할 수 있습니다: 프로젝트의 모든 `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` 파일을 읽습니다. 검색 위치를 제한하려면 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 사용하세요.

> 자세한 내용은 [콘텐츠 선언 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)를 참조하세요.

- [콘텐츠 선언 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)

</Step>
<Step number={8} title="로케일 인식 컴포넌트 및 훅 생성">

세 가지 방법 중 하나를 선택하세요: 작은 컴포넌트(가장 가벼움), `localize()`(라우터의 타입 유지), 플러그인의 `navigation` 옵션(import 변경 불필요, 기존 앱에 적합).

<Tabs group="localized-link">
  <Tab label="컴포넌트" value="component">

`{-$locale}` 세그먼트를 추가하고 `locale` 파라미터를 설정하는 컴포넌트입니다:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

코드에서도 같은 방식으로 목적지를 현지화합니다. 아래 훅을 사용하면 `navigate({ to: "/about" })` 로 `/fr/about`에 이동합니다:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

TanStack Router의 `Link`와 `navigate`를 `localize`로 감싸 현재 로케일로 이동하도록 합니다:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize`는 TanStack의 타입을 유지하며, `prefix` 덕분에 `to`는 `{-$locale}` 세그먼트가 있든 없든 라우트를 받습니다. `to="/about"`과 `to="/{-$locale}/about"`이 모두 자동 완성되고, 존재하지 않는 라우트는 타입 오류가 됩니다. Intlayer가 접두사를 추가하고 `locale` 파라미터를 설정하므로, 프랑스어에서는 `/fr/about`, 기본 로케일에서는 `/about`이 됩니다.

- 다른 로케일로 연결하려면 `locale`을 전달하세요. `<LocalizedLink to="/about" locale="es" />`는 `/es/about`으로 연결되고, `navigate({ to: "/about", locale: "es" })`는 그곳으로 이동합니다.
- 언어 전환기의 `to={pathWithoutLocale}`처럼 런타임에 계산된 경로도 허용되며 현지화됩니다.
- `prefix`는 라우트에서 로케일을 담는 세그먼트입니다. 필수 세그먼트(`prefix-all` 모드)에는 `"$locale"`을 지정하세요. `no-prefix`와 `search-params` 모드에서는 무시됩니다. 경로는 그대로이며 `search-params`는 `?locale=`를 추가합니다.
- `prefix`를 사용하면 `params`와 `search`는 목적지 기준으로 검사되지 않습니다. TanStack의 검사를 유지하려면 `prefix` 없이 `localize(Link)`를 사용하고 라우트 패턴 `to="/{-$locale}/about"`을 작성하세요.
- 상대 경로 목적지(`.`, `..`), 다른 사이트, 파일은 그대로 유지됩니다.

> `localize`는 모든 라우터 컴포넌트와 훅(React Router의 `Link`와 `NavLink`, Next.js의 `Link`와 `useRouter` 등)에서 동작하며, Intlayer의 모든 프레임워크 패키지에 포함되어 있습니다. 다른 방식으로 현지화하려면 mapper를 전달하세요: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="플러그인" value="plugin">

`navigation` 옵션은 빌드 시 여러분의 코드에서만 `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`)를 현지화합니다. import는 그대로이며 `<Link to="/{-$locale}/about">` 로 `/fr/about`에 이동합니다.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix`는 라우트에서 로케일을 담는 세그먼트입니다. 이 가이드에서는 `{-$locale}`, 필수 세그먼트(`prefix-all` 모드)에서는 `$locale`입니다. 시작 시 라우트가 이 세그먼트나 `routing.mode`와 맞지 않으면 Intlayer가 경고합니다.

플러그인을 사용하면 링크는 현재 로케일을 따릅니다. 언어 전환기처럼 다른 언어로 연결하는 링크에는 `localize()`와 그 `locale` prop을 사용하세요(이전 탭).

  </Tab>
</Tabs>

#### 어떤 방식을 선택해야 할까요?

|               | 컴포넌트                    | `localize()`                                                     | 플러그인                      |
| ------------- | --------------------------- | ---------------------------------------------------------------- | ----------------------------- |
| 무게          | 가장 가벼움                 | 약간의 runtime 오버헤드, 조금 더 큰 번들                         | 가벼운 runtime, build 시 연결 |
| 타입 안전성   | 작성한 타입만큼 엄격        | 라우트는 검사, `prefix` 사용 시 `params`와 `search`는 검사 안 됨 | 모든 `to`에 `{-$locale}` 필수 |
| 커스터마이징  | 완전, 코드를 직접 소유      | mapper로 가능                                                    | preset 옵션만                 |
| 변경할 import | 모든 `Link`와 `useNavigate` | 모든 `Link`와 `useNavigate`                                      | 없음                          |
| 적합한 경우   | 완전한 제어                 | TanStack 타입을 유지한 깔끔한 코드                               | 기존 코드베이스 마이그레이션  |

</Step>
<Step number={9} title="페이지에서 Intlayer 활용하기">

> 컴포넌트 안에서는 기본적으로 **`useIntlayer`** 를 사용하세요. 컴파일러가 렌더링되는 로케일로 해석해 주므로 이것이 권장 방식입니다. `getIntlayer` 는 React 트리 바깥(라우트 `head`, 로더, 서버 함수)에서만 사용하세요.

애플리케이션 전반에서 콘텐츠 사전에 액세스합니다:

#### 로컬라이즈된 홈페이지

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> 콘텐츠를 `alt`, `title`, `href`, `aria-label` 등의 `string` 속성에서 사용하려면 함수의 값을 다음과 같이 사용할 수 있습니다:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> `useIntlayer` hook에 대해 자세히 알아보려면 [문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useIntlayer.md)를 참조하세요.

- [useIntlayer 훅 문서 | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="로케일 전환 컴포넌트 만들기">

사용자가 언어를 변경할 수 있는 컴포넌트를 만듭니다:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* 로케일 - 예: FR */}
              {localeEl}
            </span>
            <span>
              {/* 현재 로케일의 언어 - 예: 현재 로케일이 Locales.SPANISH인 경우 Francés */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* 해당 언어의 로케일 - 예: Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* 영어의 언어 - 예: French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> `useLocale` hook에 대해 자세히 알아보려면 [문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)를 참조하세요.

- [useLocale 훅 문서 | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="HTML 속성 관리">

5단계처럼 루트 컴포넌트가 URL에서 로케일을 읽어 서버와 클라이언트 모두에서 `<html>`의 `lang`과 `dir`을 설정합니다:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="미들웨어 추가">

v9부터 `intlayer()` 플러그인에는 프록시가 포함되어 있습니다. 로케일이 없는 URL에서 로케일 쿠키, 그다음 브라우저 언어를 읽어 알맞은 언어로 리디렉션합니다. API 라우트를 제외하려면 `ignore`를 사용하세요. 프록시는 URL에서 로케일을 읽고 로케일 cookie를 설정합니다. 로케일이 감지되지 않으면 기본 로케일로 리디렉션합니다.

> `intlayerProxy`를 프로덕션에서 사용하려면 `vite-intlayer` 패키지를 `devDependencies`에서 `dependencies`로 변경해야 합니다.

> 끄려면 `intlayer.config.ts`에서 `routing.enableProxy`를 `false`로 설정하세요. `intlayerProxy()`를 별도로 등록하는 것은 선택 사항입니다. 하위 호환성과 플러그인 순서를 제어해야 하는 구성을 위해 유지됩니다.

- [v9 릴리스 노트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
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

</Step>
<Step number={13} title="메타데이터 국제화">

<Tabs>

<Tab label="정적 해석" value="static">

`getIntlayer`는 **병합된** 사전에 대해 동기적으로 해석되며, 이는 선언된 모든 로케일을 포함합니다. `head`는 동기로 유지되며 아무것도 대기하지 않지만, 전체 다국어 사전이 브라우저로 전송되는 라우트 청크로 끌어옵니다.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // 이 라우트의 경로

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // 정준 링크: 현재 로컬라이즈된 페이지를 가리킵니다
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Google에 모든 로컬라이즈된 버전을 알립니다
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: 일치하지 않는 언어를 사용하는 사용자를 위해
        // 기본 폴백 로케일 정의 (보통 주요 언어)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

작은 메타데이터 사전, 몇 가지 로케일 또는 프로토타이핑 중에 가장 적합합니다.

</Tab>

<Tab label="동적 해석" value="dynamic">

`await`와 함께 사용하면 `getIntlayer`(**v9.11**부터 사용 가능)는 `importMode`가 `dynamic` 또는 `fetch`인 사전에 대해 병합된 사전 대신 로케일별 청크를 로드합니다. 따라서 페이지는 렌더링하는 로케일만 전송합니다.

라우트 `loader`에서 사전을 해석하고 `head`의 `loaderData`에서 다시 읽습니다. 일치하는 라우트의 로더는 병렬로 실행되고, `staleTime: Infinity`는 TanStack Router에 결과가 절대 만료되지 않음을 알려주므로 로케일별 청크가 한 번 해석되고 이후 라우터 캐시에서 제공되어 `head`를 동기로 유지합니다.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // 다른 일치하는 라우트와 병렬로 해석되며, head 중요 경로 밖에서
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // 주어진 로케일에 대해 사전이 변경되지 않음: 청크를 한 번 해석
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // 이 라우트의 경로

    return {
      links: [
        // 정준 링크: 현재 로컬라이즈된 페이지를 가리킵니다
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Google에 모든 로컬라이즈된 버전을 알립니다
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: 일치하지 않는 언어를 사용하는 사용자를 위해
        // 기본 폴백 로케일 정의 (보통 주요 언어)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head`는 로더가 정착되기 전에 호출될 수 있으므로 `loaderData`는 `undefined`일 수 있도록 입력됩니다. 선택적 체이닝을 유지하거나 폴백 제목을 반환하세요.

로케일별 청크를 유지하면서 head 중요 경로에서 비용을 지불하지 않습니다. 대가는 개발자 경험입니다: 콘텐츠는 `loaderData`를 통해 로더에서 `head`로 명시적으로 스레드화되어야 합니다.

> 왜 `head`에서 바로 `await getIntlayer`를 하지 않을까요? `head`는 라우트가 매칭될 때마다 다시 실행되어 추가 요청이 발생하고, 문서 렌더링의 크리티컬 패스에서 청크를 로드하므로 **LCP**가 저하됩니다.

</Tab>

</Tabs>

#### 어떤 해결 방법을 선택해야 할까요?

|                        | 정적 해석 (Static resolution) | 동적 해석 (Dynamic resolution)             |
| ---------------------- | ----------------------------- | ------------------------------------------ |
| API                    | `getIntlayer`                 | `loader` 내의 `await getIntlayer` (v9.11+) |
| `head` 시그니처        | 동기식 (synchronous)          | 동기식, `loaderData` 읽기                  |
| 번들에 포함되는 로케일 | 선언된 모든 로케일            | 요청된 로케일만 포함                       |
| 클라이언트 네비게이션  | 추가 해석 없음                | 라우터 캐시에서 제공                       |
| 개발자 경험 (DX)       | 가장 간단함                   | `loaderData`를 통한 콘텐츠 전달 필요       |

</Step>
<Step number={14} title="서버 액션에서 로케일 검색">

서버 함수와 API 엔드포인트에서는 `intlayer`의 `getLocale`로 요청의 로케일을 읽습니다.

TanStack Start의 서버 함수를 사용한 예시입니다:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // 요청에서 쿠키 가져오기 (기본값: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // 요청에서 헤더 가져오기 (기본값: 'x-intlayer-locale')
    // Accept-Language 협상을 사용한 폴백
    getHeader: (name) => getRequestHeader(name),
  });

  // getIntlayer()를 사용하여 일부 컨텐츠 검색
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="찾을 수 없는 페이지 관리(선택 사항)" isOptional={true}>

사용자가 존재하지 않는 페이지를 방문할 때 맞춤형 찾을 수 없음 페이지를 표시할 수 있으며, 로케일 접두사가 찾을 수 없음 페이지가 트리거되는 방식에 영향을 줄 수 있습니다.

#### 로케일 접두사를 사용한 TanStack Router의 404 처리 이해

현지화된 라우트에는 세 가지가 필요합니다:

1. **전용 404 경로**: 404 UI를 표시하기 위한 특정 경로
2. **경로 수준 유효성 검사**: 로케일 접두사의 유효성을 검사하고 알 수 없는 접두사에는 404로 응답
3. **Catch-all 경로**: 로케일 세그먼트 내에서 일치하지 않는 모든 경로를 캡처

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// 이것은 전용 /[locale]/404 경로를 생성합니다.
// 직접 경로로 사용되거나 다른 파일에서 컴포넌트로 임포트되어 사용됩니다.
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// `route.tsx`에서 `notFoundComponent`로 사용할 수 있도록 별도로 내보냅니다.
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad는 경로가 렌더링되기 전에 실행됩니다(서버 및 클라이언트 모두에서).
  // 로케일 접두사의 유효성을 검사하기에 이상적인 장소입니다.
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // 선언된 로케일이 아님(`/xx`, `/concept`): 리디렉션 없이 그 자리에서 404로 응답
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // 자식 경로가 존재하지 않을 때 notFoundComponent가 호출됩니다.
  // 예: /en/존재하지-않는-페이지는 /en 레이아웃 내에서 이를 트리거합니다.
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// $ (splat/catch-all) 경로는 다른 경로와 일치하지 않는 모든 경로와 일치합니다.
// 예: /en/어떤/깊게/중첩된/유효하지-않은/경로
// 이를 통해 로케일 내의 모든 일치하지 않는 경로가 404 페이지를 표시하도록 보장합니다.
// 이것이 없으면 일치하지 않는 깊은 경로는 빈 페이지나 오류를 표시할 수 있습니다.
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()`는 레이아웃의 `notFoundComponent`를 렌더링하고 404 상태를 보냅니다.
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="컴포넌트에서 콘텐츠 추출(선택 사항)" isOptional={true}> isOptional={true}>

기존 코드베이스가 있는 경우 수천 개의 파일을 변환하는 데 시간이 많이 걸릴 수 있습니다.

`intlayer extract`가 컴포넌트에서 텍스트를 추출해 각 컴포넌트 옆에 `.content` 파일을 작성합니다. 컴파일러는 빌드할 때마다 같은 작업을 합니다.

- [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [추출기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

옵션은 `intlayer.config.ts`의 `compiler` 섹션에 있습니다:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 나머지 설정
  compiler: {
    /**
     * 컴파일러를 활성화할지 여부입니다.
     */
    enabled: true,

    /**
     * 변환한 컴포넌트를 저장할지 여부입니다.
     *
     * - `true`: 컴파일러가 디스크의 컴포넌트 파일을 다시 작성합니다. 변환이 영구적이므로 다음 실행에서는 건너뜁니다. 앱을 변환한 뒤 컴파일러를 제거할 수 있습니다.
     *
     * - `false`: 빌드 결과물에만 `useIntlayer()` 호출을 주입하고 원본 코드는 그대로 둡니다. 변환은 메모리에서만 이루어집니다.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="추출 명령">

컴포넌트를 변환하고 콘텐츠를 추출하기 위해 추출기를 실행합니다

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value="Babel 컴파일러">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

`vite.config.ts`를 업데이트하여 `intlayerCompiler` 플러그인을 포함합니다.

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

애플리케이션을 빌드하여 컴포넌트를 변환하고 콘텐츠를 추출합니다.

```bash packageManager="npm"
npm run build # 또는 npm run dev
```

```bash packageManager="pnpm"
pnpm run build # 또는 pnpm run dev
```

```bash packageManager="yarn"
yarn build # 또는 yarn dev
```

```bash packageManager="bun"
bun run build # 또는 bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="사이트맵 생성(선택 사항)" isOptional={true}>

Intlayer는 애플리케이션의 사이트맵을 쉽게 만들 수 있는 내장 사이트맵 생성기를 제공합니다. 로컬라이즈된 경로를 처리하고 검색 엔진에 필요한 메타데이터를 추가합니다.

> Intlayer에서 생성한 사이트맵은 `xhtml:link` 네임스페이스(Hreflang XML 확장)를 지원합니다. 원시 URL만 나열하는 기본 사이트맵 생성기와 달리, Intlayer는 페이지의 모든 언어 버전(예: `/about`, `/fr/about`, `/es/about`) 간에 필요한 양항향 링크를 자동으로 생성합니다. 이를 통해 검색 엔진이 올바른 언어 버전을 올바른 사용자에게 색인화하고 제공할 수 있도록 보장합니다.

이를 사용하려면 먼저 로컬라이즈된 경로의 프리렌더링을 활성화하고 기본 TanStack Start 사이트맵 생성을 비활성화하도록 `vite.config.ts`를 구성해야 합니다.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... 기타 임포트

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... 기타 플러그인
    tanstackStart({
      // ... 기타 구성
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

그런 다음, `generateSitemap` 함수를 사용하는 `src/routes/sitemap[.]xml.ts` 경로를 생성합니다.

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="TypeScript 구성(선택 사항)" isOptional={true}>

Intlayer는 모듈 확장을 사용하여 TypeScript의 이점을 얻고 코드베이스를 더욱 견고하게 만듭니다. 생성된 타입을 포함하면 콘텐츠에 자동 완성과 타입 오류가 적용됩니다.

`intlayer init`이 대신 처리해 줍니다:

```json5 fileName="tsconfig.json"
{
  // ... 기존 구성
  include: [
    // ... 기존 포함 항목
    ".intlayer/**/*.ts", // 자동 생성된 유형 포함
  ],
}
```

</Step>

</Steps>

### Git 구성

`.intlayer` 폴더는 콘텐츠 파일에서 생성되므로 Git에서 제외하세요.

`intlayer init`이 대신 처리해 줍니다:

```plaintext fileName=".gitignore"
# Intlayer에서 생성된 파일 무시
.intlayer
```

## VS Code 확장 프로그램

Intlayer로 개발 경험을 개선하기 위해 공식 **Intlayer VS Code 확장 프로그램**을 설치할 수 있습니다.

- [VS Code Marketplace에서 설치](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Home.tsx의 useIntlayer에서 F12를 누르면 콘텐츠 파일 home.content.ts가 열림](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

이 확장 프로그램은 다음을 제공합니다:

- **자동완성** - 번역 키에 대한 자동완성
- **실시간 오류 감지** - 누락된 번역에 대한 오류 감지
- **인라인 미리보기** - 번역된 콘텐츠의 인라인 미리보기
- **빠른 작업** - 번역을 쉽게 생성하고 업데이트할 수 있는 빠른 작업

확장 프로그램 사용 방법에 대한 자세한 내용은 [Intlayer VS Code 확장 프로그램 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)를 참조하세요.

- [Intlayer VS Code 확장 프로그램 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

## 더 나아가기

번역가는 실행 중인 앱에서 바로, 또는 코드 밖의 Intlayer Studio에서 텍스트를 수정할 수 있습니다:

![비주얼 에디터: 앱에서 선택한 텍스트와 사이드 패널에 표시된 영어, 프랑스어, 스페인어 값](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

## 문서 참고

- [Intlayer 문서](https://intlayer.org)
- [Tanstack Start 문서](https://tanstack.com/start)
- [useIntlayer 훅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useIntlayer.md)
- [useLocale 훅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)
- [콘텐츠 선언](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)
- [설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

## 자주 묻는 질문

<FAQ>

<Question title="TanStack Start 앱을 국제화하는 데 사용할 수 있는 다양한 솔루션은 무엇인가요?">

TanStack Start는 자체 i18n 레이어를 제공하지 않으므로 라이브러리를 선택해야 합니다:

- **`i18next` / `react-i18next`** 및 **`react-intl`**: 프레임워크에 구애받지 않는 메시지 카탈로그로, 라우터에 수동으로 연결해야 합니다.
- **`Lingui`**: 컴파일 단계를 거치는 ICU 메시지 포맷 기반입니다.
- **`Paraglide`**: 메시지 계층에만 초점을 맞춘 컴파일된 메시지 라이브러리입니다.
- **`Intlayer`**: 컴포넌트 옆에 두거나 [중앙에서 관리](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)하는 콘텐츠를 빌드 시 컴파일하며, 타입이 지정된 키, 현지화 라우팅, sitemap, AI 번역, 비주얼 에디터, Intlayer Studio를 제공합니다.

TanStack Start에서의 차이는 라우팅과 서버 렌더링입니다. Intlayer는 파일 기반 라우터, `head`, 프리렌더링에 연결됩니다. [Intlayer를 선택하는 이유](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)와 [TanStack Start i18n 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)를 참고하세요. 프로바이더, 로케일 감지기, 사이트맵을 직접 조립할 필요가 없습니다.

- [왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)
- [TanStack Start i18n 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)

</Question>
<Question title="i18n이 TanStack Start 번들 크기에 얼마나 영향을 미치나요?">

페이지는 표시하지 않는 텍스트를 내려받지 않습니다. 컴파일러가 `useIntlayer` 호출을 컴포넌트가 쓰는 항목으로 바꾸고, [동적 딕셔너리](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)가 언어별로 나눕니다. TanStack Start에서 라이브러리 크기는 gzip 기준 4.8 KB이며, `use-intl`은 13.0 KB, `react-i18next`는 20.0 KB입니다([TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)). 이는 namespace 기반 구성보다 훨씬 작습니다. 서버에서 렌더링된 마크업은 서버에서 콘텐츠를 해석하며, 사용하지 않는 키와 언어는 제거됩니다. [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)와 [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)를 참고하세요.

- [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)
- [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)
- [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)

</Question>
<Question title="컴포넌트를 다시 작성하지 않고 react-i18next나 react-intl에서 마이그레이션할 수 있나요?">

네. [compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n`, `Lingui`와 동일한 API를 제공하면서 Intlayer 사전을 읽습니다. 컴포넌트는 그대로 둡니다. `useIntlayer`로 점진적으로 전환하려면 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration.md)를 따르세요. import만 바뀝니다.

- [react-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)
- [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)
- [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>
<Question title="기존 JSON 번역 파일을 유지할 수 있나요?">

네. [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)에 JSON이나 gettext PO 파일을 지정하면 Intlayer가 그 자리에서 읽고 씁니다. v9에서는 [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md) 및 [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md) 플러그인을 사용하세요. `.content` 파일도 [언어별로](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md) 나눌 수 있습니다. sync JSON 플러그인을 사용하면 `/messages/{locale}/{namespace}.json` 파일이 양방향으로 원본(source of truth)으로 유지됩니다.

- [sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)
- [sync PO 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)
- [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

</Question>
<Question title="콘텐츠를 키 단위로 하나씩 옮겨야 하나요?">

아니요. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)가 컴포넌트에서 텍스트를 추출해 각 컴포넌트 옆에 `.content` 파일을 작성합니다. 문자열을 카탈로그에 하나씩 복사하는 대신 diff를 검토합니다. 이 가이드의 16단계에서 설명합니다.

[컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)는 빌드할 때마다 같은 작업을 합니다. 변경할 때마다 JSX, TSX, Vue, Svelte 소스를 스캔해 딕셔너리를 생성하고 hot module replacement로 동기화하므로 직접 관리할 키가 없습니다.

- [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

둘 다 정적 분석에 의존하므로 API 오류 코드나 CMS 필드처럼 런타임에만 존재하는 텍스트는 따로 선언해야 합니다. 큰 코드베이스에서는 화면에 보이는 텍스트와 `className="active"` 같은 로직을 구분하기 위해 컴파일러에 몇 가지 주석도 필요합니다. [extract 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)를 쓰면 결과를 직접 검토할 수 있습니다.

- [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

</Question>
<Question title="사용 가능한 에디터 및 AI 에이전트 도구는 무엇이 있나요?">

5가지 도구가 모두 선택 사항으로 제공됩니다:

- **[VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)**: `useIntlayer` 키에서 이를 선언한 콘텐츠 파일로 바로 이동하고, 컴포넌트에서 콘텐츠를 추출하며, 명령 팔레트나 전용 Intlayer 탭에서 build, fill, test, push, pull을 실행할 수 있습니다.
- **[LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**: LSP를 지원하는 모든 에디터에서 정의로 이동, 모든 참조 찾기, 번역 값 마우스 오버 미리보기, 키 및 필드 자동 완성, 선언되지 않은 키에 대한 경고 등 동일한 기능을 제공합니다. 또한 `i18next`, `react-i18next`, `next-intl`, `use-intl` 호출도 해석하므로 마이그레이션 시 유용합니다.
- **[MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code, ChatGPT에 Intlayer 문서와 CLI를 노출하여 AI 어시스턴트가 최신 문서를 기반으로 정확히 답변하고 `intlayer fill` 등의 명령을 직접 실행할 수 있게 합니다.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**: `intlayer-config`, `intlayer-cli`, `intlayer-content` 및 각 프레임워크 전용 스킬을 통해 AI 에이전트에게 라우팅 설정과 콘텐츠 노드 타입을 학습시킵니다.
- **[ESLint 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)**: `no-raw-text` 규칙으로 하드코딩된 문자열을 표시하고, 정적 사전 키 및 사용되지 않는 콘텐츠에 대한 추가 규칙을 제공합니다.

</Question>
<Question title="Intlayer는 TanStack Start에서 서버 사이드 렌더링 및 사전 렌더링(pre-rendering)을 지원하나요?">

네. 콘텐츠는 SSR 중에 해석되며, 17단계에서 현지화된 라우트마다 정적 문서를 프리렌더링하고 현지화된 sitemap을 만듭니다. `prerender` 옵션은 `vite.config.ts`에서 설정하며, 사이트맵은 같은 라우트 테이블에서 생성됩니다.

</Question>
<Question title="hreflang 태그 및 지역화된 사이트맵은 어떻게 추가하나요?">

`src/routes/sitemap[.]xml.ts` 라우트의 `generateSitemap` 함수는 각 페이지의 언어 버전을 연결하는 `xhtml:link` 항목을 추가합니다(17단계). `head` 메타데이터는 13단계를 참고하세요. 단순한 URL 목록은 그렇지 않으며, 이 링크 덕분에 검색 엔진이 각 사용자층에 맞는 버전을 색인합니다.

</Question>
<Question title="URL에 로케일을 반드시 포함해야 하나요?">

아니요. `routing.mode`에는 `"prefix-no-default"`(기본값: `/about` 및 `/fr/about`), `"prefix-all"`, `"no-prefix"`, `"search-params"`를 사용할 수 있습니다. 언어마다 [자체 도메인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_domains.md)을 둘 수도 있습니다. 어떤 경우든 `getMultilingualUrls`가 `hreflang` 링크를 만듭니다. [구성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)을 참고하세요. `prefix-all`은 `/en/about`, `search-params`는 `/about?locale=fr`이 되며, `no-prefix`는 cookie, header 또는 도메인에서 언어를 결정합니다. `routing.domains`는 언어를 해당 도메인에 연결합니다. 모든 모드에서 로케일은 cookie에 저장됩니다.

- [설정 참조](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

</Question>
<Question title="현재 라우트를 유지하는 로케일 전환기는 어떻게 만드나요?">

`useLocale`은 현재 로케일, 사용 가능한 로케일, 선택을 저장하는 `setLocale`을 제공합니다. `locale` prop을 준 `LocalizedLink`는 현재 페이지의 해당 언어 버전으로 연결합니다(10단계). 사용자는 홈페이지로 이동하지 않고 같은 페이지에 머뭅니다.

</Question>
<Question title="지역화된 라우트에서 404 페이지는 어떻게 처리하나요?">

15단계에서 다룹니다. `validatePrefix`는 로케일 세그먼트가 선언된 로케일인지 알려주므로 `/xx/about`은 실제 404를 반환합니다. 이것이 없으면 알 수 없는 접두사가 그대로 처리되어 검색 엔진이 중복 페이지를 색인합니다.

</Question>
<Question title="AI를 사용하여 TanStack Start 앱을 자동으로 번역하려면 어떻게 하나요?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 실행하세요. 직접 선택한 AI 제공업체와 API 키로 누락된 콘텐츠를 번역합니다. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)에서는 `--git-diff`를 추가해 브랜치에서 변경된 부분만 번역하세요. 덕분에 CI 실행 비용이 낮게 유지됩니다.

- [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
- [CI/CD 통합](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)

</Question>
<Question title="Intlayer는 복수형, 성별 및 서식 있는 텍스트(Rich Text)를 지원하나요?">

네. 콘텐츠 선언은 [복수형(plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md), [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md), 조건문, [삽입(insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md) 및 긴 텍스트를 위한 [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)을 지원하며, 숫자, 날짜, 통화는 [포맷터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)가 처리합니다.

- [복수형(plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)
- [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md)
- [삽입(insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- [포맷터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)

</Question>
<Question title="번역가가 코드를 건드리지 않고 콘텐츠를 수정할 수 있나요?">

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)에서는 실행 중인 앱의 텍스트를 클릭해 수정하면 변경 사항이 콘텐츠 파일에 기록됩니다. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)에서는 콘텐츠를 코드 밖에서 관리하고, [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)가 배포 없이 앱을 업데이트합니다. 비주얼 에디터는 자체 인프라에서 호스팅할 수 있습니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Question>
<Question title="비주얼 에디터의 비용은 얼마인가요? 필요하지 않은 경우 과도한가요?">

Intlayer [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)는 설정되지 않은 경우 애플리케이션에 **비용이 전혀 들지 않습니다**. 추가 로직은 명시적으로 활성화되고 필요할 때만 로드됩니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)

활성화하더라도 대부분의 로직은 [studio.intlayer.org](https://studio.intlayer.org)의 서버 에디터나 `intlayer-editor` 패키지를 통해 처리되므로 영향은 극히 미미합니다(활성화 시 동적으로 로드되는 +5 kB에 불과함). 비주얼 편집 없이 간단한 번역 솔루션만 필요한 경우 Intlayer는 앱에 어떠한 오버헤드도 추가하지 않습니다.

</Question>
<Question title="Intlayer는 무료이며 오픈 소스인가요?">

네. Apache 2.0 라이선스이며 상업용 프로젝트에도 사용할 수 있습니다. 라이브러리, CLI, 컴파일러, 비주얼 에디터가 모두 포함됩니다. 호스팅되는 Intlayer Studio는 선택적인 유료 서비스이며, [직접 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)할 수도 있습니다.

- [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

</Question>

</FAQ>
