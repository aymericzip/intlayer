---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - 앱을 번역하는 완전 가이드"
description: "React Router v7에 Intlayer 설정: 현지화된 라우트 세그먼트, 번역된 로더와 컴포넌트, hreflang, 다국어 사이트맵."
keywords:
  - 국제화
  - 문서
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - 로케일 라우팅
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir`과 `compiler.output` 대신 콘텐츠 규칙 사용"
  - version: 9.12.0
    date: 2026-12-11
    changes: "현지화된 링크와 내비게이션에 `localize` 사용"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API 사용법을 직접 속성 액세스로 업데이트"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init 명령어 추가"
  - version: 7.5.6
    date: 2025-12-27
    changes: "레이아웃 업데이트 및 404 처리"
  - version: 6.1.5
    date: 2025-10-03
    changes: "문서 업데이트"
  - version: 5.8.2
    date: 2025-09-04
    changes: "React Router v7 지원 추가"
author: aymericzip
---

# Intlayer로 React Router v7 번역하기

React Router v7 앱에 Intlayer를 추가합니다. 언어별 URL(`/about`, `/fr/about`), 번역된 페이지와 메타데이터, 언어 전환기를 갖추게 됩니다.

각 단계에서 설정 기반 라우팅(`routes.ts`)과 파일 시스템 기반 라우팅(`@react-router/fs-routes`)을 모두 다룹니다.

## 목차

<TOC/>

## 왜 다른 대안 대신 Intlayer인가요?

Intlayer가 `react-i18next`, `i18next`와 다른 점:

<AccordionGroup>
<Accordion header="React Router v7 완벽 지원">

React Router는 텍스트가 아니라 URL을 처리합니다. 텍스트에는 i18n 라이브러리를 추가합니다. Intlayer에서 로케일은 평범한 `/:locale?` 세그먼트이고, 같은 함수들이 링크, `meta`, 사이트맵을 현지화합니다. 라우트의 텍스트는 바로 옆 파일에 있으므로 둘을 함께 옮기거나 삭제할 수 있습니다.

</Accordion>
<Accordion header="번들 크기">

페이지는 JSON 파일 전체가 아니라 컴포넌트가 사용하는 콘텐츠만 로드합니다.

</Accordion>
<Accordion header="유지보수성">

기능마다 콘텐츠를 자체 폴더에 둡니다. 폴더를 복제하거나 삭제하면 번역도 함께 따라갑니다. 콘텐츠에 타입이 있어 잘못된 키는 타입 오류로 나타납니다.

</Accordion>
<Accordion header="AI 에이전트">

에이전트가 컴포넌트와 텍스트를 나란히 찾을 수 있어 필요한 컨텍스트가 줄어듭니다. CLI는 누락된 번역을 검사하고, 다음 도구는 에이전트에게 문서와 명령어를 제공합니다:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)

</Accordion>
<Accordion header="자동화">

`intlayer fill`은 원하는 LLM으로 누락된 콘텐츠를 번역하며 CI/CD에서도 작동합니다. 비용은 AI 제공업체에만 지불합니다. 컴파일러는 컴포넌트의 텍스트를 추출하고, Intlayer Studio는 백그라운드에서 번역합니다:

- [웹 플랫폼](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
<Accordion header="성능">

컴포넌트에 연결된 큰 JSON 파일은 로딩과 리렌더링을 느리게 할 수 있습니다. Intlayer는 콘텐츠를 빌드 시점에 준비합니다.

</Accordion>
<Accordion header="비개발자와의 협업 및 확장 (Scaling with non-dev)">

번역가와 카피라이터는 직접 호스팅할 수 있는 비주얼 에디터나 Intlayer Studio에서 텍스트를 수정합니다. 콘텐츠는 저장소, 원격 또는 양쪽 모두에 저장할 수 있습니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![TanStack Start(React)의 라이브러리 크기(gzip): react-intlayer 4.8 KiB, lingui 3.7, use-intl 13.0, react-i18next 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

TanStack Start에서 동일한 `react-intlayer` 패키지로 측정했습니다([벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)). 기능별 비교는 [왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)를 참고하세요.

## React Router v7 애플리케이션에서 Intlayer 설정 단계별 가이드

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="코드 (설정 기반)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="코드 (파일 시스템 라우트)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="데모 (설정 기반)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="데모 Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub에서 [설정 기반 라우팅 템플릿](https://github.com/aymericzip/intlayer-react-router-v7-template) 또는 [파일 시스템 기반 라우팅 템플릿](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template)을 확인하세요.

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
- `vite.config.ts`에 `intlayer()` 플러그인을 추가합니다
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

- 구성, [콘텐츠 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md), 번역 및 [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md).

- **react-intlayer**
  React용 프로바이더와 훅.

- **vite-intlayer**
  Vite 플러그인. 방문자의 언어를 감지해 리디렉션도 처리합니다.

</Step>
<Step number={3} title="프로젝트 구성">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

### 아키텍처

라우트는 선택적 `/:locale?` 세그먼트와 함께 `app/routes.ts`에 선언합니다:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### 설정

앱에서 사용할 언어를 선언하세요:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

### 아키텍처

`flatRoutes`는 파일 이름에서 라우트를 읽습니다. 점은 URL 세그먼트 두 개를 구분하고, `($locale)`은 선택적 로케일입니다:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### 설정

앱에서 사용할 언어를 선언하세요:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> 라우팅 모드, 번역된 URL, 쿠키 이름 등 다른 옵션도 같은 파일에서 설정합니다:

- [구성 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

</Step>
<Step number={4} title="Vite 구성에 Intlayer 통합하기">

`intlayer()` 플러그인을 추가하세요:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> 콘텐츠 파일을 컴파일하고 개발 중에는 변경을 감시합니다.

</Step>
<Step number={5} title="React Router v7 라우트 구성">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

각 라우트를 선택적 `/:locale?` 세그먼트로 시작하세요:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // 지역화된 홈 페이지
  route("/:locale?/about", "routes/about/page.tsx"), // 지역화된 소개 페이지
] satisfies RouteConfig;
```

