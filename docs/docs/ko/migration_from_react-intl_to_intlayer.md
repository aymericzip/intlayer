---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "react-intl (FormatJS)에서 Intlayer로 마이그레이션"
description: "React 앱을 react-intl에서 Intlayer로 단계별로 마이그레이션하세요. compat adapter @intlayer/react-intl로 useIntl, FormattedMessage, 모든 Formatted* 컴포넌트가 그대로 동작합니다."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` 플러그인 대신 콘텐츠 규칙으로 메시지 파일 읽기"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# react-intl (FormatJS)에서 Intlayer로 마이그레이션

## react-intl에서 Intlayer로 마이그레이션하는 이유

<AccordionGroup>
<Accordion header="번들 크기">

react-intl에서는 로케일의 모든 메시지가 `IntlProvider`에 전달되므로 모든 페이지가 카탈로그 전체를 들고 다닙니다. Intlayer는 각 페이지에 필요한 콘텐츠만 로드합니다. 10개 페이지, 10개 언어의 TanStack Start(React) 앱에서 정적 모드의 한 페이지가 내려받는 JavaScript(gzip)는 `react-intlayer`가 **135.0 KB**, `react-intl`이 196.7 KB, i18n 라이브러리가 없으면 117.3 KB입니다. 콘텐츠를 페이지와 언어별로 분할하면 차이는 127.8 KB 대 132.9 KB로 줄어듭니다([벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)). 이 수치는 네이티브 `react-intlayer` API(7단계) 기준입니다. `@intlayer/react-intl` 어댑터는 측정되지 않았고, 다른 라이브러리용으로 측정된 어댑터(`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`)는 이 수치에 미치지 못합니다.

![TanStack Start용 i18n 구성 13가지(static 및 scoped dynamic)의 페이지당 JavaScript 다운로드 크기: lingo.dev 120.8 KB부터 @intlayer/use-intl 199.3 KB까지, i18n이 없으면 117.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="유지보수성">

`@intlayer/react-intl`에서 import하면(6단계) 메시지 id가 사전에 대해 **타입이 지정**되어, 잘못된 id는 타입 검사에서 실패합니다. 콘텐츠는 이를 사용하는 컴포넌트 옆에 둘 수 있습니다.

</Accordion>
<Accordion header="AI 에이전트">

컴포넌트 옆에 있는 콘텐츠는 LLM에 **필요한 컨텍스트를 줄여 줍니다**. Intlayer는 누락된 번역을 검사하는 **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**, **[MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**, **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**를 제공합니다.

</Accordion>
<Accordion header="자동화">

원하는 LLM으로 CI/CD 파이프라인에서 누락된 메시지를 번역하거나, [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)에서 백그라운드로 번역하세요.

</Accordion>
<Accordion header="비개발자와 함께 확장">

Intlayer는 셀프 호스팅 **[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)**와 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)**를 제공하여 번역가와 카피라이터가 실시간으로 콘텐츠를 편집할 수 있습니다.

</Accordion>
</AccordionGroup>

> 이 라이브러리들이 어디서 왔는지 알고 싶다면 [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)를 읽어 보세요.

## 마이그레이션 전략

1. **Compat adapter (기존 앱에 권장)**: `@intlayer/react-intl`을 설치합니다. `react-intl`과 동일한 API(`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…)를 노출하고 메시지를 Intlayer 사전에서 제공합니다. ICU MessageFormat, 복수형, select, rich text 태그는 이전처럼 동작합니다.
2. **전체 마이그레이션**: react-intl 호출을 `useIntlayer`와 컴포넌트 옆의 `.content.ts` 파일로 점진적으로 교체합니다.

## 목차

<TOC/>

## 빠른 마이그레이션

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

`react-intl`를 감지하고, 컴포넌트를 변경하지 않은 채 그 뒤에 Intlayer를 연결합니다:

- Intlayer와 `@intlayer/react-intl` 어댑터를 설치합니다
- 번들에서 어댑터가 그 자리를 대신하므로 `react-intl`를 `devDependencies`로 옮깁니다
- 기존 메시지 파일을 가리키는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 `intlayer.config.ts`를 생성합니다
- `vite.config.ts`에 `reactIntl()`을 추가합니다
- 라우트, provider, 레이아웃은 그대로 둡니다

`--interactive`를 사용하면 선택 도구도 추가할 수 있습니다: AI 번역, GitHub Actions 워크플로, 에이전트 skills, MCP 서버, VS Code 확장 프로그램, Studio.

> AI 에이전트와 CI 작업은 프롬프트에 응답할 수 없습니다. `--interactive` 없이 `npx intlayer init`을 실행하세요.

이미 설정된 항목은 건너뛰므로 다시 실행해도 안전합니다. 모든 옵션과 하위 명령은 [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)를 참고하세요.

- [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)

`init`을 실행했다면 2~4단계는 이미 완료되었습니다. 생성된 파일을 검토한 뒤 5단계로 진행하세요.

</Step>
<Step number={2} title="Intlayer 패키지 설치">

