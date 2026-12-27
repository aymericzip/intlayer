---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - 앱을 번역하는 완전 가이드"
description: "Storybook에 Intlayer 설정: 다국어 스토리 데코레이터와 로케일 전환을 앱과 같은 타입 콘텐츠로 제공합니다."
keywords:
  - 국제화
  - 문서
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir`과 `compiler.output` 대신 콘텐츠 규칙 사용"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API 사용법을 직접 속성 액세스로 업데이트"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Storybook과 함께하는 Intlayer

## 목차

<TOC/>

## 왜 다른 대안 대신 Intlayer인가요?

`storybook-react-i18next`나 `i18next`와 비교해 Intlayer는 다음 최적화를 기본 제공합니다.

<AccordionGroup>
<Accordion header="완벽한 Storybook 지원">

**다국어 스토리 데코레이터**, **로케일 전환**, 그리고 디자인 시스템 전체로 국제화(i18n)를 확장하는 데 필요한 기능을 제공합니다.

</Accordion>
<Accordion header="번들 크기">

대용량 JSON 파일 대신 페이지가 필요한 콘텐츠만 로드하므로 **번들 및 페이지 크기를 줄이는** 데 도움이 됩니다.

</Accordion>
<Accordion header="유지관리성">

콘텐츠가 기능 단위로 범위가 지정되어 대규모 애플리케이션의 **유지 관리가 쉬워집니다**. 전체 콘텐츠 코드베이스를 검토하지 않고 기능 폴더를 복제하거나 삭제할 수 있습니다. 콘텐츠는 **완전히 타입이 지정**됩니다.

</Accordion>
<Accordion header="AI 에이전트">

컴포넌트 옆에 둔 콘텐츠는 LLM(대형 언어 모델)에 **필요한 컨텍스트를 줄입니다**. 누락된 번역을 테스트하는 **CLI**와 **LSP**, **MCP**, **agent skills**가 AI 에이전트의 개발자 경험(DX)을 원활하게 합니다.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)

</Accordion>
<Accordion header="자동화">

원하는 LLM으로, 자체 AI 제공업체 비용만 들여 CI/CD 파이프라인에서 번역하세요. **컴파일러**가 콘텐츠 추출을 자동화하고 Intlayer Studio가 **백그라운드 번역**을 돕습니다.

- [웹 플랫폼](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
<Accordion header="성능">

컴포넌트에 연결된 대용량 JSON 파일은 성능과 반응성을 떨어뜨릴 수 있습니다. Intlayer는 빌드 시 콘텐츠 로딩을 최적화합니다.

</Accordion>
<Accordion header="비개발자와의 협업 및 확장 (Scaling with non-dev)">

**자체 호스팅 비주얼 편집기**와 **Intlayer Studio**로 번역가, 카피라이터, 팀원이 함께 다국어 콘텐츠를 **실시간**으로 관리할 수 있습니다. 콘텐츠는 로컬 및/또는 원격에 저장할 수 있습니다.

- [비주얼 편집기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

![비주얼 에디터: 앱에서 선택한 텍스트와 사이드 패널에 표시된 영어, 프랑스어, 스페인어 값](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## 왜 Storybook에서 Intlayer를 사용해야 하나요?

Storybook은 UI 컴포넌트를 독립적으로 개발하고 문서화하는 도구입니다. Intlayer와 함께 사용하면 다음이 가능합니다:

- 도구 모음 스위처로 캔버스에서 **모든 로케일 미리보기**.
- 프로덕션 전에 **누락된 번역 감지**.
- 하드코딩된 문자열 대신 타입 안전 콘텐츠로 **다국어 컴포넌트 문서화**.

## 단계별 설정

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="의존성 패키지 설치">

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

| 패키지           | 역할                                                |
| ---------------- | --------------------------------------------------- |
| `intlayer`       | 코어 - 구성, 콘텐츠 컴파일, CLI                     |
| `react-intlayer` | React 바인딩 - `IntlayerProvider`, `useIntlayer` 훅 |
| `vite-intlayer`  | Vite 플러그인 - 콘텐츠 선언 파일을 감시하고 컴파일  |

</Step>
<Step number={2} title="Intlayer 구성 생성">

프로젝트 루트(또는 디자인 시스템 패키지)에 `intlayer.config.ts`를 생성합니다:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 필요한 로케일을 추가하세요
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // 선택 사항: ./src 아래의 *.content.ts 파일만 검색
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> 모든 옵션은 구성 참조에 있습니다.

- [구성 참조](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

</Step>
<Step number={3} title="Storybook에 Vite 플러그인 추가">

`viteFinal` 훅으로 Storybook의 Vite 구성에 `intlayer()` 플러그인을 추가합니다:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …기타 애드온
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()`는 `*.content.ts` 파일을 감시하고 변경되면 사전을 다시 빌드합니다.