</Tab>
<Tab label="파일 시스템 라우트" value="fs-routes">

`flatRoutes`가 파일 이름을 읽게 하세요:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // 콘텐츠 선언 파일이 라우트로 처리되지 않도록 무시합니다
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> `ignoredRouteFiles`는 콘텐츠 파일이 라우트가 되지 않게 합니다.

</Tab>
</Tabs>

</Step>
<Step number={6} title="레이아웃 컴포넌트 생성">

루트 loader가 URL에서 로케일을 읽고, `Layout`이 이를 `IntlayerProvider`에 전달합니다.

#### 루트 레이아웃

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="콘텐츠 선언하기">

페이지의 텍스트를 바로 옆 파일에 언어별로 선언하세요:

```tsx fileName="app/routes/[lang]/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      en: "Learn About Us",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      en: "Home",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> 콘텐츠 파일은 프로젝트 어디에나 둘 수 있으며, Intlayer가 찾을 위치는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 정합니다.

> 파일 시스템 기반 라우팅에서는 이 파일의 이름을 `app/routes/($locale)._index.content.ts`로 지정하세요.

> 자세한 내용은 [콘텐츠 선언 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)를 참조하세요.

- [콘텐츠 선언 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)

</Step>
<Step number={8} title="로케일 인식 컴포넌트 생성">

세 가지 방법 중 하나를 선택하세요: 작은 컴포넌트(가장 가벼움), `localize()`(라우터의 타입 유지), 플러그인의 `navigation` 옵션(import 변경 불필요, 기존 앱에 적합).

<Tabs group="localized-link">
  <Tab label="컴포넌트" value="component">

`localizeHref`로 목적지를 현지화하는 컴포넌트입니다:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- 외부 링크, 상대 경로(`#faq`, `../`), 파일(`/logo.png`)은 그대로 유지됩니다.

코드에서도 같은 방식으로 목적지를 현지화합니다. 아래 훅을 사용하면 `navigate("/about")` 로 `/fr/about`에 이동합니다:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

