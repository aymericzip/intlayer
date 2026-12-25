---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Intlayerパッケージのアップグレード
description: Intlayer CLIのupgradeコマンドを使用して、プロジェクトまたはモノレポ内のすべてのIntlayerパッケージをアップグレードし、設定ファイルとコンテンツファイルを移行する方法を学びます。
keywords:
  - CLI
  - Upgrade
  - アップグレード
  - Packages
  - モノレポ
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "非推奨の Intlayer パッケージを削除。コンテンツ宣言ファイルを `$` 構文に変換。設定ファイルを v10 に移行。コンテンツルールに変換したsyncプラグインを削除。インストール済みの Intlayer スキルを更新"
  - version: 9.8.1
    date: 2026-11-13
    changes: "lint / Prettier プラグインのインストールと登録、MCP サーバーのエントリを更新"
  - version: 9.5.8
    date: 2026-09-23
    changes: "upgradeコマンドの追加"
author: aymericzip
---

# Intlayerパッケージのアップグレード

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

`upgrade` コマンドは、monorepo の workspace を含むプロジェクト内のすべての `package.json` に宣言された Intlayer パッケージを一覧表示し、公開済みの最新バージョンに更新します：フレームワーク統合、`eslint-plugin-intlayer`、`prettier-plugin-intlayer`、`intlayer-editor`、`@intlayer/mcp`、その他すべての `@intlayer/*` パッケージ。その後、設定ファイルとコンテンツ宣言ファイルを移行し、周辺のツールを最新の状態にします。