Intlayer 패키지와 호환 어댑터를 설치합니다:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> `react-intl`은 설치된 상태로 두세요. 어댑터가 이를 peer dependency로 선언하고 타입을 사용합니다(`devDependencies`면 충분합니다).

</Step>
<Step number={3} title="Intlayer 설정">

콘텐츠 규칙이 기존 메시지 파일을 가리키게 하세요. react-intl 카탈로그는 점으로 구분된 id의 평면 맵입니다:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → 딕셔너리 `home`, 키 `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> 각 id의 첫 번째 세그먼트(`home`)가 Intlayer 사전이 되므로, 각 페이지는 사용하는 사전만 로드합니다. Intlayer가 번역을 다시 기록할 때도 파일은 평평한 형태를 유지합니다.

</Step>
<Step number={4} title="Vite 플러그인 추가">

`reactIntl()`은 Intlayer 빌드를 실행하고 `react-intl`을 `@intlayer/react-intl`로 alias하므로 소스 파일을 수정할 필요가 없습니다.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> 다른 번들러를 사용하나요? import를 `@intlayer/react-intl`로 변경하고(6단계 참고) 사용하는 번들러용 Intlayer 플러그인을 쓰세요. 예를 들어 Next.js라면 `next-intlayer/server`의 `withIntlayer`입니다.

</Step>
<Step number={5} title="IntlProvider에 메시지 전달 중단">

`IntlProvider`는 계속 동작하지만 이제 메시지는 Intlayer가 로드합니다. `messages` prop과 카탈로그 import를 제거하세요.

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> `messages`를 계속 전달하면 무시되며 개발 환경에서 경고가 출력됩니다.

</Step>
</Steps>

컴포넌트는 변경 없이 계속 동작합니다(타입이 지정된 id는 6단계 참고).

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## 전체 마이그레이션

<Steps>
<Step number={6} title="명시적인 import 이름 변경 (선택)" isOptional={true}>

alias는 이미 Vite 플러그인이 처리합니다. 의존성을 명시적으로 드러내고 메시지 id를 사전에 대해 타입 지정하려면 import를 변경하세요:

| 이전                                            | 이후                                                      |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="콘텐츠를 .content.ts 파일로 옮기기" isOptional={true}>

새 컴포넌트는 기존 react-intl 호출과 함께 네이티브 Intlayer 콘텐츠를 사용할 수 있습니다.

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="AI 기반 번역 활성화" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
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

채워진 번역은 JSON 파일에 다시 기록됩니다. AI 설정은 [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)를 참고하세요.

</Step>
</Steps>

## 마이그레이션 후 삭제할 수 있는 항목

| 파일 / 패턴                       | 더 이상 필요 없는 이유                                          |
| --------------------------------- | --------------------------------------------------------------- |
| `messages` prop 및 카탈로그 로딩  | 사전은 Intlayer가 컴파일하고 로드합니다.                        |
| `formatjs compile` 단계           | Intlayer가 JSON 파일에서 직접 ICU 메시지를 파싱합니다.          |
| `babel-plugin-formatjs`의 id 생성 | 각 id가 사전에 매핑되도록 점으로 구분된 명시적 id를 사용하세요. |

## TypeScript 설정

생성된 타입을 `tsconfig.json`에 포함하세요.

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git 설정

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer로 마이그레이션한 후 react-intl 메시지가 표시되지 않는 이유는 무엇인가요?">

메시지 id를 확인하세요. id의 첫 번째 점 구분 segment가 dictionary 이름이므로 `home.title`은 `home`의 `title`을 읽습니다. `babel-plugin-formatjs`가 생성한 id는 hash여서 카탈로그의 어떤 항목과도 일치하지 않습니다. 각 메시지에 점으로 구분된 명시적 id를 지정하세요. 누락된 메시지는 `defaultMessage`, 그다음 id로 fallback합니다.

</Question>

<Question title="Next.js나 Webpack 프로젝트에서도 react-intl에서 마이그레이션할 수 있나요?">

네, 한 단계가 추가됩니다. `reactIntl()`은 Vite만 지원하므로, 그 외에서는 `react-intl` import를 `@intlayer/react-intl`로 바꾸고 dictionary를 빌드하는 번들러의 Intlayer 플러그인을 추가하세요. 예를 들어 Next.js에서는 `next-intlayer/server`의 `withIntlayer`입니다.

</Question>

<Question title="react-intl에서 마이그레이션한 후에도 IntlProvider를 유지해야 하나요?">

네. `IntlProvider`는 여전히 컴포넌트에 locale과 형식 설정을 제공하므로 `locale`과 `defaultLocale`을 계속 전달하세요. `messages` prop만 없어집니다. Intlayer는 자체 dictionary에서 메시지를 로드하며, 이 prop을 무시하고 개발 환경에서 경고합니다. 이후 locale별 카탈로그를 import하던 코드를 삭제할 수 있습니다.

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-intl.md)
- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)
- [Vite, React와 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)
- [react-i18next에서 마이그레이션](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)
- [Intlayer 비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