`Link` (`react-router`) 컴포넌트를 `localize`로 감싸세요. props와 타입은 그대로 유지되고, 내부 URL은 현재 로케일에 맞게 현지화됩니다. 프랑스어 사용자가 `/about`을 클릭하면 `/fr/about`으로 이동합니다.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- 외부 링크, 상대 경로(`#faq`, `../`), 파일(`/logo.png`)은 그대로 유지됩니다.
- 다른 로케일로 연결하려면 `locale`을 전달하세요. `<LocalizedLink to="/about" locale="es">` 는 `/es/about`으로 연결됩니다.

`localize`는 내비게이션 훅도 감쌉니다. 아래 훅을 사용하면 `navigate("/about")` 로 `/fr/about`에 이동합니다:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="플러그인" value="plugin">

`navigation` 옵션은 빌드 시 여러분의 코드에서만 `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`)를 현지화합니다. import는 그대로이며 `<Link to="/about">` 로 `/fr/about`에 이동합니다.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

플러그인을 사용하면 링크는 현재 로케일을 따릅니다. 언어 전환기처럼 다른 언어로 연결하는 링크에는 `localize()`와 그 `locale` prop을 사용하세요(이전 탭).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="페이지에서 Intlayer 활용하기">

컴포넌트에서는 `useIntlayer`로, `meta`에서는 `getIntlayer`로 콘텐츠를 읽으세요. `validatePrefix` 덕분에 loader는 `/xx`처럼 지원하지 않는 언어에 404를 반환합니다.

#### 현지화된 홈 페이지

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> `useIntlayer` 훅에 대해 더 알아보려면 [문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useIntlayer.md)를 참조하세요.

- [useIntlayer 훅 문서 | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useIntlayer.md)

