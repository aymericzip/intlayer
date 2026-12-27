---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "IDE 向け Intlayer 言語サーバー（LSP）"
description: Intlayer 言語サーバーが、定義へ移動・参照の検索・ホバープレビュー・キーの自動補完・診断を、IDE と AI エージェントにもたらす方法を紹介します。
keywords:
  - LSP
  - 言語サーバー
  - Go to Definition
  - 自動補完
  - 診断
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Zed のセットアップを修正し、値のプレビューと Vue、Svelte、Astro のサポートを追加"
  - version: 9.1.3
    date: 2026-08-10
    changes: "参照の検索、ホバー、自動補完、診断を追加"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Intlayer LSP サーバー

**Intlayer 言語サーバー**は、`useIntlayer("home")` のような呼び出しと、それを宣言する `.content.ts` ファイルを双方向に結び付けます。[Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/) を実装しているため、IDE と AI エージェントから利用できます。

## 機能

| 機能                   | ショートカット         | 説明                                                                                       |
| ---------------------- | ---------------------- | ------------------------------------------------------------------------------------------ |
| **定義へ移動**         | `F12` / `Cmd+クリック` | 辞書キーやフィールドの使用箇所から、コンテンツファイル内の宣言へジャンプします             |
| **すべての参照を検索** | `Shift+F12`            | コンテンツファイルから、そのキーまたはフィールドを使うすべての呼び出し箇所を一覧表示します |
| **ホバー**             | カーソルを重ねる       | ファイルを離れずに、辞書のフィールドやフィールドの翻訳値をプレビューします                 |
| **自動補完**           | `"` `'` `` ` `` `.`    | ゲッター内で宣言済みの辞書キーを、`.` の後や分割代入ではコンテンツフィールドを提案します   |
| **診断**               | 自動                   | どのコンテンツファイルにも宣言されていないキーを警告します                                 |
| **値のプレビュー**     | 自動                   | 各フィールドの既定ロケールの値を行末に表示します                                           |
| **未使用のコンテンツ** | 自動                   | どのコンポーネントからも読まれない辞書とフィールドを薄く表示します                         |

- **マージされた辞書**：複数のコンテンツファイルに分割されたキーは、ファイルごとに 1 件の結果を返します。
- **モノレポ対応**：サーバーは各ファイルに _最も近い_ `intlayer.config.*` を解決するため、1 つのワークスペース内の複数プロジェクトがそれぞれ独自の辞書を持てます。
- **双方向**：コンテンツファイルでは、定義へ移動でそのキーやフィールドを使うコンポーネントが一覧表示されます。
- **Vue、Svelte、Astro**：シングルファイルコンポーネントは script ブロックを通じて解析されます。

### サポートされる呼び出し

キーは位置指定の文字列引数、またはオプションオブジェクト（`{ namespace }`、`{ id }`）から読み取られます。

| ライブラリ                  | 呼び出し                                                 |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

対応パッケージ：すべての `*-intlayer` パッケージ（`next-intlayer`、`react-intlayer`、`vue-intlayer`、`svelte-intlayer`、`solid-intlayer`、`preact-intlayer`、`angular-intlayer`、`lit-intlayer`、`express-intlayer`、`hono-intlayer`、`fastify-intlayer`、`intlayer`）と、既存の i18n 構文を維持できる compat アダプターパッケージ。

> サーバーはビルド出力から辞書を読み込みます。`npx intlayer build` を実行するか、開発サーバーを起動したままにしてください。

## インストール

サーバーは `@intlayer/lsp` 内の `intlayer-lsp` バイナリとして提供されます。

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Claude Code プラグインや、バイナリを直接呼び出す以下の設定のように、エディターが `PATH` 上の `intlayer-lsp` を必要とする場合は、グローバルインストール（`npm install -g @intlayer/lsp`）してください。

## セットアップ

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

[Intlayer VS Code 拡張機能](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)をインストールしてください。言語サーバーは v8.12.0 以降同梱されており、自動的に起動します。**設定は不要です**。

拡張機能のその他の機能：

- [VS Code 拡張機能のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) と [Windsurf](https://windsurf.com/) は VS Code のフォークです。[Intlayer VS Code 拡張機能](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)を一度インストールすれば、サーバーは自動的に有効になります。**設定は不要です**。

  </Tab>
  <Tab label="Claude Code" value="claude-code">

Intlayer リポジトリでホストされている **Claude Code プラグイン**は、`grep` に頼らず、辞書キーをシンボルとして解決します。

バイナリを `PATH` に配置し、続いてマーケットプレイスを登録してプラグインをインストールします。

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` はプラグインの有効化も行います。**Claude Code を再起動してください**：言語サーバーは起動時に読み込まれるため、それまではプラグインは機能しません。