> **v9 から v10 にアップグレードしますか？** `npx intlayer@latest upgrade` を実行してください。`@latest` がないとインストール済みの v9 CLI が実行され、設定もコンテンツファイルも移行されません。[v10 の移行ノート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v10.md#1つのコマンドで移行する)を参照してください。

## 引数:

- `--project-root [projectRoot]` - 省略可能。プロジェクトのルートディレクトリ。デフォルトでは、現在の作業ディレクトリの上にある最も近い `package.json` から開始します。
- `--dry-run` - 任意。ファイルを変更せずに、パッケージと対象バージョン、移行する設定キーとコンテンツファイル、古くなった Intlayer スキルを一覧表示します。
- `--tag <tag>` - 省略可能。アップグレード先のnpm dist-tag（例: `canary`）。デフォルトは `latest` です。
- `--no-eslint` - 任意。Intlayer の lint ルールをインストール・登録しません。
- `--no-prettier` - 任意。Intlayer の Prettier プラグインをインストール・登録しません。

## 処理内容:

1. **Intlayerパッケージのリスト化** - プロジェクト内の各 `package.json`（`node_modules` およびビルド出力をスキップ）をスキャンし、`intlayer`、`@intlayer/*`、`*-intlayer`、`intlayer-*` の依存関係および devDependencies を検出します。
2. **対象バージョンの取得** - 各パッケージの指定されたdist-tag（デフォルトは `latest`）のバージョンをnpmレジストリから読み取ります。
3. **バージョンの範囲を書き換え** - 各古い範囲をその場で更新し、演算子（`^`、`~`、またはなし）とファイルのインデントを維持します。dist-tag（`latest`、`canary`）はキャレット範囲に置き換えられます：タグ指定では、npm はインストール済みまたはキャッシュ済みのバージョンをそのまま使うため、CI に古いパッケージが残る可能性があります。`@intlayer/dictionaries-entry`、`@intlayer/chokidar`、`intlayer-cli` など、Intlayer に含まれなくなったパッケージは `package.json` から削除されます：それらが提供していた機能は `intlayer` にすでに含まれています。
4. **一度だけインストール** - ロックファイルが存在する最も近いディレクトリ（ワークスペースルート）から、そのロックファイルを管理するパッケージマネージャーを使用して一度だけインストールを実行します:

| ロックファイル                       | コマンド       |
| ------------------------------------ | -------------- |
| `bun.lock` / `bun.lockb`             | `bun install`  |
| `pnpm-lock.yaml`                     | `pnpm install` |
| `yarn.lock`                          | `yarn install` |
| `package-lock.json` またはロックなし | `npm install`  |

ロックファイルが存在しない場合は、npmにフォールバックする前に `package.json` の `packageManager` フィールド（例: `"bun@1.2.0"`）が使用されます。

`workspace:*`、`file:`、`link:`、`catalog:`、またはgit URLなど、レジストリを指していない範囲は変更されません。

5. **設定ファイル** - [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/configuration.md#設定の移行) と同じように、プロジェクトと各 workspace の `intlayer.config.*` または `.intlayerrc` ファイルを現在のキーに移行します。`syncJSON`、`loadJSON`、`syncPO`、`loadPO` のプラグインがすべてコンテンツルールに変換されると、`@intlayer/sync-json-plugin` または `@intlayer/sync-po-plugin` が `package.json` から削除され、インストールが再度実行されます。プロジェクト内の別のファイルがまだ言及している場合、パッケージは残ります。
6. **コンテンツ宣言** - プロジェクト内のすべての `.json`、`.jsonc`、`.json5`、`.yaml`、`.yml` ファイル（`.content.*` 宣言もコンテンツルールのソースも含む）のコンテンツノードを、v9 の `nodeType` 形式から [`$` 構文](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v10.md#コンテンツノードはドル構文を使う)に変換します：`{ "nodeType": "translation", "translation": { … } }` は `{ "$t": { … } }` になります。コメントとキーの順序は保持されます。保持できないファイルはデータから出力し直され、警告が表示されます。`.content.ts` や `.content.js` ファイルに `nodeType` を使って手書きされたオブジェクトは、書き換えずにファイルと行とともに一覧表示されます：対応する関数（`t()`、`enu()`…）に置き換えてください。すでに `$` 構文のファイルは変更されません。
7. **Lint と Prettier のプラグイン** - プロジェクトが ESLint / oxlint で lint、または Prettier でフォーマットしている場合、`eslint-plugin-intlayer` / `prettier-plugin-intlayer` がなければインストールして登録します：ESLint の flat config に `...intlayer.configs.recommended`、`.oxlintrc.json` にルール、Prettier の設定（JSON、YAML、JavaScript、TypeScript）にプラグイン。安全に編集できない形の設定には、貼り付ける snippet を表示します。
8. **MCP サーバー** - プロジェクトの stdio の Intlayer MCP エントリ（`.mcp.json`、`.cursor/mcp.json`、`.vscode/mcp.json`…）を `@intlayer/mcp@<tag>` に向け、`npx` がキャッシュされたコピーではなく更新後のサーバーを起動するようにします。
9. **スキル** - [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md) でインストールされた Intlayer スキル（`intlayer-usage`、`intlayer-react`…）を、ワークスペースも含めて各 AI ツールのフォルダー（`.claude/skills`、`.cursor/skills`、`.agents/skills`…）から探します。ドキュメントの参照ファイルを含め、現在のバージョンと異なるファイルは書き直されるため、加えた変更は置き換えられます。新しいスキルは追加されず、その他のスキルは変更されません。

## 例:

### 適用せずに利用可能なアップグレードを一覧表示する:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### canaryリリースにアップグレードする:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## 出力例:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## 注意点:

- すべてのワークスペースをアップグレードするにはリポジトリのルートからコマンドを実行します。特定のワークスペースのみをアップグレードするにはそのワークスペースから実行します。
- 自分のコードで非推奨のパッケージを直接 import している場合は、その import を更新してください：パッケージはソースファイルを確認せずに削除されます。
- バージョンを取得できないパッケージ（プライベートまたは未公開パッケージ）はリストに表示され、変更されずに残ります。1つも取得できない場合（オフライン、プロキシ、不明な dist-tag）、コマンドはファイルを一切書き込まずに停止します。
- スキルは実行する CLI のバージョンに含まれるものです。最新のスキルを取得するには `npx intlayer@latest upgrade` を使用してください。
- インストールが失敗した場合でも、更新された範囲は `package.json` に保持されます。パッケージマネージャーのインストールコマンドを手動で実行してください。