</Step>
<Step number={4} title="`IntlayerProvider` 데코레이터 및 로케일 도구 모음 추가">

`preview` 파일에서 모든 스토리를 `IntlayerProvider`로 감싸고 도구 모음에 로케일 스위처를 추가합니다:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // 모든 스토리를 IntlayerProvider 내부에 래핑
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // Storybook 도구 모음에 로케일 스위처 노출
  globalTypes: {
    locale: {
      description: "활성 로케일",
      defaultValue: "en",
      toolbar: {
        title: "로케일",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> `locale` 값은 `intlayer.config.ts`에 선언된 로케일과 일치해야 합니다.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="의존성 패키지 설치">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="Intlayer 구성 생성">

프로젝트 루트에 `intlayer.config.ts`를 생성합니다:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="Storybook의 Webpack 구성">

Webpack 빌더(예: `@storybook/react-webpack5`)에서는 `webpackFinal`로 Intlayer 플러그인을 추가합니다:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="`IntlayerProvider` 데코레이터 및 로케일 도구 모음 추가">

같은 데코레이터와 로케일 전역 변수를 `.storybook/preview.tsx`에 추가합니다:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "활성 로케일",
      defaultValue: "en",
      toolbar: {
        title: "로케일",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## 콘텐츠 선언

각 컴포넌트 옆에 `*.content.ts` 파일을 생성합니다. Intlayer는 컴파일 시 이를 감지합니다.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> 다른 형식과 기능은 콘텐츠 선언 문서에 있습니다.

- [콘텐츠 선언 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)

## 컴포넌트에서 `useIntlayer` 사용하기

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      복사
    </button>
  );
};
```

`useIntlayer`는 가장 가까운 `IntlayerProvider`의 로케일 사전을 반환합니다. 도구 모음에서 로케일을 바꾸면 해당 번역으로 스토리가 다시 렌더링됩니다.

## 국제화된 컴포넌트를 위한 스토리 작성

데코레이터를 설정하면 스토리를 바꿀 필요가 없습니다. 도구 모음이 전체 캔버스의 로케일을 정합니다:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** 기본 스토리 - 번역을 미리 보려면 도구 모음에서 로케일을 전환하세요. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** 일반적인 실제 사용 사례인 코드 블록 내부에 버튼을 렌더링합니다. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> 스토리는 도구 모음의 `locale` 전역 변수를 상속하므로 스토리 코드를 건드리지 않고 각 로케일을 확인할 수 있습니다.

## 스토리에서 번역 테스트하기

Storybook의 `play` 함수로 특정 로케일에서 렌더링된 번역 텍스트를 검증합니다:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // 버튼에 비어 있지 않은 접근 가능한 이름이 있는지 확인
    await expect(button).toHaveAccessibleName();
    // 버튼이 비활성화되지 않았는지 확인
    await expect(button).not.toBeDisabled();
    // 키보드 접근성 확인
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## 자주 묻는 질문

<FAQ>

<Question title="Storybook에서 아랍어 같은 RTL 언어를 미리 보려면 어떻게 하나요?">

locale을 `intlayer.config.ts`와 toolbar `items`에 추가한 다음, decorator에서 `getHTMLTextDir`로 텍스트 방향을 설정하세요:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Storybook에서 번역이 표시되지 않는 이유는 무엇인가요?">

`viteFinal` 또는 `webpackFinal`에 Intlayer 플러그인이 추가되어 있는지 확인하세요. 그런 다음 `*.content.*` 파일이 `intlayer.config.ts`의 `content` 패턴(이 가이드에서는 `/src/**`)과 일치하는지, toolbar의 각 값이 선언된 locale인지 확인하세요. 스토리에는 `IntlayerProvider` decorator도 필요합니다.

</Question>

<Question title="앱과 디자인 시스템 Storybook 간에 번역 콘텐츠를 공유할 수 있나요?">

네. 각 컴포넌트는 옆의 `.content.ts` 파일에 콘텐츠를 보관하며, Storybook은 앱과 동일한 `useIntlayer` hook으로 이를 읽습니다. 스토리에 번역 사본은 필요 없습니다. toolbar가 locale을 `IntlayerProvider`에 전달하면 컴포넌트가 해당 텍스트로 리렌더링됩니다. monorepo에서는 `intlayer.config.ts`를 디자인 시스템 패키지에 두세요.

</Question>

</FAQ>

## 추가 리소스

- [Intlayer 구성 참조](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)
- [콘텐츠 선언 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)
- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [Storybook 문서](https://storybook.js.org/docs)
