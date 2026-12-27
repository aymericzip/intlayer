---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - あなたのアプリを翻訳する完全ガイド"
description: "Lynx と React のモバイルアプリに Intlayer を導入：コンポーネント単位の型付きコンテンツ、端末ロケールの検出、言語切り替え。"
keywords:
  - 国際化
  - ドキュメンテーション
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid の useIntlayer API の使用法を直接プロパティアクセスに更新"
  - version: 7.5.9
    date: 2025-12-30
    changes: "initコマンドを追加"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴開始"
author: aymericzip
---

# IntlayerでLynx and React mobile appを翻訳する

[アプリケーションテンプレート](https://github.com/aymericzip/intlayer-lynx-template)をGitHubで見る。

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayerを使用してアプリケーションを国際化する方法"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## なぜ他の選択肢ではなく Intlayer なのか？

Intlayer が `react-native-localize` や `i18next` と異なる点：

<AccordionGroup>
<Accordion header="Full Lynx coverage">

**コンポーネント単位のコンテンツ管理**、**TypeScript サポート**など、Lynx と React のアプリで国際化（i18n）をスケールさせるために必要な機能が揃っています。

</Accordion>
<Accordion header="バンドルサイズ (Bundle Size)">

ビルド時に Lynx プラグインが、コンテンツと設定で使われていない Intlayer のコードをバンドルから削除します。

</Accordion>
<Accordion header="保守性">

機能ごとに、コンテンツを同じフォルダーに置きます。フォルダーを複製または削除すれば、翻訳も一緒に付いてきます。コンテンツは型付きなので、誤ったキーは型エラーとして表示されます。

</Accordion>
<Accordion header="AI Agent">

エージェントはコンポーネントとテキストを隣り合わせで見つけられるため、必要なコンテキストが減ります。CLI は不足している翻訳を検査し、次のツールはエージェントにドキュメントとコマンドを提供します：

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Accordion>
<Accordion header="自動化 (Automation)">

`intlayer fill` は、選んだ LLM で不足しているコンテンツを翻訳します。Intlayer にはコンテンツ抽出を自動化する**コンパイラ**もあり、Intlayer Studio はバックグラウンドで翻訳します：

- [Web プラットフォーム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
<Accordion header="パフォーマンス">

大きな JSON ファイルをコンポーネントにつなぐと、読み込みと再レンダリングが遅くなることがあります。Intlayer はコンテンツをビルド時に準備します。

</Accordion>
<Accordion header="非開発者によるスケーリング">

翻訳者やコピーライターは、セルフホストもできるビジュアルエディター、または Intlayer Studio でテキストを編集します。コンテンツはリポジトリ、リモート、またはその両方に保存できます。他のチームメンバーとリアルタイムで共同作業できます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

![ビジュアルエディタ：アプリ上で選択したテキストと、サイドパネルに表示された英語、フランス語、スペイン語の値](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="`intlayer init` によるクイックセットアップ">

プロジェクトのルートで `init` コマンドを実行します：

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

フレームワークとパッケージマネージャーを検出したうえで、次の処理を行います：

- コアパッケージ `intlayer` をインストールする
- 設定ファイル `intlayer.config.ts` を作成する
- Intlayer の型を `tsconfig.json` に、`.intlayer` を `.gitignore` に追加する
- プロジェクトで ESLint、oxlint、Prettier を使っている場合、Intlayer の lint プラグインと Prettier プラグインを登録する

`--interactive` を付けると、ロケールを URL にどう含めるか、コンテンツをどう宣言するかも質問され、その後でオプションのツールを追加できます：AI 翻訳、GitHub Actions ワークフロー、エージェント用 skills、MCP サーバー、VS Code 拡張機能、Studio。

> AI エージェントや CI ジョブはプロンプトに回答できません。`--interactive` を付けずに `npx intlayer init` を実行してください。

設定済みの項目はスキップされるため、何度実行しても安全です。すべてのオプションとサブコマンドは [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md) を参照してください。

- [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)

`init` を実行した場合、ステップ 3 は完了しています。生成されたファイルを確認し、`intlayer.config.ts` にロケールを追加してください。`init` は `react-intlayer` と `lynx-intlayer` をインストールしないため、ステップ 2 に進んでください。

</Step>
<Step number={2} title="Intlayer パッケージのインストール">

パッケージマネージャーでパッケージをインストールします：

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### パッケージ

- **intlayer**  
  設定、辞書コンテンツ、型生成、CLIコマンドのためのコアi18nツールキット。

- **react-intlayer**  
  Lynxでロケールの取得と切り替えに使用するコンテキストプロバイダーとReactフックを提供するReact統合。

- **lynx-intlayer**  
  IntlayerをLynxバンドラーと統合するためのプラグインを提供するLynx統合。

</Step>
<Step number={3} title="Intlayer設定を作成する">

プロジェクトのルート（または任意の場所）に**Intlayerの設定ファイル**を作成します：

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... 必要な他のロケールを追加
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

この設定内で以下を行うことができます：

- **サポートするロケールのリスト**を設定します。
- **デフォルトロケール**を設定します。
- 後で、より高度なオプション（例：ログ、カスタムコンテンツディレクトリなど）を追加することができます。
- 詳細は[Intlayer設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)をご覧ください。

</Step>
<Step number={4} title="LynxバンドラーにIntlayerプラグインを追加する">

LynxでIntlayerを使用するには、`lynx.config.ts`ファイルにプラグインを追加する必要があります：

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... 他のプラグイン
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Intlayerプロバイダーを追加する">

アプリ全体でロケールを同期するために、ルートコンポーネントを `react-intlayer` の `IntlayerProvider` でラップし、Lynx で Intlayer が動作するように `intlayerPolyfill()` を呼び出します：

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="コンテンツを宣言する">

プロジェクト内の任意の場所（通常は`src/`内）に**コンテンツ宣言**ファイルを作成します。Intlayerがサポートする任意の拡張形式を使用できます：

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- など

例：

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      ja: "ロゴをタップして楽しんでください！",
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        ja: "編集",
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        ja: "更新を確認してください！",
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "ja": "Lynx上で",
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "ja": "ロゴをタップして楽しんでください！",
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "ja": "編集",
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "ja": "更新を見るには！",
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> コンテンツ宣言の詳細については、[Intlayerのコンテンツドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)を参照してください。

- [Intlayerのコンテンツドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

</Step>
<Step number={7} title="コンポーネントでIntlayerを使用する">

子コンポーネントで`useIntlayer`フックを使用してローカライズされたコンテンツを取得します。

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");
  const onTap = useCallback(() => {
    "background only";
    // 背景のみ
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` はコンテンツをそのままレンダリングします。`accessibility-label` のように文字列のみを受け付けるプロパティには `.value` が必要です（例: `accessibility-label={title.value}`）。

</Step>
<Step number={8} title="アプリのロケールを変更する">

コンポーネント内からロケールを切り替えるには、`useLocale`フックの`setLocale`メソッドを使用します。

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

これにより、Intlayerコンテンツを使用するすべてのコンポーネントが再レンダリングされ、新しいロケールの翻訳が表示されます。

> 詳細については、[`useLocale`ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useLocale.md)を参照してください。

- [`useLocale`ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## TypeScriptの設定（TypeScriptを使用している場合）

Intlayerは、自動補完を改善し翻訳エラーを検出するために、隠しフォルダ（デフォルトは`.intlayer`）に型定義を生成します。

```json5 fileName="tsconfig.json"
{
  // ... 既存のTS設定
  "include": [
    "src", // ソースコード
    ".intlayer/types/**/*.ts", // <-- 自動生成された型を含める
    // ... 既に含めている他のもの
  ],
}
```

これにより、以下の機能が有効になります：

- **辞書キーの自動補完**。
- 存在しないキーにアクセスしたり型が不一致の場合に警告する**型チェック**。

![home.content.ts の TypeScript エラー: en の翻訳がありません](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Gitの設定

`.intlayer`フォルダーはIntlayerが生成するため、Gitの管理対象外にします。`.gitignore`に追加してください：

```bash
#  Intlayerによって生成されたファイルを無視
.intlayer
```

### VS Code拡張機能

VS Code 用の Intlayer 拡張機能をインストールします：

- [VS Codeマーケットプレイスからインストール](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

この拡張機能は以下の機能を提供します：

- 翻訳キーの **オートコンプリート**。
- 不足している翻訳の **リアルタイムエラー検出**。
- 翻訳済みコンテンツの **インラインプレビュー**。
- 翻訳を簡単に作成・更新するための **クイックアクション**。

![Home.tsx の useIntlayer で F12 を押すと、コンテンツファイル home.content.ts が開く](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

拡張機能の使用方法の詳細については、[Intlayer VS Code Extension ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)を参照してください。

- [Intlayer VS Code Extension ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

## よくある質問

<FAQ>

<Question title="ReactLynx アプリで react-intlayer の hooks を使えますか？">

はい。`intlayer`、`react-intlayer`、`lynx-intlayer` をインストールし、`lynx.config.ts` に `pluginIntlayerLynx()` を追加して、ルートコンポーネントを `IntlayerProvider` で囲みます。コンポーネントでは React の Web アプリと同様に `useIntlayer` と `useLocale` を呼び出します。値は `<text>` 要素内でレンダリングし、`accessibility-label` のように文字列しか受け付けない prop には `.value` を使用してください。

</Question>

<Question title="Lynx アプリで intlayerPolyfill() が必要なのはなぜですか？">

Lynx のランタイムには、Intlayer とその依存関係がブラウザに期待する API がない場合があります。`lynx-intlayer` の `intlayerPolyfill()` は、`structuredClone` がなければ追加し、`window` があるのに `window.addEventListener`、`removeEventListener`、`postMessage` がない場合は no-op の実装を追加します。エントリーファイルで `root.render()` より前に一度呼び出してください。

</Question>

<Question title="Lynx アプリのデフォルト言語を設定するにはどうすればよいですか？">

`intlayer.config.ts` で `internationalization.defaultLocale` を設定します。ネイティブホストがアプリに渡す値などから起動時に選ぶには、provider に渡してください：

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

その後、ユーザーは `useLocale` の `setLocale` で言語を変更できます。

</Question>

</FAQ>

## さらに進む

- [Intlayerビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
