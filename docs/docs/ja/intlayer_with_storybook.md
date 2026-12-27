---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - あなたのアプリを翻訳する完全ガイド"
description: "Storybook に Intlayer を導入：多言語のストーリーデコレーターとロケール切り替えを、アプリと同じ型付きコンテンツで。"
keywords:
  - 国際化
  - ドキュメント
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
    changes: "`contentDir` と `compiler.output` の代わりにコンテンツルールを使用"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid の useIntlayer API の使用法を直接プロパティアクセスに更新"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# StorybookでIntlayerを使用する

## 目次

<TOC/>

## なぜ他の選択肢ではなく Intlayer なのか？

`storybook-react-i18next` や `i18next` と比べて、Intlayer には次の最適化が組み込まれています。

<AccordionGroup>
<Accordion header="Storybook 完全カバレッジ">

**多言語ストーリーデコレーター**、**ロケール切り替え**、そしてデザインシステム全体に国際化 (i18n) を広げるために必要な機能を備えています。

</Accordion>
<Accordion header="バンドルサイズ">

巨大な JSON ファイルではなく、ページは必要なコンテンツだけを読み込むため、**バンドルサイズとページ容量を削減**できます。

</Accordion>
<Accordion header="保守性">

コンテンツは機能ごとにスコープされるため、大規模アプリケーションの**保守が容易になります**。コンテンツのコードベース全体を確認せずに、機能フォルダーを複製・削除できます。コンテンツは**完全に型付け**されています。

</Accordion>
<Accordion header="AI Agent">

コンポーネントのそばに置かれたコンテンツは、大規模言語モデル (LLM) が**必要とするコンテキストを減らします**。翻訳漏れをテストする **CLI** に加え、**LSP**、**MCP**、**agent skills** が AI エージェントの開発者体験 (DX) を向上させます。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Accordion>
<Accordion header="自動化">

好みの LLM を使い、自分の AI プロバイダーの料金だけで CI/CD パイプライン内で翻訳できます。**コンパイラー**がコンテンツ抽出を自動化し、Intlayer Studio が**バックグラウンド翻訳**を支援します。

