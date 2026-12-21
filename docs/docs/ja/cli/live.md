---
createdAt: 2024-08-11
updatedAt: 2026-12-20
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

ライブ同期を使うと、アプリがランタイムでStudioのコンテンツ変更を反映できます。再ビルドや再デプロイは不要です。有効にすると、更新はライブ同期サーバーにストリーミングされ、アプリケーションが読み込む辞書が更新されます。詳細は[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)を参照してください。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live start --with 'next dev --turbopack'"
}
```

## 引数:

**設定オプション:**

- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。intlayerの設定を取得するために、コマンドはベースディレクトリ内の `intlayer.config.{ts,js,json,cjs,mjs}` ファイルを探します。

- **`--no-cache`**: キャッシュを無効にします。

  > 例: `npx intlayer dictionary push --env-file .env.production.local`

- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

  > 例: `npx intlayer live --ci`

**ログオプション:**

- **`--verbose`**: デバッグのために詳細なログを有効にします。（CLIではデフォルトでtrue）
