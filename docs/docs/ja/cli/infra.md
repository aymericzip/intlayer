---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra：Intlayer Studio をセルフホスト"
description: "Intlayer デスクトップアプリをインストールするか、Docker（オールインワンコンテナまたは Docker Compose）で Intlayer Studio をセルフホストします。"
keywords:
  - CLI
  - インフラストラクチャ
  - セルフホスティング
  - デスクトップアプリ
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "init infra コマンドの追加"
author: aymericzip
---

# Intlayer CLI Init Infra コマンド

## 説明

`init infra` は、マシンに Intlayer をセットアップします（デスクトップアプリまたはセルフホストの Studio）。ホストされたインストーラー（macOS / Linux では `https://intlayer.org/install.sh`、Windows では `https://intlayer.org/install.ps1`）をダウンロードしてターミナルで実行するため、質問や進捗はそのまま表示されます。

コマンドは Intlayer の実行方法を尋ねます。このステップはスキップもできます:

- **デスクトップアプリ**: OS と CPU に合ったネイティブダッシュボードをダウンロードし、起動またはインストールします。Intlayer Cloud バックエンドと通信します。
- **オールインワン Docker**: 1つのボリュームを持つ単一コンテナで、ダッシュボード + API + MongoDB + Redis + MinIO を実行します。生成したシークレットを `./intlayer.env` に書き出し、`intlayer/cms-all` を取得します。
- **Docker Compose**: スケーラブルなセルフホスティング向けに、サービスごとに1つのコンテナを起動します。`./intlayer/` に `docker-compose.yml` と `.env` を書き出し、イメージを取得します。

CLI は手順を再実装せず、ホストされたインストーラーを実行します。そのため `npx intlayer init infra` と `curl -fsSL https://intlayer.org/install.sh | sh` は同じセットアップを行います。

## 使用法

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

同様の手順は、`npx intlayer init --interactive` のチェックリスト内の **インフラストラクチャ (デスクトップアプリ / セルフホスティング)** からも提供されます。

## オプション

- `-m, --mode <mode>` - 省略可能ですが、ターミナルがない場合は必須です。メニューをスキップします: `desktop`、`docker`（オールインワン）、`compose`。それ以外の値は、これらのモードを示すエラーで終了します。

## 例

### 対話型でモードを選択

```bash
npx intlayer init infra
```

### デスクトップアプリのインストール

```bash
npx intlayer init infra --mode desktop
```

### オールインワンコンテナでセルフホスト

```bash
npx intlayer init infra --mode docker
```

### Docker Composeでセルフホスト

```bash
npx intlayer init infra --mode compose
```

## 出力例

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

ドメイン（例: `example.org`）を指定すると、インストーラーはダッシュボードに `https://studio.example.org`、API に `https://back.example.org` を提案し、環境ファイルに書き込みます。公開されているダッシュボードイメージは `localhost` でしか動作しないため、その後はリポジトリからのビルドが必要です。

- [カスタムドメイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md#custom-domain)

## インストーラーの設定

CLI は次の環境変数をインストーラーに渡します。コマンドの実行前に設定してください:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| 変数                      | デフォルト                | 適用対象 | 説明                                                                  |
| ------------------------- | ------------------------- | -------- | --------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(問い合わせ)_            | すべて   | `desktop`、`docker`、`compose`。直接実行時に使用（CLI では `--mode`） |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop  | アプリインストーラーの保存先                                          |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker   | 取得するオールインワンイメージ                                        |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker   | 環境設定ファイルの書き込み先                                          |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker   | コンテナ名                                                            |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker   | `/data` にマウントされる名前付きボリューム                            |
| `INTLAYER_APP_PORT`       | `3000`                    | docker   | ダッシュボード用ホストポート                                          |
| `INTLAYER_API_PORT`       | `3100`                    | docker   | API用ホストポート                                                     |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker   | MinIO コンソール用ホストポート                                        |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose  | `docker-compose.yml` と `.env` の書き込み先                           |
| `INTLAYER_SELFHOST_REF`   | `main`                    | 両方     | composeファイルと環境テンプレートを取得するGit ref                    |

> ポート変数はマッピングの **ホスト** 側のみを変更します。公開イメージではダッシュボードのバンドルに `http://localhost:3000` と `http://localhost:3100` が組み込まれているため、独自のイメージをビルドしない限りデフォルトのままにしてください。

- [セルフホスティングガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md#limitations)

## 要件

- **デスクトップアプリ** には [Node.js](https://nodejs.org) が必要です: アプリにはダッシュボードのサーバーが組み込まれており、マシンの `node` バイナリで起動します。
- **Docker モード** には [Docker](https://docs.docker.com/get-docker/)（Windows では WSL 2 バックエンドの Docker Desktop）が必要です。Compose モードには `docker compose` プラグインも必要です。

## 注意点

- 再実行は安全で、アップグレードにもなります。インストーラーは既存の環境ファイルを上書きせず、最新のイメージを取得してシークレットを維持します。
- インストーラーは一時ディレクトリにダウンロードされ、終了後は結果にかかわらず削除されます。
- コマンドはインストーラーの終了コードで終了します。ダウンロードに失敗した場合、CLI はインストーラーを直接実行する `curl … | sh`（または `irm … | iex`）コマンドを出力します。
- Docker モードでは、ログインメールの送信にメーラーが必要です。インストーラーが設定を尋ねます。質問をスキップした場合や、ターミナルなしで実行した場合（すべての質問が省略されます）は、生成された環境ファイルで Resend または SMTP を設定してください: [グローバルメーラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md#global-mailer)を参照。

## 関連リンク

- [セルフホスティングガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)
- [Intlayer の初期化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