- [Web プラットフォーム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
<Accordion header="パフォーマンス">

巨大な JSON ファイルをコンポーネントに接続すると、パフォーマンスや反応性が低下することがあります。Intlayer はビルド時にコンテンツの読み込みを最適化します。

</Accordion>
<Accordion header="非エンジニアとの連携・スケール">

**セルフホスト可能なビジュアルエディター**と **Intlayer Studio** により、翻訳者、コピーライター、チームメンバーが**リアルタイム**で多言語コンテンツを一緒に管理できます。コンテンツはローカルおよび/またはリモートに保存できます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

![ビジュアルエディタ：アプリ上で選択したテキストと、サイドパネルに表示された英語、フランス語、スペイン語の値](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## なぜStorybookでIntlayerを使用するのか？

Storybook は UI コンポーネントを分離して開発・ドキュメント化するツールです。Intlayer と組み合わせると次のことができます：

- ツールバーのスイッチャーから、キャンバスで**すべてのロケールをプレビュー**。
- 本番環境の前に**翻訳漏れを検出**。
- ハードコードされた文字列ではなく、型安全なコンテンツで**多言語コンポーネントをドキュメント化**。

## ステップバイステップのセットアップ

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="依存関係のインストール">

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

| パッケージ       | 役割                                                           |
| ---------------- | -------------------------------------------------------------- |
| `intlayer`       | コア - 設定、コンテンツのコンパイル、CLI                       |
| `react-intlayer` | Reactバインディング - `IntlayerProvider`, `useIntlayer` フック |
| `vite-intlayer`  | Viteプラグイン - コンテンツ宣言ファイルの監視とコンパイル      |

</Step>
<Step number={2} title="Intlayer設定の作成">

プロジェクトのルート（またはデザインシステムパッケージ）に `intlayer.config.ts` を作成します：

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 必要に応じてロケールを追加
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // 任意：./src 配下の *.content.ts ファイルだけを検索
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> すべてのオプションは設定リファレンスに記載されています。

- [設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Step>
<Step number={3} title="StorybookにViteプラグインを追加する">

`viteFinal` フックで Storybook の Vite 設定に `intlayer()` プラグインを追加します：

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …その他のアドオン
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

`intlayer()` は `*.content.ts` ファイルを監視し、変更があると辞書を再構築します。

</Step>
<Step number={4} title="`IntlayerProvider` デコレーターとロケールツールバーの追加">

`preview` ファイルで各ストーリーを `IntlayerProvider` でラップし、ツールバーにロケールスイッチャーを追加します：

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // すべてのストーリーをIntlayerProvider内でラップ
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

  // Storybookツールバーにロケールスイッチャーを表示
  globalTypes: {
    locale: {
      description: "アクティブなロケール",
      defaultValue: "en",
      toolbar: {
        title: "ロケール",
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

> `locale` の値は `intlayer.config.ts` で宣言されたロケールと一致する必要があります。

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="依存関係のインストール">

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
<Step number={2} title="Intlayer設定の作成">

プロジェクトのルートに `intlayer.config.ts` を作成します：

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
<Step number={3} title="StorybookのWebpackを設定する">

Webpack ビルダー（例: `@storybook/react-webpack5`）では、`webpackFinal` で Intlayer プラグインを追加します：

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
<Step number={4} title="`IntlayerProvider` デコレーターとロケールツールバーの追加">

同じデコレーターとロケールのグローバルを `.storybook/preview.tsx` に追加します：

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
      description: "アクティブなロケール",
      defaultValue: "en",
      toolbar: {
        title: "ロケール",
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

## コンテンツの宣言

各コンポーネントの隣に `*.content.ts` ファイルを作成します。Intlayer はコンパイル時にこれを検出します。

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

> その他の形式と機能はコンテンツ宣言のドキュメントに記載されています。

- [コンテンツ宣言のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

## コンポーネントでの `useIntlayer` の使用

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
      コピー
    </button>
  );
};
```

`useIntlayer` は、最も近い `IntlayerProvider` のロケールの辞書を返します。ツールバーでロケールを変えると、ストーリーがその翻訳で再レンダリングされます。

## 国際化されたコンポーネントのストーリー作成

デコレーターを設定すれば、ストーリーの変更は不要です。ツールバーがキャンバス全体のロケールを決めます：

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

/** デフォルトのストーリー - ツールバーでロケールを切り替えて翻訳をプレビューします。 */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** コードブロック内にボタンを表示する一般的なユースケース。 */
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

> ストーリーはツールバーの `locale` グローバルを継承するため、ストーリーコードに触れずに各ロケールを確認できます。

## ストーリー内での翻訳のテスト

Storybook の `play` 関数を使って、特定のロケールでレンダリングされる翻訳テキストを検証します：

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

    // ボタンに空でないアクセシブルな名前があることを確認
    await expect(button).toHaveAccessibleName();
    // ボタンが無効になっていないことを確認
    await expect(button).not.toBeDisabled();
    // キーボードのアクセシビリティを確認
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## よくある質問

<FAQ>

<Question title="Storybook でアラビア語などの右から左の言語をプレビューするにはどうすればよいですか？">

`intlayer.config.ts` とツールバーの `items` にロケールを追加し、decorator で `getHTMLTextDir` を使ってテキストの方向を設定します：

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Storybook で翻訳が表示されないのはなぜですか？">

Intlayer プラグインが `viteFinal` または `webpackFinal` に追加されていることを確認してください。次に、`*.content.*` ファイルが `intlayer.config.ts` の `content` パターン（このガイドでは `/src/**`）に一致し、ツールバーの各値が宣言されたロケールであることを確認します。story には `IntlayerProvider` の decorator も必要です。

</Question>

<Question title="アプリとデザインシステムの Storybook で翻訳コンテンツを共有できますか？">

はい。各コンポーネントは隣の `.content.ts` ファイルにコンテンツを保持し、Storybook はアプリと同じ `useIntlayer` hook で読み取ります。story に翻訳をコピーする必要はありません。ツールバーがロケールを `IntlayerProvider` に渡すと、コンポーネントは対応するテキストで再レンダリングされます。モノレポでは、`intlayer.config.ts` をデザインシステムのパッケージに置いてください。

</Question>

</FAQ>

## その他のリソース

- [Intlayer 設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
- [コンテンツ宣言ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)
- [Intlayer CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [Storybook ドキュメント](https://storybook.js.org/docs)
