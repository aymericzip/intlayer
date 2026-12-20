---
createdAt: 2025-12-16
updatedAt: 2026-12-20
priority: 5
title: "intlayer login：Studio に認証する"
description: Intlayer CLI の login コマンドを使用して Intlayer Studio に認証し、アクセス認証情報を取得する方法を学びます。
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Intlayer CLI ログインコマンド

## 説明

Intlayer CLI の `login` コマンドは Intlayer Studio に対して認証を行うためのコマンドです。このコマンドは既定のブラウザを自動的に開き、認証プロセスを完了して Intlayer サービスを利用するために必要な認証情報（Client ID と Client Secret）を受け取ります。

## 使用方法

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

または

```bash
intlayer login [options]
```

## オプション

### `--studio-url <url>`

認証のために接続する Intlayer Studio の URL を指定します。

- **型**: `string`
- **既定値**: `studio.url` に設定された値、または `https://studio.intlayer.org`
- **例**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### 設定オプション

一般的な設定オプションも使用できます:

- `--env-file <path>`: 環境ファイルへのパス
- `-e, --env <env>`: 実行環境
- `--base-dir <dir>`: プロジェクトのベースディレクトリ
- `--verbose`: 詳細出力を有効にする（デフォルト: true）
- `--prefix <prefix>`: ログのプレフィックス

## 動作の仕組み

1. **ローカルサーバーの起動**: このコマンドは Studio から認証情報を受け取るためにランダムなポートでローカル HTTP サーバーを起動します
2. **ブラウザの起動**: コマンドは既定のブラウザで Studio のログイン URL を自動的に開きます
3. **認証**: ブラウザで Intlayer アカウントを使用して認証を完了します
4. **認証情報の受信**: ローカルサーバーが Studio から Client ID と Client Secret を受け取ります
5. **手順**: コマンドはプロジェクトで認証情報を設定するための手順を表示します

## 出力

ログインに成功すると、コマンドは次の内容を表示します:

1. **受信した認証情報**（Client ID と Client Secret）
2. **`.env` ファイル用の手順**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Intlayer 設定ファイル用の手順**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## アクセスキーの安全性を保つ

`intlayer login` は **アクセスキー** を発行します: `clientId` / `clientSecret` のペアで、すべての認証済みコマンド (`push`, `pull`, `fill`, `configuration push`, `live`, …) が認証に使用します。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` はサーバー側の認証情報です。** プロジェクト範囲の完全な API アクセスを付与します。辞書、プロジェクト、組織の読み書きができます。`.env` (git で無視) または CI シークレットストアに保管し、設定ファイルにインラインで記述しないでください。

Intlayer はこれを単にドキュメント化するのではなく、強制します:

- `clientSecret` はバンドラーがインラインする設定から **削除される** ため、使用するフレームワーク統合に関わらず、ブラウザバンドルに到達することはできません。サーバー側でのみ、ランタイムで環境から読み込まれます。
- `clientId` は異なります: これは **公開** プロジェクトキーで、安全に配布でき、[`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md#configuration) で短時間有効な取り込み専用トークンを取得するために使用されます。

`clientId` をコメントアウトするだけで、環境変数がまだ定義されていても、すべての認証済み動作（リモート辞書フェッチ、Studio アクセス、analytics）を無効にするのに十分です。

CI パイプラインの場合、`--ci` フラグ を使用することをお勧めします。これは認証情報を永続化する代わりに、単一実行の期間中のみ注入します。

## 手動設定

ブラウザが自動で開かない場合、ターミナルに表示されている URL を手動で開いてください。

## 例

### カスタム Studio URL を使用してログイン

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### 特定の環境ファイルを指定してログイン

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### 冗長モードでログイン

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## トラブルシューティング

### ブラウザが開かない

ブラウザが自動で開かない場合、ターミナルに表示されている URL をコピーしてブラウザで手動で開いてください。

### 接続の問題

接続の問題が発生した場合、次を確認してください：

1. Studio の URL が正しいこと
2. インターネット接続が正常に動作していること
3. 接続をブロックするファイアウォールがないこと
4. インターネット接続が正常に機能していることを確認する
5. ファイアウォールが接続をブロックしていないこと

### 認証情報が受け取れない場合

認証情報が受け取れない場合:

1. ブラウザで認証プロセスを完了したことを確認する
2. ローカルポートがブロックされていないことを確認する
3. コマンドを再実行してみる

## 次の手順

ログイン完了後:

1. 認証情報を `.env` ファイルに追加する
2. 認証情報を使って `intlayer.config.*` ファイルを設定する
3. 辞書を管理するためにCLIコマンドを使用する:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)

## 関連項目

- [CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [Intlayer 設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