> 앱이 이미 있다면 컴파일러와 `extract` 명령어가 컴포넌트에서 텍스트를 추출합니다(13단계):

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [extract 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

</Step>
<Step number={10} title="로케일 스위처 컴포넌트 만들기">

각 링크는 현재 페이지를 다른 언어로 열고, `setLocale`은 다음 방문을 위해 선택을 저장합니다. 이 컴포넌트는 `localeSwitcherLabel` 필드 하나가 있는 `locale-switcher` 콘텐츠 파일을 읽습니다:

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* 로케일 - 예: FR */}
              {localeItem}
            </span>
            <span>
              {/* 현재 로케일에서의 언어 - 예: 현재 로케일이 Locales.SPANISH일 때 Francés */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* 해당 로케일의 언어 - 예: Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* 영어로 된 언어 이름 - 예: French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Reload the page to apply the new locale
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* 로케일 - 예: FR */}
              {localeItem}
            </span>
            <span>
              {/* 현재 로케일에서의 언어 - 예: 현재 로케일이 Locales.SPANISH일 때 Francés */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* 해당 로케일의 언어 - 예: Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* 영어로 된 언어 이름 - 예: French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> `useLocale` 훅에 대해 더 알아보려면 [문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)를 참조하세요.

- [useLocale 훅 문서 | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="HTML 속성 관리 추가">

이 훅은 언어가 바뀔 때 `<html>` 태그의 `lang`과 `dir`을 업데이트합니다. `dir`은 아랍어처럼 오른쪽에서 왼쪽으로 쓰는 언어에 필요합니다:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

`app/root.tsx`의 `App` 컴포넌트에서 호출하세요:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="미들웨어 추가">

v9부터 `intlayer()` 플러그인에는 프록시가 포함되어 있습니다. 로케일이 없는 URL에서 로케일 쿠키, 그다음 브라우저 언어를 읽어 알맞은 언어로 리디렉션합니다. API 라우트를 제외하려면 `ignore`를 사용하세요.

> `react-router-serve`는 프록시를 실행하지 않습니다. 현지화된 URL은 계속 작동하지만 방문자는 리디렉션되지 않습니다. 프로덕션에서도 방문자를 리디렉션하려면 프록시가 포함된 Nitro 빌드를 사용하세요. 직접 운영하는 Node.js 서버에서는 `vite-intlayer`의 [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/vite-intlayer/intlayerProxy.md)를 미들웨어로 연결하고 패키지를 `dependencies`로 옮기세요.

> 끄려면 `intlayer.config.ts`에서 `routing.enableProxy`를 `false`로 설정하세요.

- [v9 릴리스 노트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/releases/v9.md)

```typescript {9,10,11} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="컴포넌트에서 콘텐츠 추출" isOptional={true}>

기존 앱에서도 텍스트를 직접 옮길 필요가 없습니다.

`intlayer extract`가 컴포넌트에서 텍스트를 추출해 각 컴포넌트 옆에 `.content` 파일을 작성합니다. 컴파일러는 빌드할 때마다 같은 작업을 합니다.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

옵션은 `intlayer.config.ts`의 `compiler` 섹션에 있습니다:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 나머지 설정
  compiler: {
    /**
     * 컴파일러 활성화 여부를 나타냅니다.
     */
    enabled: true,

    /**
     * 변환 후 컴포넌트를 저장할지 여부를 나타냅니다.
     *
     * - `true`인 경우, 컴파일러는 디스크의 컴포넌트 파일을 재작성합니다. 따라서 변환은 영구적이며, 컴파일러는 다음 프로세스에서 변환을 건너뜁니다. 이렇게 하면 컴파일러는 앱을 변환한 다음 제거할 수 있습니다.
     *
     * - `false`인 경우, 컴파일러는 빌드 출력에만 `useIntlayer()` 함수 호출을 주입하고 기본 codebase를 유지합니다. 변환은 메모리에서만 수행됩니다.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract command'>

extractor를 실행하여 컴포넌트를 변환하고 콘텐츠를 추출합니다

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
 <Tab value='Babel compiler'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> 컴파일러는 `intlayer()` 플러그인에 포함되어 있으므로 추가할 것이 없습니다.

 </Tab>
 <Tab value='intlayer < 9'>

`vite.config.ts`를 업데이트하여 `intlayerCompiler` 플러그인을 포함하세요:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // compiler plugin을 추가합니다
  ],
});
```

 </Tab>
 </Tabs>

그런 다음 앱을 빌드하거나 개발 모드로 실행하세요:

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

</Steps>

## TypeScript 설정

생성된 타입을 포함하면 콘텐츠에 자동 완성과 타입 오류가 적용됩니다.

`intlayer init`이 대신 처리해 줍니다:

```json5 fileName="tsconfig.json"
{
  // ... 기존 설정
  include: [
    // ... 기존 include 항목
    ".intlayer/**/*.ts", // 자동 생성된 타입 포함
  ],
}
```

## Git 설정

`.intlayer` 폴더는 콘텐츠 파일에서 생성되므로 Git에서 제외하세요.

`intlayer init`이 대신 처리해 줍니다:

```plaintext fileName=".gitignore"
# Intlayer에서 생성된 파일 무시
.intlayer
```

## VS Code 확장 프로그램

VS Code용 Intlayer 확장 프로그램을 설치하세요:

- [VS Code 마켓플레이스에서 설치](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Home.tsx의 useIntlayer에서 F12를 누르면 콘텐츠 파일 home.content.ts가 열림](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

이 확장 프로그램은 다음 기능을 제공합니다:

- 번역 키에 대한 **자동 완성**
- 누락된 번역에 대한 **실시간 오류 감지**
- 번역된 콘텐츠의 **인라인 미리보기**
- 번역을 손쉽게 생성하고 업데이트할 수 있는 **빠른 작업(Quick actions)**

이 확장 프로그램은 컴포넌트의 텍스트를 추출하고 전용 탭에서 `build`, `fill`, `test`를 실행하기도 합니다. 다른 에디터에서는 [LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)가 탐색과 자동 완성을 제공합니다.

- [Intlayer VS Code 확장 프로그램 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

## 더 알아보기

번역가는 실행 중인 앱에서 바로, 또는 코드 밖의 Intlayer Studio에서 텍스트를 수정할 수 있습니다:

![비주얼 에디터: 앱에서 선택한 텍스트와 사이드 패널에 표시된 영어, 프랑스어, 스페인어 값](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

## 문서 참조

- [Intlayer 문서](https://intlayer.org)
- [React Router v7 문서](https://reactrouter.com/)
- [useIntlayer 훅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useIntlayer.md)
- [useLocale 훅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)
- [콘텐츠 선언](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)
- [설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

이제 React Router v7 앱에 언어별 URL, 타입이 있는 콘텐츠, 언어 전환기가 갖춰졌습니다.

## 자주 묻는 질문

<FAQ>

<Question title="React Router v7 앱을 국제화하는 데 사용할 수 있는 다양한 솔루션은 무엇인가요?">

React Router v7은 자체 메시지 레이어를 제공하지 않으므로 i18n 라이브러리와 조합해야 합니다:

- **`react-i18next` / `i18next`**: 성숙했지만 기본적으로 타입이 없고 네임스페이스 전체를 로드함.
- **`react-intl`** 및 **`Lingui`**: 번들이 더 가볍고 일부 타입을 지원하지만 카탈로그는 여전히 중앙에 모여 있음.
- **`Intlayer`**: 타입, 트리 셰이킹, 편집 도구가 같은 콘텐츠 파일을 사용함.

[왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)와 [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)를 참조하세요.

- [왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)
- [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)

</Question>
<Question title="i18n이 React Router 번들 크기에 얼마나 영향을 미치나요?">

TanStack Start에서 라이브러리 크기는 gzip 기준 4.8 KB이며, `use-intl`은 13.0 KB, `react-i18next`는 20.0 KB입니다([TanStack Start 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)). 나머지는 여러분의 텍스트입니다. [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)으로 한 번에 한 언어만 로드하고, `purge` 옵션으로 사용하지 않는 필드를 제거하세요([번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)).

- [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)
- [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)
- [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)

</Question>
<Question title="컴포넌트를 다시 작성하지 않고 react-i18next나 react-intl에서 마이그레이션할 수 있나요?">

네. [compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n`, `Lingui`와 동일한 API를 제공하면서 Intlayer 사전을 읽습니다. 컴포넌트는 그대로 둡니다. `useIntlayer`로 점진적으로 전환하려면 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration.md)를 따르세요.

- [react-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)
- [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)
- [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>
<Question title="기존 JSON 번역 파일을 유지할 수 있나요?">

네. [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)에 JSON이나 gettext PO 파일을 지정하면 Intlayer가 그 자리에서 읽고 씁니다. v9에서는 [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md) 및 [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md) 플러그인을 사용하세요. `.content` 파일도 [언어별로](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md) 나눌 수 있습니다.

- [sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)
- [sync PO 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)
- [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

</Question>
<Question title="콘텐츠를 키 단위로 하나씩 옮겨야 하나요?">

아니요. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)가 컴포넌트에서 텍스트를 추출해 각 컴포넌트 옆에 `.content` 파일을 작성합니다.

[컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)는 빌드할 때마다 같은 작업을 합니다.

- [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

API 메시지처럼 런타임에만 존재하는 텍스트는 여전히 선언해야 합니다.

- [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

</Question>
<Question title="사용 가능한 에디터 및 AI 에이전트 도구는 무엇이 있나요?">

5가지 도구가 모두 선택 사항으로 제공됩니다:

- **[VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)**: `useIntlayer` 키의 콘텐츠 파일을 열고, 컴포넌트의 텍스트를 추출하며, `build`, `fill`, `test`를 실행합니다.
- **[LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**: 다른 에디터에서도 같은 탐색 기능과 키 미리보기, 자동 완성을 제공합니다.
- **[MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**: AI 어시스턴트가 최신 문서를 읽고 `intlayer fill` 같은 명령어를 실행하게 합니다.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**: AI 에이전트에게 라우팅 설정과 콘텐츠 유형을 알려 줍니다.
- **[ESLint 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)**: `no-raw-text` 규칙이 하드코딩된 텍스트를 표시합니다.

</Question>
<Question title="라우트에 로케일 세그먼트를 어떻게 추가하나요?">

라우트를 `/:locale?`로 시작하거나, 파일 시스템 기반 라우팅에서는 파일 이름을 `($locale).about.tsx`로 지정하세요(5단계). loader에서 `validatePrefix`를 사용하면 지원하지 않는 언어에 404를 반환할 수 있습니다(9단계).

</Question>
<Question title="URL에 로케일을 반드시 포함해야 하나요?">

아니요. `routing.mode`에는 `"prefix-no-default"`(기본값: `/about` 및 `/fr/about`), `"prefix-all"`, `"no-prefix"`, `"search-params"`를 사용할 수 있습니다. 언어마다 [자체 도메인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_domains.md)을 둘 수도 있습니다. 어떤 경우든 `getMultilingualUrls`가 `hreflang` 링크를 만듭니다. [구성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)을 참고하세요.

- [설정 참조](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

</Question>
<Question title="SSR과 로더(loader)가 포함된 React Router 프레임워크 모드에서도 작동하나요?">

네. 콘텐츠는 서버가 보내는 HTML에 들어 있습니다. loader나 action에서는 9단계의 `meta`처럼 `params.locale`을 `getIntlayer`에 전달하세요. 클라이언트 내비게이션에서는 `LocalizedLink`가 언어를 유지합니다.

</Question>
<Question title="SEO를 위한 hreflang 태그는 어떻게 추가하나요?">

`getMultilingualUrls`로 URL을 만들고, `x-default` 항목과 함께 라우트의 `meta` 함수에서 반환하세요. 사이트맵에서는 `generateSitemap`이 같은 링크를 작성합니다. 라우트는 `route("/sitemap.xml", "routes/sitemap.ts")`로 선언하세요.

</Question>
<Question title="현재 페이지에 머무르는 언어 전환기는 어떻게 만드나요?">

`getPathWithoutLocale`로 현재 경로에서 로케일을 제거한 다음 그 경로를 `getLocalizedUrl`에 전달하세요(10단계). 쿼리 문자열을 유지하려면 `useLocation`의 `search`를 경로에 추가하세요. 스크롤 위치를 유지하려면 `Link`에 `preventScrollReset`을 추가하세요.

</Question>
<Question title="AI를 사용하여 앱을 자동으로 번역하려면 어떻게 하나요?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 실행하세요. 직접 선택한 AI 제공업체와 API 키로 누락된 콘텐츠를 번역합니다. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)에서는 `--git-diff`를 추가해 브랜치에서 변경된 부분만 번역하세요.

- [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
- [CI/CD 통합](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)

</Question>
<Question title="Intlayer는 복수형, 성별 및 서식 있는 텍스트(Rich Text)를 지원하나요?">

네: [복수형(plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md), [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md), 조건문, [삽입(insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md), 긴 텍스트를 위한 [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md), 그리고 숫자, 날짜, 통화를 위한 [포맷터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)를 지원합니다.

- [복수형(plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)
- [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md)
- [삽입(insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- [포맷터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)

</Question>
<Question title="번역가가 코드를 건드리지 않고 콘텐츠를 수정할 수 있나요?">

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)에서는 실행 중인 앱의 텍스트를 클릭해 수정하면 변경 사항이 콘텐츠 파일에 기록됩니다. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)에서는 콘텐츠를 코드 밖에서 관리하고, [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)가 배포 없이 앱을 업데이트합니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Question>
<Question title="비주얼 에디터의 비용은 얼마인가요? 필요하지 않은 경우 과도한가요?">

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)를 활성화하지 않으면 비용이 없습니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)

활성화하면 약 5 KB가 추가되며, 에디터가 켜져 있을 때만 로드됩니다. 인터페이스 자체는 별도의 앱에서 실행됩니다.

</Question>
<Question title="Intlayer는 무료이며 오픈 소스인가요?">

네. Apache 2.0 라이선스이며 상업용 프로젝트에도 사용할 수 있습니다. 라이브러리, CLI, 컴파일러, 비주얼 에디터가 모두 포함됩니다. 호스팅되는 Intlayer Studio는 선택적인 유료 서비스이며, [직접 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)할 수도 있습니다.

- [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

</Question>

</FAQ>
