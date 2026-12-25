---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live：Studio コンテンツを実行時に同期"
description: "Intlayer の Live Content で、Studio での変更を再ビルドや再デプロイなしに実行中のアプリケーションへ反映します。"
keywords:
  - ライブ同期
  - Studio
  - ランタイム
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Live Content コマンド

Live Content は、Studio のコンテンツ変更を再ビルドや再デプロイなしで実行時にアプリへ反映します。更新は Live Content サーバーにストリーミングされ、サーバーがアプリの読み込む辞書を更新します。[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) を参照してください。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` はアプリの前段（`npx intlayer live 3000:4143 --with 'next start'`）、または専用ポート（`npx intlayer live --with 'next start'`）で動作します。[両方の構成図](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)と[動作確認の方法](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)を参照してください。

## 引数:

- **`[ports]`**：公開ポートとアプリのポート（例: `3000:4143`）。`intlayer live` は最初のポートでアプリと live ルートを提供します。[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md) を参照してください。

- **`--with`**：アプリを起動するコマンド。アプリが停止すると `intlayer live` も同じ終了コードで停止します。

  > 例: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**：実行間で Studio のコンテンツを保持するファイル。Studio に接続できない間は起動時にこれが配信され、ビルドより古い場合は無視されます。

  > 例: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**設定オプション:**

- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。intlayerの設定を取得するために、コマンドはベースディレクトリ内の `intlayer.config.{ts,js,json,cjs,mjs}` ファイルを探します。

- **`--no-cache`**: キャッシュを無効にします。

  > 例: `npx intlayer live --no-cache`

- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

  > 例: `npx intlayer live --ci`

**ログオプション:**

- **`--verbose`**: デバッグのために詳細なログを有効にします。（CLIではデフォルトでtrue）