その後 Claude Code は `.ts`、`.tsx`、`.js`、`.jsx`、`.vue`、`.astro`、`.svelte` ファイルでサーバーを起動し、コードを辿る際に `goToDefinition`、`findReferences`、`hover` を使用します。

定義へ移動が依然として動作しない場合、お使いの Claude Code のバージョンでは LSP ツールがフラグで制御されている可能性があります。

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed は、Zed 自身または拡張機能が登録した言語サーバーしか起動しません。そのため `@intlayer/lsp` には **Intlayer** 拡張機能が必要です。設定に `lsp.intlayer-lsp.binary` エントリ（`npx --yes @intlayer/lsp` など）を書くだけでは、何も起動しません。

Zed の Extensions ページから **Intlayer** をインストールしてください。公開されるまでは、`zed: install dev extension` で [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) をインストールします。dev インストールでは拡張機能をコンパイルするため、[rustup](https://rustup.rs) でインストールした Rust と `wasm32-wasip2` ターゲットが必要です（`rustup target add wasm32-wasip2`）。

拡張機能は `@intlayer/lsp` を npm からインストールして最新の状態に保ち、Zed 自身の Node.js バイナリで、Zed のほかの言語サーバーと並べて起動します。設定は不要です。フィールドの値をコード内に表示するには、インレイヒントを有効にします。

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` と `show_parameter_hints` はすべての言語サーバーに適用されます。`false` にすると TypeScript の型ヒントとパラメーターヒントが非表示になり、Intlayer の値は残ります。

拡張機能は Intlayer の [MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md) も登録するため、Zed のエージェントが Intlayer のドキュメントを読み、CLI を実行できます。Agent Panel の設定で有効にしてください。

別のビルドのサーバー（ローカルの checkout など）を実行するには、`lsp.intlayer-lsp.binary` を設定します。拡張機能は npm パッケージの代わりにそのコマンドを起動します。`arguments` の既定値は `["--stdio"]` です。

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

[nvim-lspconfig](https://github.com/neovim/nvim-lspconfig) を使って、カスタムのサーバー設定を登録します。

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- グローバルインストールが不要になるよう npx でサーバーを起動する
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Neovim を再起動すると、辞書キー上で `gd` が定義へ移動、`gr` が参照の検索を実行します。

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="その他のエディター" value="other">

LSP に対応したエディターであれば `@intlayer/lsp` を実行できます。次を指定してください。

- **実行ファイル**：`npx @intlayer/lsp`、または `intlayer-lsp` バイナリ
- **トランスポート**：stdio（標準）
- **機能**：`definitionProvider`、`referencesProvider`、`hoverProvider`、`completionProvider`（トリガー文字 `"` `'` `` ` `` `.`）、プッシュ診断、`textDocumentSync: Incremental`
- **ルートパターン**：`intlayer.config.ts`、`intlayer.config.js`、`package.json`

正確な設定形式は、お使いのエディターの LSP ドキュメントを参照してください。

  </Tab>
</Tabs>

## ターミナル AI エージェントについて

**Claude Code** は本物の LSP クライアントとして動作します。上のタブを参照してください。

**OpenAI Codex** をはじめとするほとんどのターミナルツールは LSP クライアントではなく、ファイルを直接読み書きします。サーバーを単独で起動しても役に立ちません。価値が生まれるのは、エージェントがインデックスを照会できる併用エディター（Cursor Composer、Windsurf Cascade、Copilot Chat）でサーバーが有効になっている場合です。

## 仕組み

サーバーは各ファイルに最も近い `intlayer.config.*` を読み込み、コンパイル済み辞書を見つけます。設定・辞書・ソースファイル一覧は短い TTL でキャッシュされ、監視中のファイル（コンテンツ、設定、ビルド済み辞書）が変更されると無効化されます。

リクエスト時、サーバーは（[oxc](https://oxc.rs/) を用いて）ドキュメントを解析し、カーソル位置を調べます。

1. **キー文字列の上**（`useIntlayer("home")`）→ そのキーを宣言しているすべてのコンテンツファイルを、`key:` の行に位置づけて返します。
2. **フィールド使用箇所の上**（`content.title`、分割代入したプロパティ、`t('path.to.field')`、`<Trans>` など）→ 変数を辞書までさかのぼって解決し、コンテンツファイル内の該当フィールドを返します。
3. **コンテンツファイルから** → 逆引きを実行し、そのキーやフィールドの呼び出し箇所をプロジェクトのソースから探索します。

## トラブルシューティング

| 症状                                          | 考えられる原因                     | 対処                                                                              |
| --------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------- |
| まったく何も起こらない                        | サーバーが動作していない           | `@intlayer/lsp` がインストールされ、エディターが起動しているか確認してください    |
| エディターでは動くが Claude Code では動かない | セッション中にプラグインを導入した | Claude Code を再起動してください。言語サーバーは起動時に読み込まれます            |
| キーの定義が見つからない                      | 辞書がビルドされていない           | `npx intlayer build` を実行するか、開発サーバーを起動してください                 |
| すべてのキーが未宣言として報告される          | 設定が解決されていない             | プロジェクトルートに `intlayer.config.ts`（または `.js`）があるか確認してください |
| モノレポで誤ったプロジェクトが使われる        | パッケージごとの設定がない         | 独自のコンテンツを宣言する各パッケージに `intlayer.config.*` を追加してください   |
| 起動時にサーバーがクラッシュする              | Node.js のバージョンが古すぎる     | Node.js ^20.19 または 22.12 以上が必要です                                        |
| Zed で値のプレビューが表示されない            | インレイヒントが既定で無効         | `inlay_hints.enabled` を `true` に設定します                                      |

VS Code では、サーバーは **表示 → 出力 →「Intlayer LSP」** にログを出力します。どの設定が解決され、辞書がいくつ見つかったかを確認するのに役立ちます。

## よくある質問

<FAQ>

<Question title="Intlayer の language server は TypeScript の language server を置き換えますか？">

いいえ。両方が同じファイルに対して並行して動作します。TypeScript は引き続き型、エラー、import を扱い、`intlayer-lsp` は辞書に依存する機能を追加します。キーから `.content` ファイルへのジャンプ、フィールドを読み取るコンポーネントの検索、翻訳のプレビュー、未宣言キーの通知です。

</Question>

<Question title="Intlayer LSP は `react-i18next` や `next-intl` の呼び出しでも使えますか？">

はい。`useTranslation`、`useTranslations`、`getTranslations` などの呼び出しを認識します。これらは Intlayer の辞書に対して解決されるため、プロジェクトには Intlayer の設定とビルド済みコンテンツが必要で、通常は[互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-i18next.md)を使います。単体の i18next や next-intl のセットアップはインデックス化しません。

</Question>

<Question title="Intlayer LSP と MCP server の違いは何ですか？">

LSP はコードナビゲーションを提供します。定義、参照、ホバー、補完、カーソル位置の診断です。[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md) は、Intlayer のドキュメントを読む、build や fill を実行するなど、AI アシスタントが呼び出すツールを提供します。用途が異なるので、両方インストールできます。

</Question>

</FAQ>
